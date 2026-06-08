from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone


class User(AbstractUser):
    class Roles(models.TextChoices):
        CUSTOMER = "customer", "Customer"
        VENDOR = "vendor", "Vendor"
        DRIVER = "driver", "Driver"
        ADMIN = "admin", "Admin"

    role = models.CharField(max_length=20, choices=Roles.choices, default=Roles.CUSTOMER)
    phone = models.CharField(max_length=40, blank=True)
    address = models.CharField(max_length=255, blank=True)
    latitude = models.FloatField(default=12.9716)
    longitude = models.FloatField(default=77.5946)
    is_available = models.BooleanField(default=True)

    def save(self, *args, **kwargs):
        if self.is_superuser:
            self.role = self.Roles.ADMIN
        if self.role == self.Roles.ADMIN:
            self.is_staff = True
            self.is_superuser = True
        if kwargs.get("update_fields") is not None:
            update_fields = set(kwargs["update_fields"])
            update_fields.update({"role", "is_staff", "is_superuser"})
            kwargs["update_fields"] = update_fields
        super().save(*args, **kwargs)


class Vendor(models.Model):
    owner = models.OneToOneField(User, on_delete=models.CASCADE, related_name="vendor_profile")
    name = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    address = models.CharField(max_length=255)
    latitude = models.FloatField(default=12.9716)
    longitude = models.FloatField(default=77.5946)
    is_open = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class MenuItem(models.Model):
    vendor = models.ForeignKey(Vendor, on_delete=models.CASCADE, related_name="menu_items")
    name = models.CharField(max_length=120)
    description = models.TextField()
    price = models.DecimalField(max_digits=8, decimal_places=2)
    category = models.CharField(max_length=60)
    image = models.URLField(blank=True)
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=4.7)
    prep_minutes = models.PositiveIntegerField(default=20)
    is_available = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.vendor.name} - {self.name}"


class Order(models.Model):
    class Status(models.TextChoices):
        PENDING_VENDOR = "pending_vendor", "Pending vendor"
        VENDOR_ACCEPTED = "vendor_accepted", "Vendor accepted"
        SEARCHING_DRIVER = "searching_driver", "Searching driver"
        DRIVER_ASSIGNED = "driver_assigned", "Driver assigned"
        PICKED_UP = "picked_up", "Picked up"
        DELIVERED = "delivered", "Delivered"
        CANCELLED = "cancelled", "Cancelled"

    public_id = models.CharField(max_length=20, unique=True)
    customer = models.ForeignKey(User, on_delete=models.CASCADE, related_name="customer_orders")
    vendor = models.ForeignKey(Vendor, on_delete=models.PROTECT, related_name="orders")
    driver = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        related_name="driver_orders",
        null=True,
        blank=True,
        limit_choices_to={"role": User.Roles.DRIVER},
    )
    status = models.CharField(max_length=30, choices=Status.choices, default=Status.PENDING_VENDOR)
    total = models.DecimalField(max_digits=9, decimal_places=2)
    payment_method = models.CharField(max_length=20)
    delivery_address = models.CharField(max_length=255)
    delivery_phone = models.CharField(max_length=40)
    customer_latitude = models.FloatField(default=12.9716)
    customer_longitude = models.FloatField(default=77.5946)
    driver_latitude = models.FloatField(null=True, blank=True)
    driver_longitude = models.FloatField(null=True, blank=True)
    distance_km = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    eta_minutes = models.PositiveIntegerField(default=35)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    accepted_at = models.DateTimeField(null=True, blank=True)
    assigned_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def mark_status(self, status, actor=None, note=""):
        self.status = status
        if status == self.Status.VENDOR_ACCEPTED:
            self.accepted_at = timezone.now()
        if status == self.Status.DRIVER_ASSIGNED:
            self.assigned_at = timezone.now()
        if status == self.Status.DELIVERED:
            self.delivered_at = timezone.now()
        self.save()
        OrderStatusEvent.objects.create(order=self, status=status, actor=actor, note=note)

    def __str__(self):
        return self.public_id


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    menu_item = models.ForeignKey(MenuItem, on_delete=models.PROTECT)
    name = models.CharField(max_length=120)
    price = models.DecimalField(max_digits=8, decimal_places=2)
    quantity = models.PositiveIntegerField(default=1)


class OrderStatusEvent(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="events")
    status = models.CharField(max_length=30, choices=Order.Status.choices)
    actor = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    note = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]
