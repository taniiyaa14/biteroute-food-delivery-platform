import math
import random

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer


def haversine_km(lat1, lon1, lat2, lon2):
    radius = 6371
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (
        math.sin(delta_phi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2) ** 2
    )
    return radius * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def estimate_minutes(distance_km, speed_kmph=24):
    return max(5, math.ceil((distance_km / speed_kmph) * 60))


def public_order_id():
    return f"BR-{random.randint(100000, 999999)}"


def broadcast_order(order):
    from .serializers import OrderSerializer

    payload = OrderSerializer(order).data
    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
        f"order_{order.id}",
        {"type": "order_update", "order": payload},
    )
    async_to_sync(channel_layer.group_send)(
        "admin_deliveries",
        {"type": "order_update", "order": payload},
    )
    async_to_sync(channel_layer.group_send)(
        f"vendor_{order.vendor_id}",
        {"type": "order_update", "order": payload},
    )
    async_to_sync(channel_layer.group_send)(
        "drivers_available",
        {"type": "order_update", "order": payload},
    )
    if order.driver_id:
        async_to_sync(channel_layer.group_send)(
            f"driver_{order.driver_id}",
            {"type": "order_update", "order": payload},
        )
