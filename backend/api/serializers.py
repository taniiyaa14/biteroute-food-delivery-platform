from django.contrib.auth import authenticate
from django.db import transaction
from rest_framework import serializers
from rest_framework.authtoken.models import Token

from .models import MenuItem, Order, OrderItem, OrderStatusEvent, User, Vendor
from .services import haversine_km, public_order_id, estimate_minutes


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "username", "email", "role", "phone", "address", "latitude", "longitude", "is_available")


class AuthSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = User.objects.filter(email__iexact=attrs["email"]).first()
        if not user:
            raise serializers.ValidationError("Invalid email or password.")
        authed = authenticate(username=user.username, password=attrs["password"])
        if not authed:
            raise serializers.ValidationError("Invalid email or password.")
        attrs["user"] = authed
        return attrs


class SignupSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ("username", "email", "password", "phone", "address", "latitude", "longitude")

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"],
            phone=validated_data.get("phone", ""),
            address=validated_data.get("address", ""),
            latitude=validated_data.get("latitude", 12.9716),
            longitude=validated_data.get("longitude", 77.5946),
            role=User.Roles.CUSTOMER,
        )
        return user


class TokenResponseSerializer(serializers.Serializer):
    token = serializers.CharField()
    user = UserSerializer()


def token_payload(user):
    token, _ = Token.objects.get_or_create(user=user)
    return {"token": token.key, "user": UserSerializer(user).data}


class VendorSerializer(serializers.ModelSerializer):
    owner = UserSerializer(read_only=True)

    class Meta:
        model = Vendor
        fields = ("id", "owner", "name", "description", "address", "latitude", "longitude", "is_open")


class MenuItemSerializer(serializers.ModelSerializer):
    vendor_name = serializers.CharField(source="vendor.name", read_only=True)

    class Meta:
        model = MenuItem
        fields = (
            "id",
            "vendor",
            "vendor_name",
            "name",
            "description",
            "price",
            "category",
            "image",
            "rating",
            "prep_minutes",
            "is_available",
        )
        read_only_fields = ("vendor",)


class AdminVendorCreateSerializer(serializers.Serializer):
    username = serializers.CharField()
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)
    name = serializers.CharField()
    description = serializers.CharField(required=False, allow_blank=True)
    phone = serializers.CharField(required=False, allow_blank=True)
    address = serializers.CharField()
    latitude = serializers.FloatField(default=12.9716)
    longitude = serializers.FloatField(default=77.5946)

    @transaction.atomic
    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"],
            role=User.Roles.VENDOR,
            phone=validated_data.get("phone", ""),
            address=validated_data["address"],
            latitude=validated_data["latitude"],
            longitude=validated_data["longitude"],
        )
        return Vendor.objects.create(
            owner=user,
            name=validated_data["name"],
            description=validated_data.get("description", ""),
            address=validated_data["address"],
            latitude=validated_data["latitude"],
            longitude=validated_data["longitude"],
        )


class AdminDriverCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ("username", "email", "password", "phone", "address", "latitude", "longitude", "is_available")

    def create(self, validated_data):
        return User.objects.create_user(**validated_data, role=User.Roles.DRIVER)


class OrderItemSerializer(serializers.ModelSerializer):
    menu_item_id = serializers.IntegerField(source="menu_item.id", read_only=True)

    class Meta:
        model = OrderItem
        fields = ("id", "menu_item_id", "name", "price", "quantity")


class OrderStatusEventSerializer(serializers.ModelSerializer):
    actor_name = serializers.CharField(source="actor.username", read_only=True)

    class Meta:
        model = OrderStatusEvent
        fields = ("id", "status", "actor_name", "note", "created_at")


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    events = OrderStatusEventSerializer(many=True, read_only=True)
    vendor = VendorSerializer(read_only=True)
    customer = UserSerializer(read_only=True)
    driver = UserSerializer(read_only=True)

    class Meta:
        model = Order
        fields = (
            "id",
            "public_id",
            "customer",
            "vendor",
            "driver",
            "items",
            "events",
            "status",
            "total",
            "payment_method",
            "delivery_address",
            "delivery_phone",
            "customer_latitude",
            "customer_longitude",
            "driver_latitude",
            "driver_longitude",
            "distance_km",
            "eta_minutes",
            "created_at",
            "updated_at",
            "accepted_at",
            "assigned_at",
            "delivered_at",
        )


class PlaceOrderItemSerializer(serializers.Serializer):
    menu_item = serializers.PrimaryKeyRelatedField(queryset=MenuItem.objects.filter(is_available=True))
    quantity = serializers.IntegerField(min_value=1)


class PlaceOrderSerializer(serializers.Serializer):
    vendor = serializers.PrimaryKeyRelatedField(queryset=Vendor.objects.filter(is_open=True))
    items = PlaceOrderItemSerializer(many=True)
    payment_method = serializers.CharField(max_length=20)
    delivery_address = serializers.CharField(max_length=255)
    delivery_phone = serializers.CharField(max_length=40)
    customer_latitude = serializers.FloatField(default=12.9716)
    customer_longitude = serializers.FloatField(default=77.5946)

    def validate(self, attrs):
        vendor = attrs["vendor"]
        for item in attrs["items"]:
            if item["menu_item"].vendor_id != vendor.id:
                raise serializers.ValidationError("All items must belong to the selected vendor.")
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        items_data = validated_data.pop("items")
        user = self.context["request"].user
        total = sum(item["menu_item"].price * item["quantity"] for item in items_data)
        vendor = validated_data["vendor"]
        distance = haversine_km(
            vendor.latitude,
            vendor.longitude,
            validated_data["customer_latitude"],
            validated_data["customer_longitude"],
        )
        order = Order.objects.create(
            public_id=public_order_id(),
            customer=user,
            total=total,
            distance_km=round(distance, 2),
            eta_minutes=estimate_minutes(distance) + 20,
            **validated_data,
        )
        for item in items_data:
            menu_item = item["menu_item"]
            OrderItem.objects.create(
                order=order,
                menu_item=menu_item,
                name=menu_item.name,
                price=menu_item.price,
                quantity=item["quantity"],
            )
        OrderStatusEvent.objects.create(order=order, status=order.status, actor=user, note="Order placed")
        return order
