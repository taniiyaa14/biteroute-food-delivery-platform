import { Bike, CheckCircle, MapPin, PackageCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';
import './OperationsDashboard.css';

const DriverDashboard = () => {
  const { user } = useAuth();
  const { orders, driverAccept, markPickedUp, markDelivered } = useOrders();
  const available = user?.is_available ? orders.filter(order => order.status === 'searching_driver') : [];
  const assigned = orders.filter(order => ['driver_assigned', 'picked_up'].includes(order.status));

  return (
    <div className="ops-page container animate-fade-in">
      <div className="ops-header">
        <div>
          <span className="promo-badge"><Bike size={14} /> Driver Console</span>
          <h2 className="page-title mt-2">Nearby Deliveries</h2>
          <p className="text-secondary mt-1">
            {user?.is_available ? 'Accept matched deliveries and update the customer in real time.' : 'You are marked busy until your active delivery is completed.'}
          </p>
        </div>
      </div>

      <div className="ops-stat-grid mt-6">
        <div className="ops-stat glass-panel"><MapPin /><span>Available</span><strong>{available.length}</strong></div>
        <div className="ops-stat glass-panel"><PackageCheck /><span>Assigned</span><strong>{assigned.length}</strong></div>
        <div className="ops-stat glass-panel"><CheckCircle /><span>Delivered</span><strong>{orders.filter(o => o.status === 'delivered').length}</strong></div>
      </div>

      <div className="ops-list mt-6">
        {[...assigned, ...available].map(order => (
          <div className="ops-order glass-panel" key={order.id}>
            <div>
              <div className="ops-order-title">
                <strong>{order.public_id}</strong>
                <span className={`status-pill ${order.status}`}>{order.status.replaceAll('_', ' ')}</span>
              </div>
              <p className="text-secondary mt-1">{order.vendor.name} to {order.delivery_address}</p>
              <div className="ops-items mt-2">
                <span>{Number(order.distance_km).toFixed(1)} km</span>
                <span>{order.eta_minutes} min ETA</span>
              </div>
            </div>
            <div className="ops-actions">
              <strong>${Number(order.total).toFixed(2)}</strong>
              {order.status === 'searching_driver' && <button className="btn btn-primary btn-small" onClick={() => driverAccept(order.id)}>Accept Delivery</button>}
              {order.status === 'driver_assigned' && <button className="btn btn-secondary btn-small" onClick={() => markPickedUp(order.id)}>Picked Up</button>}
              {order.status === 'picked_up' && <button className="btn btn-primary btn-small" onClick={() => markDelivered(order.id)}>Delivered</button>}
            </div>
          </div>
        ))}
        {[...assigned, ...available].length === 0 && <div className="ops-empty glass-panel">No nearby deliveries yet.</div>}
      </div>
    </div>
  );
};

export default DriverDashboard;
