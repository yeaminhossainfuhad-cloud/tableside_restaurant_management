from decimal import Decimal

from rest_framework import serializers

from .models import Cart, CartItem, Category, FoodItem, Order, OrderItem, Payment, RestaurantTable

MAX_QTY = 50


class CategorySerializer(serializers.ModelSerializer):
    food_count = serializers.IntegerField(source="foods.count", read_only=True)

    class Meta:
        model = Category
        fields = ("id", "name", "description", "food_count")


class FoodItemSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    image = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = FoodItem
        fields = ("id", "name", "description", "image", "category", "category_name", "price", "is_available")

    def validate_price(self, value):
        if value <= Decimal("0"):
            raise serializers.ValidationError("Price must be greater than zero.")
        return value


class RestaurantTableSerializer(serializers.ModelSerializer):
    class Meta:
        model = RestaurantTable
        fields = ("id", "number", "capacity", "status")


class CartItemSerializer(serializers.ModelSerializer):
    food = FoodItemSerializer(read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = ("id", "food", "quantity", "subtotal")


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = Cart
        fields = ("items", "subtotal", "total")


class CartAddSerializer(serializers.Serializer):
    food = serializers.PrimaryKeyRelatedField(queryset=FoodItem.objects.all())
    quantity = serializers.IntegerField(min_value=1, max_value=MAX_QTY, default=1)

    def validate_food(self, food):
        if not food.is_available:
            raise serializers.ValidationError(f"{food.name} is currently unavailable.")
        return food


class CartQuantitySerializer(serializers.Serializer):
    quantity = serializers.IntegerField(min_value=1, max_value=MAX_QTY)


class OrderItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ("id", "food", "food_name", "unit_price", "quantity", "subtotal")


class PaymentSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source="order.order_number", read_only=True)
    customer_name = serializers.SerializerMethodField()

    class Meta:
        model = Payment
        fields = ("id", "order", "order_number", "customer_name", "method", "status", "amount", "paid_at")
        read_only_fields = fields

    def get_customer_name(self, obj):
        c = obj.order.customer
        return c.get_full_name() or c.username


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    payment = PaymentSerializer(read_only=True)
    customer_name = serializers.SerializerMethodField()
    customer_phone = serializers.CharField(source="customer.phone", read_only=True)
    customer_email = serializers.CharField(source="customer.email", read_only=True)
    table_number = serializers.IntegerField(source="table.number", read_only=True, default=None)
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Order
        fields = ("id", "order_number", "customer", "customer_name", "customer_phone", "customer_email",
                  "table", "table_number", "status", "status_display", "total_amount", "notes",
                  "created_at", "items", "payment")
        read_only_fields = fields

    def get_customer_name(self, obj):
        return obj.customer.get_full_name() or obj.customer.username


class OrderCreateSerializer(serializers.Serializer):
    """Orders are built from the server-side cart. Prices/totals are never read from the client."""

    payment_method = serializers.ChoiceField(choices=Payment.Method.choices, default=Payment.Method.CASH)
    table = serializers.PrimaryKeyRelatedField(queryset=RestaurantTable.objects.all(), required=False, allow_null=True)
    notes = serializers.CharField(max_length=255, required=False, allow_blank=True)


class OrderStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Order.Status.choices)


class PaymentUpdateSerializer(serializers.Serializer):
    method = serializers.ChoiceField(choices=Payment.Method.choices, required=False)
    status = serializers.ChoiceField(choices=Payment.Status.choices, required=False)
