import { useCallback, useEffect, useState } from 'react';
import { Clock, PackageCheck, Plus, Store, Utensils } from 'lucide-react';
import { useOrders } from '../context/OrderContext';
import { deliveryApi } from '../services/api';
import './OperationsDashboard.css';

const initialDish = {
  name: '',
  description: '',
  price: '',
  category: 'Burgers',
  image: '',
  rating: '4.7',
  prep_minutes: 20,
  is_available: true,
};

const VendorDashboard = () => {
  const { orders, vendorAccept } = useOrders();
  const [menuItems, setMenuItems] = useState([]);
  const [dishForm, setDishForm] = useState(initialDish);
  const [message, setMessage] = useState('');

  const vendorOrders = orders;
  const pending = vendorOrders.filter(order => order.status === 'pending_vendor');
  const active = vendorOrders.filter(order => !['delivered', 'cancelled'].includes(order.status));

  const loadMenu = useCallback(async () => {
    const data = await deliveryApi.vendorMenu();
    setMenuItems(data);
  }, []);

  useEffect(() => {
    loadMenu().catch(console.error);
  }, [loadMenu]);

  const updateDishField = (key, value) => setDishForm(prev => ({ ...prev, [key]: value }));

  const createDish = async (event) => {
    event.preventDefault();
    await deliveryApi.createVendorMenuItem({
      ...dishForm,
      price: Number(dishForm.price),
      prep_minutes: Number(dishForm.prep_minutes),
      rating: Number(dishForm.rating),
    });
    setDishForm(initialDish);
    setMessage('Dish added to your menu.');
    loadMenu().catch(console.error);
  };

  return (
    <div className="ops-page container animate-fade-in">
      <div className="ops-header">
        <div>
          <span className="promo-badge"><Store size={14} /> Vendor Console</span>
          <h2 className="page-title mt-2">Restaurant Orders</h2>
          <p className="text-secondary mt-1">Accept only your restaurant orders and manage your menu.</p>
        </div>
      </div>

      <div className="ops-stat-grid mt-6">
        <button className="ops-stat glass-panel" onClick={() => document.getElementById('vendor-orders')?.scrollIntoView({ behavior: 'smooth' })}>
          <Clock /><span>Pending</span><strong>{pending.length}</strong>
        </button>
        <button className="ops-stat glass-panel" onClick={() => document.getElementById('vendor-orders')?.scrollIntoView({ behavior: 'smooth' })}>
          <PackageCheck /><span>Active</span><strong>{active.length}</strong>
        </button>
        <button className="ops-stat glass-panel" onClick={() => document.getElementById('vendor-menu')?.scrollIntoView({ behavior: 'smooth' })}>
          <Utensils /><span>Menu Items</span><strong>{menuItems.length}</strong>
        </button>
      </div>

      {message && <div className="ops-message glass-panel mt-4">{message}</div>}

      <section className="ops-section mt-6" id="vendor-orders">
        <div className="section-heading">
          <h3>Order Queue</h3>
          <span className="text-secondary">{vendorOrders.length} orders</span>
        </div>
        <div className="ops-list mt-4">
          {vendorOrders.map(order => (
            <div className="ops-order glass-panel" key={order.id}>
              <div>
                <div className="ops-order-title">
                  <strong>{order.public_id}</strong>
                  <span className={`status-pill ${order.status}`}>{order.status.replaceAll('_', ' ')}</span>
                </div>
                <p className="text-secondary mt-1">{order.customer.username} - {order.delivery_address}</p>
                <div className="ops-items mt-2">
                  {order.items.map(item => <span key={item.id}>{item.quantity}x {item.name}</span>)}
                </div>
              </div>
              <div className="ops-actions">
                <strong>${Number(order.total).toFixed(2)}</strong>
                {order.status === 'pending_vendor' && (
                  <button className="btn btn-primary btn-small" onClick={() => vendorAccept(order.id)}>
                    Accept Order
                  </button>
                )}
              </div>
            </div>
          ))}
          {vendorOrders.length === 0 && <div className="ops-empty glass-panel">No orders for this vendor yet.</div>}
        </div>
      </section>

      <section className="ops-section mt-6" id="vendor-menu">
        <div className="section-heading">
          <h3>Menu Management</h3>
          <span className="text-secondary">Add new dishes when your restaurant introduces them.</span>
        </div>
        <div className="admin-grid mt-4">
          <form className="ops-form glass-panel" onSubmit={createDish}>
            <h3><Plus size={18} /> Add Dish</h3>
            <input className="form-input" placeholder="Dish name" value={dishForm.name} onChange={e => updateDishField('name', e.target.value)} required />
            <input className="form-input" placeholder="Description" value={dishForm.description} onChange={e => updateDishField('description', e.target.value)} required />
            <div className="form-row">
              <input className="form-input" placeholder="Price" type="number" min="0" step="0.01" value={dishForm.price} onChange={e => updateDishField('price', e.target.value)} required />
              <input className="form-input" placeholder="Prep minutes" type="number" min="1" value={dishForm.prep_minutes} onChange={e => updateDishField('prep_minutes', e.target.value)} required />
            </div>
            <div className="form-row">
              <input className="form-input" placeholder="Category" value={dishForm.category} onChange={e => updateDishField('category', e.target.value)} required />
              <input className="form-input" placeholder="Rating" type="number" min="1" max="5" step="0.1" value={dishForm.rating} onChange={e => updateDishField('rating', e.target.value)} required />
            </div>
            <input className="form-input" placeholder="Image URL" value={dishForm.image} onChange={e => updateDishField('image', e.target.value)} />
            <button className="btn btn-primary btn-full" type="submit">Add Dish</button>
          </form>

          <div className="ops-table glass-panel">
            <div className="ops-table-header menu-table">
              <span>Dish</span>
              <span>Category</span>
              <span>Price</span>
              <span>Prep</span>
            </div>
            {menuItems.map(item => (
              <div className="ops-table-row menu-table" key={item.id}>
                <span>{item.name}</span>
                <span>{item.category}</span>
                <span>${Number(item.price).toFixed(2)}</span>
                <span>{item.prep_minutes} min</span>
              </div>
            ))}
            {menuItems.length === 0 && <div className="ops-empty">No dishes yet.</div>}
          </div>
        </div>
      </section>
    </div>
  );
};

export default VendorDashboard;
