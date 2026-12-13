from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import CustomerViewSet, LoginView, LogoutView, MeView, RegisterView

router = DefaultRouter()
router.register("customers", CustomerViewSet, basename="customer")

urlpatterns = [
    path("register/", RegisterView.as_view()),
    path("login/", LoginView.as_view()),
    path("logout/", LogoutView.as_view()),
    path("me/", MeView.as_view()),
    path("", include(router.urls)),
]
