import { createContext, useContext, useCallback, useEffect, useState } from 'react';
import { deliveryApi, wsUrl } from '../services/api';
import { useAuth } from './AuthContext';

const OrderContext = createContext();

export const useOrders = () => useContext(OrderContext);

export const OrderProvider = ({ children }) => {
  const [orders, setOrders] = useState([]);
  const { user, updateProfile } = useAuth();

  const refreshOrders = useCallback(async () => {
    if (!user) {
      setOrders([]);
      return [];
    }
    const data = await deliveryApi.orders();
    setOrders(data);
    return data;
  }, [user]);

  useEffect(() => {
    refreshOrders().catch(console.error);
  }, [refreshOrders]);

  useEffect(() => {
    if (!user) return;
    const socket = new WebSocket(wsUrl('/deliveries/'));
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type !== 'order.update') return;
      if (user.role === 'driver' && !user.is_available && message.order.status === 'searching_driver') {
        return;
      }
      setOrders(prev => {
        const exists = prev.some(order => order.id === message.order.id);
        if (exists) {
          return prev.map(order => order.id === message.order.id ? message.order : order);
        }
        return [message.order, ...prev];
      });
    };
    socket.onerror = () => refreshOrders().catch(console.error);
    return () => socket.close();
  }, [refreshOrders, user]);

  useEffect(() => {
    if (!user) return;
    const interval = setInterval(() => {
      refreshOrders().catch(console.error);
    }, 12000);
    return () => clearInterval(interval);
  }, [refreshOrders, user]);

  const placeOrder = async (items, total, paymentMethod, address, phone) => {
    if (!items[0]?.vendor) {
      throw new Error('Your cart has items without a restaurant. Please add dishes from the menu again.');
    }
    const order = await deliveryApi.placeOrder({
      vendor: items[0].vendor,
      items: items.map(item => ({ menu_item: item.id, quantity: item.quantity })),
      payment_method: paymentMethod,
      delivery_address: address,
      delivery_phone: phone,
      customer_latitude: user?.latitude || 12.9784,
      customer_longitude: user?.longitude || 77.6408,
    });
    setOrders(prevOrders => [order, ...prevOrders.filter(prev => prev.id !== order.id)]);
    return order;
  };

  const upsertOrder = (order) => {
    setOrders(prev => prev.some(item => item.id === order.id)
      ? prev.map(item => item.id === order.id ? order : item)
      : [order, ...prev]);
    return order;
  };

  const vendorAccept = async (id) => upsertOrder(await deliveryApi.vendorAccept(id));
  const driverAccept = async (id) => {
    const order = await deliveryApi.driverAccept(id);
    updateProfile({ is_available: false });
    setOrders(prev => prev.filter(item => item.status !== 'searching_driver' || item.id === order.id));
    return upsertOrder(order);
  };
  const markPickedUp = async (id) => upsertOrder(await deliveryApi.pickedUp(id));
  const markDelivered = async (id) => {
    const order = await deliveryApi.delivered(id);
    updateProfile({ is_available: true });
    return upsertOrder(order);
  };

  const getActiveOrder = () => {
    return orders.find(o => !['delivered', 'cancelled'].includes(o.status));
  };

  return (
    <OrderContext.Provider value={{
      orders,
      placeOrder,
      getActiveOrder,
      refreshOrders,
      vendorAccept,
      driverAccept,
      markPickedUp,
      markDelivered,
      setOrders
    }}>
      {children}
    </OrderContext.Provider>
  );
};
