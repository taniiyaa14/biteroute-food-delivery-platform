from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AdminMenuItemViewSet,
    AdminUserViewSet,
    LoginView,
    MeView,
    MenuItemViewSet,
    OrderViewSet,
    SignupView,
    VendorMenuItemViewSet,
    VendorViewSet,
    dashboard_stats,
)

router = DefaultRouter()
router.register("vendors", VendorViewSet, basename="vendors")
router.register("menu-items", MenuItemViewSet, basename="menu-items")
router.register("orders", OrderViewSet, basename="orders")
router.register("admin/users", AdminUserViewSet, basename="admin-users")
router.register("admin/menu-items", AdminMenuItemViewSet, basename="admin-menu-items")
router.register("vendor/menu-items", VendorMenuItemViewSet, basename="vendor-menu-items")

urlpatterns = [
    path("auth/login/", LoginView.as_view()),
    path("auth/signup/", SignupView.as_view()),
    path("auth/me/", MeView.as_view()),
    path("admin/dashboard/", dashboard_stats),
    path("", include(router.urls)),
]
