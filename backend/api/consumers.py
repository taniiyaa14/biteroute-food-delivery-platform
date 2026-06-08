from channels.generic.websocket import AsyncJsonWebsocketConsumer


class DeliveryConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        user = self.scope.get("user")
        if not user or not user.is_authenticated:
            await self.close()
            return

        self.groups_to_join = []
        order_id = self.scope["url_route"]["kwargs"].get("order_id")
        if order_id:
            self.groups_to_join.append(f"order_{order_id}")

        if user.role == "admin":
            self.groups_to_join.append("admin_deliveries")
        if user.role == "vendor" and hasattr(user, "vendor_profile"):
            self.groups_to_join.append(f"vendor_{user.vendor_profile.id}")
        if user.role == "driver":
            self.groups_to_join.append(f"driver_{user.id}")
            if user.is_available:
                self.groups_to_join.append("drivers_available")

        for group in self.groups_to_join:
            await self.channel_layer.group_add(group, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        for group in getattr(self, "groups_to_join", []):
            await self.channel_layer.group_discard(group, self.channel_name)

    async def order_update(self, event):
        await self.send_json({"type": "order.update", "order": event["order"]})
