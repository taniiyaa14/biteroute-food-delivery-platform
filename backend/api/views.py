from django.db.models import Count, Q, Sum
from django.utils import timezone
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import MenuItem, Order, User, Vendor
from .permissions import IsAdminRole
from .permissions import IsVendorRole
from .serializers import (
    AdminDriverCreateSerializer,
    AdminVendorCreateSerializer,
    AuthSerializer,
    MenuItemSerializer,
    OrderSerializer,
    PlaceOrderSerializer,
    SignupSerializer,
    UserSerializer,
    VendorSerializer,
    token_payload,
)
from .services import broadcast_order, estimate_minutes, haversine_km


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = AuthSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(token_payload(serializer.validated_data["user"]))


class SignupView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = SignupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(token_payload(user), status=status.HTTP_201_CREATED)


class MeView(APIView):
    def get(self, request):
        return Response(UserSerializer(request.user).data)


class VendorViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Vendor.objects.filter(is_open=True).prefetch_related("menu_items")
    serializer_class = VendorSerializer
    permission_classes = [AllowAny]

    @action(detail=True, methods=["get"], permission_classes=[AllowAny])
    def menu(self, request, pk=None):
        vendor = self.get_object()
        items = vendor.menu_items.filter(is_available=True)
        return Response(MenuItemSerializer(items, many=True).data)


class MenuItemViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = MenuItem.objects.filter(is_available=True).select_related("vendor")
    serializer_class = MenuItemSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = super().get_queryset()
        vendor_id = self.request.query_params.get("vendor")
        if vendor_id:
            queryset = queryset.filter(vendor_id=vendor_id)
        return queryset


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = Order.objects.select_related("customer", "vendor", "vendor__owner", "driver").prefetch_related("items", "events")
        if user.role == User.Roles.ADMIN:
            return queryset
        if user.role == User.Roles.VENDOR:
            return queryset.filter(vendor__owner=user)
        if user.role == User.Roles.DRIVER:
            driver_orders = Q(driver=user)
            if user.is_available:
                driver_orders |= Q(status=Order.Status.SEARCHING_DRIVER)
            return queryset.filter(driver_orders)
        return queryset.filter(customer=user)

    def get_serializer_class(self):
        if self.action == "create":
            return PlaceOrderSerializer
        return OrderSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        broadcast_order(order)
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=["get"])
    def active(self, request):
        order = self.get_queryset().exclude(status__in=[Order.Status.DELIVERED, Order.Status.CANCELLED]).first()
        if not order:
            return Response(None)
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=["post"])
    def vendor_accept(self, request, pk=None):
        order = self.get_object()
        if request.user.role != User.Roles.VENDOR or order.vendor.owner_id != request.user.id:
            return Response({"detail": "Only the owning vendor can accept this order."}, status=status.HTTP_403_FORBIDDEN)
        if order.status != Order.Status.PENDING_VENDOR:
            return Response({"detail": "This order is not waiting for vendor acceptance."}, status=status.HTTP_400_BAD_REQUEST)
        order.mark_status(Order.Status.VENDOR_ACCEPTED, actor=request.user, note="Vendor accepted the order")
        order.mark_status(Order.Status.SEARCHING_DRIVER, actor=request.user, note="Looking for nearby drivers")
        broadcast_order(order)
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=["post"])
    def driver_accept(self, request, pk=None):
        order = self.get_object()
        if request.user.role != User.Roles.DRIVER:
            return Response({"detail": "Only drivers can accept deliveries."}, status=status.HTTP_403_FORBIDDEN)
        if not request.user.is_available:
            return Response({"detail": "You already have an active delivery."}, status=status.HTTP_400_BAD_REQUEST)
        if order.status != Order.Status.SEARCHING_DRIVER:
            return Response({"detail": "This delivery is no longer available."}, status=status.HTTP_400_BAD_REQUEST)

        distance_to_customer = haversine_km(
            request.user.latitude,
            request.user.longitude,
            order.customer_latitude,
            order.customer_longitude,
        )
        order.driver = request.user
        order.driver_latitude = request.user.latitude
        order.driver_longitude = request.user.longitude
        order.distance_km = round(distance_to_customer, 2)
        order.eta_minutes = estimate_minutes(distance_to_customer)
        order.assigned_at = timezone.now()
        order.status = Order.Status.DRIVER_ASSIGNED
        order.save()
        request.user.is_available = False
        request.user.save(update_fields=["is_available"])
        order.events.create(status=Order.Status.DRIVER_ASSIGNED, actor=request.user, note="Driver assigned")
        broadcast_order(order)
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=["post"])
    def picked_up(self, request, pk=None):
        order = self.get_object()
        if request.user.role != User.Roles.DRIVER or order.driver_id != request.user.id:
            return Response({"detail": "Only the assigned driver can update this delivery."}, status=status.HTTP_403_FORBIDDEN)
        if order.status != Order.Status.DRIVER_ASSIGNED:
            return Response({"detail": "This order cannot be picked up yet."}, status=status.HTTP_400_BAD_REQUEST)
        order.mark_status(Order.Status.PICKED_UP, actor=request.user, note="Order picked up")
        broadcast_order(order)
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=["post"])
    def delivered(self, request, pk=None):
        order = self.get_object()
        if request.user.role != User.Roles.DRIVER or order.driver_id != request.user.id:
            return Response({"detail": "Only the assigned driver can complete this delivery."}, status=status.HTTP_403_FORBIDDEN)
        if order.status not in [Order.Status.DRIVER_ASSIGNED, Order.Status.PICKED_UP]:
            return Response({"detail": "This order cannot be completed from its current state."}, status=status.HTTP_400_BAD_REQUEST)
        order.mark_status(Order.Status.DELIVERED, actor=request.user, note="Delivery completed")
        request.user.is_available = True
        request.user.save(update_fields=["is_available"])
        broadcast_order(order)
        return Response(OrderSerializer(order).data)


class AdminUserViewSet(mixins.ListModelMixin, viewsets.GenericViewSet):
    serializer_class = UserSerializer
    permission_classes = [IsAdminRole]
    queryset = User.objects.all().order_by("role", "username")

    @action(detail=False, methods=["post"])
    def create_vendor(self, request):
        serializer = AdminVendorCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        vendor = serializer.save()
        return Response(VendorSerializer(vendor).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=["post"])
    def create_driver(self, request):
        serializer = AdminDriverCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        driver = serializer.save()
        return Response(UserSerializer(driver).data, status=status.HTTP_201_CREATED)


class AdminMenuItemViewSet(viewsets.ModelViewSet):
    serializer_class = MenuItemSerializer
    permission_classes = [IsAdminRole]
    queryset = MenuItem.objects.select_related("vendor").all()

    def perform_create(self, serializer):
        vendor_id = self.request.data.get("vendor")
        vendor = Vendor.objects.get(id=vendor_id)
        serializer.save(vendor=vendor)


class VendorMenuItemViewSet(viewsets.ModelViewSet):
    serializer_class = MenuItemSerializer
    permission_classes = [IsVendorRole]

    def get_queryset(self):
        return MenuItem.objects.select_related("vendor").filter(vendor__owner=self.request.user).order_by("category", "name")

    def perform_create(self, serializer):
        serializer.save(vendor=self.request.user.vendor_profile)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    if request.user.role != User.Roles.ADMIN:
        return Response({"detail": "Only admins can view dashboard stats."}, status=status.HTTP_403_FORBIDDEN)
    orders = Order.objects.all()
    data = {
        "total_orders": orders.count(),
        "active_orders": orders.exclude(status__in=[Order.Status.DELIVERED, Order.Status.CANCELLED]).count(),
        "delivered_orders": orders.filter(status=Order.Status.DELIVERED).count(),
        "revenue": orders.aggregate(total=Sum("total"))["total"] or 0,
        "vendors": Vendor.objects.count(),
        "drivers": User.objects.filter(role=User.Roles.DRIVER).count(),
        "available_drivers": User.objects.filter(role=User.Roles.DRIVER, is_available=True).count(),
        "by_status": list(orders.values("status").annotate(count=Count("id")).order_by("status")),
    }
    return Response(data)
