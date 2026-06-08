from django.urls import path

from .consumers import DeliveryConsumer

websocket_urlpatterns = [
    path("ws/deliveries/", DeliveryConsumer.as_asgi()),
    path("ws/orders/<int:order_id>/", DeliveryConsumer.as_asgi()),
]
