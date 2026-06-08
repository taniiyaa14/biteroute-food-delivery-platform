from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import MenuItem, Order, OrderItem, OrderStatusEvent, User, Vendor


@admin.register(User)
class BiteRouteUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ("BiteRoute", {"fields": ("role", "phone", "address", "latitude", "longitude", "is_available")}),
    )
    list_display = ("username", "email", "role", "is_available", "is_staff")


admin.site.register(Vendor)
admin.site.register(MenuItem)
admin.site.register(Order)
admin.site.register(OrderItem)
admin.site.register(OrderStatusEvent)
