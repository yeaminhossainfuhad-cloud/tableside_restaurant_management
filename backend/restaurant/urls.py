from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register("categories", views.CategoryViewSet, basename="category")
router.register("foods", views.FoodViewSet, basename="food")
router.register("tables", views.TableViewSet, basename="table")
router.register("orders", views.OrderViewSet, basename="order")
router.register("payments", views.PaymentViewSet, basename="payment")

urlpatterns = [
    path("cart/", views.CartView.as_view()),
    path("cart/items/", views.CartItemsView.as_view()),
    path("cart/items/<int:pk>/", views.CartItemDetailView.as_view()),
    path("dashboard/", views.DashboardView.as_view()),
    path("reports/sales/", views.SalesReportView.as_view()),
    path("", include(router.urls)),
]
