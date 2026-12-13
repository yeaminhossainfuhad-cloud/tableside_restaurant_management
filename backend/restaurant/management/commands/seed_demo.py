from django.contrib.auth import get_user_model
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand

from restaurant.models import Category, FoodItem, RestaurantTable

from .food_art import DISHES, svg_for

User = get_user_model()

MENU = {
    "Burger": [("Classic Beef Burger", "Grilled patty, cheddar, pickles, house sauce.", "320"),
               ("Crispy Chicken Burger", "Buttermilk fried chicken with slaw.", "290")],
    "Pizza": [("Margherita", "Tomato, mozzarella, fresh basil.", "550"),
              ("BBQ Chicken Pizza", "Smoky BBQ sauce, chicken, red onion.", "690")],
    "Rice and Meals": [("Chicken Biryani", "Fragrant basmati rice with spiced chicken.", "380"),
                       ("Beef Tehari", "Mustard-oil rice with tender beef.", "360")],
    "Fast Food": [("Loaded Fries", "Fries with cheese sauce and jalapeños.", "190")],
    "Drinks": [("Fresh Lime Soda", "Sweet or salted.", "90"), ("Mango Lassi", "Thick, chilled yogurt drink.", "130")],
    "Desserts": [("Chocolate Brownie", "Warm, with a scoop of vanilla.", "170")],
}


class Command(BaseCommand):
    help = "Create demo users, categories, food and tables (safe to re-run)."

    def handle(self, *args, **opts):
        if not User.objects.filter(username="admin").exists():
            User.objects.create_superuser("admin", "admin@example.com", "Admin12345")
        if not User.objects.filter(username="staff").exists():
            User.objects.create_user("staff", "staff@example.com", "Staff12345", role="staff")
        if not User.objects.filter(username="customer").exists():
            User.objects.create_user("customer", "customer@example.com", "Customer12345",
                                     first_name="Demo", last_name="Customer", role="customer")
        for cat, items in MENU.items():
            c, _ = Category.objects.get_or_create(name=cat)
            for name, desc, price in items:
                food, _ = FoodItem.objects.get_or_create(name=name, defaults={"category": c, "description": desc, "price": price})
                if not food.image and name in DISHES:  # only fills in missing pictures, never overwrites uploads
                    food.image.save(f"{name.lower().replace(' ', '-')}.svg", ContentFile(svg_for(name)), save=True)
        for n, cap in [(1, 2), (2, 2), (3, 4), (4, 4), (5, 6), (6, 8)]:
            RestaurantTable.objects.get_or_create(number=n, defaults={"capacity": cap})
        self.stdout.write(self.style.SUCCESS("Demo data ready. admin/Admin12345, staff/Staff12345, customer/Customer12345"))
