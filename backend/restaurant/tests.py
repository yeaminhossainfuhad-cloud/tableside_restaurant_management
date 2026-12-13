from decimal import Decimal

from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from .models import Category, FoodItem, Order

User = get_user_model()


class RestaurantRulesTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser("admin", "a@x.com", "Admin12345")
        self.cust = User.objects.create_user("cust", "c@x.com", "Cust12345!", role="customer")
        self.other = User.objects.create_user("other", "o@x.com", "Other12345!", role="customer")
        self.cat = Category.objects.create(name="Pizza")
        self.pizza = FoodItem.objects.create(name="Margherita", category=self.cat, price="500.00")
        self.hidden = FoodItem.objects.create(name="Hidden", category=self.cat, price="100.00", is_available=False)

    def login(self, user):
        self.client.force_authenticate(user)

    def test_register_always_creates_customer(self):
        r = self.client.post("/api/register/", {"username": "n", "email": "n@x.com", "password": "Strong12345!",
                                                  "password2": "Strong12345!", "role": "admin"})
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.data["user"]["role"], "customer")

    def test_customer_cannot_manage_menu_or_dashboard(self):
        self.login(self.cust)
        self.assertEqual(self.client.post("/api/categories/", {"name": "X"}).status_code, 403)
        self.assertEqual(self.client.post("/api/foods/", {"name": "X", "category": self.cat.id, "price": "1"}).status_code, 403)
        self.assertEqual(self.client.get("/api/dashboard/").status_code, 403)

    def test_customers_only_see_available_food(self):
        self.login(self.cust)
        names = [f["name"] for f in self.client.get("/api/foods/").data]
        self.assertEqual(names, ["Margherita"])
        self.assertEqual(self.client.get(f"/api/foods/{self.hidden.id}/").status_code, 404)

    def test_cannot_add_unavailable_or_zero_quantity(self):
        self.login(self.cust)
        self.assertEqual(self.client.post("/api/cart/items/", {"food": self.hidden.id, "quantity": 1}).status_code, 400)
        self.assertEqual(self.client.post("/api/cart/items/", {"food": self.pizza.id, "quantity": 0}).status_code, 400)

    def test_order_total_price_snapshot_and_cart_cleared(self):
        self.login(self.cust)
        self.client.post("/api/cart/items/", {"food": self.pizza.id, "quantity": 2})
        r = self.client.post("/api/orders/", {"payment_method": "card", "total_amount": "1.00"})
        self.assertEqual(r.status_code, 201)
        self.assertEqual(Decimal(r.data["total_amount"]), Decimal("1000.00"))  # client total ignored
        self.pizza.price = Decimal("999.00")
        self.pizza.save()
        detail = self.client.get(f"/api/orders/{r.data['id']}/").data
        self.assertEqual(Decimal(detail["items"][0]["unit_price"]), Decimal("500.00"))  # price at order time
        self.assertEqual(self.client.get("/api/cart/").data["items"], [])

    def test_empty_cart_rejected(self):
        self.login(self.cust)
        self.assertEqual(self.client.post("/api/orders/", {}).status_code, 400)

    def test_customers_see_only_own_orders_and_cannot_change_status(self):
        self.login(self.cust)
        self.client.post("/api/cart/items/", {"food": self.pizza.id, "quantity": 1})
        oid = self.client.post("/api/orders/", {}).data["id"]
        self.login(self.other)
        self.assertEqual(self.client.get("/api/orders/").data, [])
        self.assertEqual(self.client.get(f"/api/orders/{oid}/").status_code, 404)
        self.login(self.cust)
        self.assertEqual(self.client.patch(f"/api/orders/{oid}/status/", {"status": "completed"}).status_code, 403)

    def test_admin_status_flow_and_cancelled_not_a_sale(self):
        self.login(self.cust)
        self.client.post("/api/cart/items/", {"food": self.pizza.id, "quantity": 1})
        oid = self.client.post("/api/orders/", {}).data["id"]
        self.login(self.admin)
        self.assertEqual(self.client.patch(f"/api/orders/{oid}/status/", {"status": "confirmed"}).status_code, 200)
        self.assertEqual(self.client.patch(f"/api/orders/{oid}/status/", {"status": "pending"}).status_code, 400)
        self.assertEqual(Decimal(self.client.get("/api/dashboard/").data["total_sales"]), Decimal("500.00"))
        self.client.patch(f"/api/orders/{oid}/status/", {"status": "cancelled"})
        self.assertEqual(Decimal(self.client.get("/api/dashboard/").data["total_sales"]), Decimal("0"))
        self.assertEqual(self.client.patch(f"/api/orders/{oid}/status/", {"status": "ready"}).status_code, 400)

    def test_simulated_payment(self):
        self.login(self.cust)
        self.client.post("/api/cart/items/", {"food": self.pizza.id, "quantity": 1})
        oid = self.client.post("/api/orders/", {"payment_method": "mobile_banking"}).data["id"]
        r = self.client.post(f"/api/orders/{oid}/pay/", {})
        self.assertEqual(r.data["payment"]["status"], "paid")
        self.assertEqual(self.client.post(f"/api/orders/{oid}/pay/", {}).status_code, 400)

    def test_category_in_use_cannot_be_deleted(self):
        self.login(self.admin)
        self.assertEqual(self.client.delete(f"/api/categories/{self.cat.id}/").status_code, 400)
