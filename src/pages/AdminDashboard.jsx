import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, Bike, PackageCheck, Plus, Store } from 'lucide-react';
import { adminApi, deliveryApi } from '../services/api';
import { useOrders } from '../context/OrderContext';
import './OperationsDashboard.css';

const initialVendor = { username: '', email: '', password: 'vendor123', name: '', description: '', phone: '', address: '', latitude: 12.9716, longitude: 77.5946 };
const initialDriver = { username: '', email: '', password: 'driver123', phone: '', address: 'Bengaluru', latitude: 12.9752, longitude: 77.6257, is_available: true };

const scrollToSection = (id) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const AdminDashboard = () => {
  const { orders, refreshOrders } = useOrders();
  const [stats, setStats] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [users, setUsers] = useState([]);
  const [vendorForm, setVendorForm] = useState(initialVendor);
  const [driverForm, setDriverForm] = useState(initialDriver);
  const [message, setMessage] = useState('');

  const drivers = useMemo(() => users.filter(user => user.role === 'driver'), [users]);

  const loadAdmin = useCallback(async () => {
    const [statsData, vendorData, userData] = await Promise.all([
      adminApi.dashboard(),
      deliveryApi.vendors(),
      adminApi.users(),
      refreshOrders(),
    ]);
    setStats(statsData);
    setVendors(vendorData);
    setUsers(userData);
  }, [refreshOrders]);

  useEffect(() => {
    loadAdmin().catch(console.error);
  }, [loadAdmin]);

  const createVendor = async (event) => {
    event.preventDefault();
    await adminApi.createVendor(vendorForm);
    setVendorForm(initialVendor);
    setMessage('Vendor created.');
    loadAdmin().catch(console.error);
  };

  const createDriver = async (event) => {
    event.preventDefault();
    await adminApi.createDriver(driverForm);
    setDriverForm(initialDriver);
    setMessage('Driver created.');
    loadAdmin().catch(console.error);
  };

  const updateVendorField = (key, value) => setVendorForm(prev => ({ ...prev, [key]: value }));
  const updateDriverField = (key, value) => setDriverForm(prev => ({ ...prev, [key]: value }));

  return (
    <div className="ops-page container animate-fade-in">
      <div className="ops-header">
        <div>
          <span className="promo-badge"><BarChart3 size={14} /> Admin Dashboard</span>
          <h2 className="page-title mt-2">Delivery Control Center</h2>
          <p className="text-secondary mt-1">Track live deliveries, vendors, and driver availability.</p>
        </div>
      </div>

      <div className="ops-stat-grid mt-6">
        <button className="ops-stat glass-panel" onClick={() => scrollToSection('admin-deliveries')}>
          <PackageCheck /><span>Deliveries</span><strong>{stats?.total_orders ?? 0}</strong>
        </button>
        <button className="ops-stat glass-panel" onClick={() => scrollToSection('admin-vendors')}>
          <Store /><span>Vendors</span><strong>{vendors.length}</strong>
        </button>
        <button className="ops-stat glass-panel" onClick={() => scrollToSection('admin-drivers')}>
          <Bike /><span>Drivers</span><strong>{drivers.length}</strong>
        </button>
      </div>

      {message && <div className="ops-message glass-panel mt-4">{message}</div>}

      <section className="ops-section mt-6" id="admin-deliveries">
        <div className="section-heading">
          <h3>Live Deliveries</h3>
          <span className="text-secondary">{stats?.active_orders ?? 0} active - {stats?.delivered_orders ?? 0} delivered</span>
        </div>
        <div className="ops-table glass-panel mt-4">
          <div className="ops-table-header deliveries-table">
            <span>Order</span>
            <span>Vendor</span>
            <span>Customer</span>
            <span>Driver</span>
            <span>Status</span>
            <span>ETA</span>
            <span>Total</span>
          </div>
          {orders.map(order => (
            <div className="ops-table-row deliveries-table" key={order.id}>
              <span>{order.public_id}</span>
              <span>{order.vendor.name}</span>
              <span>{order.customer.username}</span>
              <span>{order.driver?.username || 'Unassigned'}</span>
              <span className={`status-pill ${order.status}`}>{order.status.replaceAll('_', ' ')}</span>
              <span>{order.eta_minutes} min</span>
              <span>${Number(order.total).toFixed(2)}</span>
            </div>
          ))}
          {orders.length === 0 && <div className="ops-empty">No deliveries yet.</div>}
        </div>
      </section>

      <section className="ops-section mt-6" id="admin-vendors">
        <div className="section-heading">
          <h3>Vendors</h3>
          <span className="text-secondary">Restaurant accounts and locations</span>
        </div>
        <div className="admin-grid mt-4">
          <form className="ops-form glass-panel" onSubmit={createVendor}>
            <h3><Plus size={18} /> Register Vendor</h3>
            <input className="form-input" placeholder="Owner username" value={vendorForm.username} onChange={e => updateVendorField('username', e.target.value)} required />
            <input className="form-input" placeholder="Owner email" type="email" value={vendorForm.email} onChange={e => updateVendorField('email', e.target.value)} required />
            <input className="form-input" placeholder="Password" value={vendorForm.password} onChange={e => updateVendorField('password', e.target.value)} required />
            <input className="form-input" placeholder="Vendor name" value={vendorForm.name} onChange={e => updateVendorField('name', e.target.value)} required />
            <input className="form-input" placeholder="Address" value={vendorForm.address} onChange={e => updateVendorField('address', e.target.value)} required />
            <button className="btn btn-primary btn-full" type="submit">Create Vendor</button>
          </form>

          <div className="ops-table glass-panel">
            <div className="ops-table-header vendors-table">
              <span>Vendor</span>
              <span>Owner</span>
              <span>Phone</span>
              <span>Address</span>
            </div>
            {vendors.map(vendor => (
              <div className="ops-table-row vendors-table" key={vendor.id}>
                <span>{vendor.name}</span>
                <span>{vendor.owner.username}</span>
                <span>{vendor.owner.phone || 'Not set'}</span>
                <span>{vendor.address}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ops-section mt-6" id="admin-drivers">
        <div className="section-heading">
          <h3>Drivers</h3>
          <span className="text-secondary">{stats?.available_drivers ?? 0} available right now</span>
        </div>
        <div className="admin-grid mt-4">
          <form className="ops-form glass-panel" onSubmit={createDriver}>
            <h3><Plus size={18} /> Register Driver</h3>
            <input className="form-input" placeholder="Username" value={driverForm.username} onChange={e => updateDriverField('username', e.target.value)} required />
            <input className="form-input" placeholder="Email" type="email" value={driverForm.email} onChange={e => updateDriverField('email', e.target.value)} required />
            <input className="form-input" placeholder="Password" value={driverForm.password} onChange={e => updateDriverField('password', e.target.value)} required />
            <input className="form-input" placeholder="Phone" value={driverForm.phone} onChange={e => updateDriverField('phone', e.target.value)} />
            <input className="form-input" placeholder="Address" value={driverForm.address} onChange={e => updateDriverField('address', e.target.value)} />
            <button className="btn btn-primary btn-full" type="submit">Create Driver</button>
          </form>

          <div className="ops-table glass-panel">
            <div className="ops-table-header drivers-table">
              <span>Driver</span>
              <span>Email</span>
              <span>Phone</span>
              <span>Status</span>
              <span>Location</span>
            </div>
            {drivers.map(driver => (
              <div className="ops-table-row drivers-table" key={driver.id}>
                <span>{driver.username}</span>
                <span>{driver.email}</span>
                <span>{driver.phone || 'Not set'}</span>
                <span className={driver.is_available ? 'text-success' : 'text-secondary'}>{driver.is_available ? 'Available' : 'On delivery'}</span>
                <span>{Number(driver.latitude).toFixed(3)}, {Number(driver.longitude).toFixed(3)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
