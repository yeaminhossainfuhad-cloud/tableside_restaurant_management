from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import Count, DecimalField, ExpressionWrapper, F, Q, Sum
from django.db.models.functions import TruncDate
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdmin, IsAdminOrReadOnly, IsAdminOrStaff, IsCustomer

from .models import Cart, CartItem, Category, FoodItem, Order, OrderItem, Payment, RestaurantTable
from .serializers import (CartAddSerializer, CartQuantitySerializer, CartSerializer, CategorySerializer,
                          FoodItemSerializer, OrderCreateSerializer, OrderSerializer, OrderStatusSerializer,
                          PaymentSerializer, PaymentUpdateSerializer, RestaurantTableSerializer)

User = get_user_model()

# Business rule 10: a cancelled order is never a sale.
SALES = ~Q(status=Order.Status.CANCELLED)
ZERO = Decimal("0.00")


# ---------------- Categories / Food / Tables ----------------
class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    pagination_class = None


class FoodViewSet(viewsets.ModelViewSet):
    serializer_class = FoodItemSerializer
    permission_classes = [IsAdminOrReadOnly]
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    pagination_class = None

    def get_queryset(self):
        qs = FoodItem.objects.select_related("category")
        role = getattr(self.request.user, "role", None)
        if role not in ("admin", "staff"):  # customers/guests only see available food
            qs = qs.filter(is_available=True)
        category = self.request.query_params.get("category")
        search = self.request.query_params.get("search")
        if category:
            qs = qs.filter(category_id=category)
        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(description__icontains=search))
        return qs

    @action(detail=True, methods=["post"], permission_classes=[IsAdmin])
    def toggle_availability(self, request, pk=None):
        food = self.get_object()
        food.is_available = not food.is_available
        food.save(update_fields=["is_available"])
        return Response(self.get_serializer(food).data)


class TableViewSet(viewsets.ModelViewSet):
    queryset = RestaurantTable.objects.all()
    serializer_class = RestaurantTableSerializer
    pagination_class = None

    def get_permissions(self):
        return [IsAdminOrStaff()] if self.request.method in ("GET", "HEAD", "OPTIONS") else [IsAdmin()]


# ---------------- Cart ----------------
def get_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


class CartView(APIView):
    permission_classes = [IsCustomer]

    def get(self, request):
        return Response(CartSerializer(get_cart(request.user)).data)

    def delete(self, request):
        get_cart(request.user).items.all().delete()
        return Response(CartSerializer(get_cart(request.user)).data)


class CartItemsView(APIView):
    permission_classes = [IsCustomer]

    def post(self, request):
        ser = CartAddSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        cart = get_cart(request.user)
        item, created = CartItem.objects.get_or_create(
            cart=cart, food=ser.validated_data["food"], defaults={"quantity": ser.validated_data["quantity"]})
        if not created:
            item.quantity = min(item.quantity + ser.validated_data["quantity"], 50)
            item.save(update_fields=["quantity"])
        return Response(CartSerializer(cart).data, status=status.HTTP_201_CREATED)


class CartItemDetailView(APIView):
    permission_classes = [IsCustomer]

    def _item(self, request, pk):
        return get_object_or_404(CartItem, pk=pk, cart__user=request.user)

    def patch(self, request, pk):
        item = self._item(request, pk)
        ser = CartQuantitySerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        if not item.food.is_available:
            raise ValidationError(f"{item.food.name} is currently unavailable.")
        item.quantity = ser.validated_data["quantity"]
        item.save(update_fields=["quantity"])
        return Response(CartSerializer(item.cart).data)

    def delete(self, request, pk):
        item = self._item(request, pk)
        cart = item.cart
        item.delete()
        return Response(CartSerializer(cart).data)


# ---------------- Orders / Billing ----------------
FLOW = ["pending", "confirmed", "preparing", "ready", "completed"]


class OrderViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.CreateModelMixin, viewsets.GenericViewSet):
    serializer_class = OrderSerializer
    pagination_class = None

    def get_permissions(self):
        if self.action == "create" or self.action == "pay":
            return [IsCustomer()]
        if self.action in ("update_status", "payment"):
            return [IsAdminOrStaff()]
        return super().get_permissions()

    def get_queryset(self):
        qs = Order.objects.select_related("customer", "table", "payment").prefetch_related("items")
        if self.request.user.role == "customer":  # rule 4: customers only see their own orders
            qs = qs.filter(customer=self.request.user)
        st = self.request.query_params.get("status")
        if st:
            qs = qs.filter(status=st)
        return qs

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        ser = OrderCreateSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        cart = get_cart(request.user)
        cart_items = list(cart.items.select_related("food"))
        if not cart_items:
            raise ValidationError("Your cart is empty.")
        unavailable = [i.food.name for i in cart_items if not i.food.is_available]
        if unavailable:  # rule 3
            raise ValidationError(f"These items are no longer available: {', '.join(unavailable)}. Remove them and try again.")
        if any(i.quantity < 1 for i in cart_items):  # rule 8
            raise ValidationError("Quantities must be greater than zero.")

        order = Order.objects.create(customer=request.user, table=ser.validated_data.get("table"),
                                     notes=ser.validated_data.get("notes", ""))
        total = ZERO
        for i in cart_items:
            OrderItem.objects.create(order=order, food=i.food, food_name=i.food.name,
                                     unit_price=i.food.price, quantity=i.quantity)  # rule 7: price snapshot
            total += i.food.price * i.quantity  # rule 6: backend total
        order.total_amount = total
        order.order_number = f"ORD-{timezone.localdate():%y%m%d}-{order.pk:05d}"
        order.save(update_fields=["total_amount", "order_number"])
        Payment.objects.create(order=order, method=ser.validated_data["payment_method"], amount=total)
        cart.items.all().delete()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["patch"], url_path="status")
    def update_status(self, request, pk=None):
        order = self.get_object()
        ser = OrderStatusSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        new = ser.validated_data["status"]
        if order.status in ("completed", "cancelled"):
            raise ValidationError(f"A {order.status} order can no longer be changed.")
        if new != "cancelled" and FLOW.index(new) <= FLOW.index(order.status):
            raise ValidationError(f"Cannot move an order from {order.status} back to {new}.")
        order.status = new
        order.save(update_fields=["status"])
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=["get"])
    def bill(self, request, pk=None):
        order = self.get_object()
        data = OrderSerializer(order).data
        return Response({
            "order_number": order.order_number, "date": order.created_at, "customer": data["customer_name"],
            "table": data["table_number"], "items": data["items"], "subtotal": order.total_amount,
            "total": order.total_amount, "payment": data["payment"], "order_status": order.status,
        })

    @action(detail=True, methods=["post"])
    def pay(self, request, pk=None):
        """Simulated online payment for card / mobile banking. Cash is settled by staff."""
        order = self.get_object()
        payment = order.payment
        method = request.data.get("method", payment.method)
        if method not in (Payment.Method.CARD, Payment.Method.MOBILE):
            raise ValidationError("Cash payments are collected by staff at the restaurant.")
        if order.status == "cancelled":
            raise ValidationError("A cancelled order cannot be paid.")
        if payment.status == "paid":
            raise ValidationError("This order is already paid.")
        payment.method, payment.status, payment.paid_at = method, "paid", timezone.now()
        payment.save()
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=["patch"])
    def payment(self, request, pk=None):
        order = self.get_object()
        ser = PaymentUpdateSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        p = order.payment
        if "method" in ser.validated_data:
            p.method = ser.validated_data["method"]
        if "status" in ser.validated_data:
            p.status = ser.validated_data["status"]
            p.paid_at = timezone.now() if p.status == "paid" else None
        p.save()
        return Response(OrderSerializer(order).data)


class PaymentViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Payment.objects.select_related("order", "order__customer").order_by("-order__created_at")
    serializer_class = PaymentSerializer
    permission_classes = [IsAdminOrStaff]
    pagination_class = None


# ---------------- Dashboard / Reports ----------------
class DashboardView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        today = timezone.localdate()
        orders = Order.objects.all()
        sales = orders.filter(SALES).aggregate(s=Sum("total_amount"))["s"] or ZERO
        recent = orders.select_related("customer", "payment").prefetch_related("items")[:5]
        by_status = {s: orders.filter(status=s).count() for s, _ in Order.Status.choices}
        return Response({
            "total_food_items": FoodItem.objects.count(),
            "total_categories": Category.objects.count(),
            "total_customers": User.objects.filter(role="customer").count(),
            "total_orders": orders.count(),
            "todays_orders": orders.filter(created_at__date=today).count(),
            "total_sales": sales,
            "orders_by_status": by_status,
            "recent_orders": OrderSerializer(recent, many=True).data,
        })


class SalesReportView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        try:
            days = max(1, min(int(request.query_params.get("days", 30)), 365))
        except ValueError:
            raise ValidationError("days must be a number.")
        since = timezone.now() - timedelta(days=days)
        orders = Order.objects.filter(SALES, created_at__gte=since)
        daily = (orders.annotate(day=TruncDate("created_at")).values("day")
                 .annotate(orders=Count("id"), sales=Sum("total_amount")).order_by("day"))
        line = ExpressionWrapper(F("unit_price") * F("quantity"), output_field=DecimalField(max_digits=12, decimal_places=2))
        top = (OrderItem.objects.filter(order__in=orders).values("food_name")
               .annotate(sold=Sum("quantity"), revenue=Sum(line)).order_by("-sold")[:5])
        return Response({
            "days": days,
            "total_sales": orders.aggregate(s=Sum("total_amount"))["s"] or ZERO,
            "sales_orders": orders.count(),
            "cancelled_orders": Order.objects.filter(created_at__gte=since, status="cancelled").count(),
            "daily": list(daily),
            "top_foods": list(top),
        })
