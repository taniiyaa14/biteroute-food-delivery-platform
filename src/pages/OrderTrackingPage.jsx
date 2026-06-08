import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, ChefHat, Circle, Clock, PartyPopper, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';
import './OrderTrackingPage.css';

const STATUS_STEPS = [
  { key: 'pending_vendor', label: 'Placed', icon: CheckCircle, description: 'Your order has reached the vendor.' },
  { key: 'vendor_accepted', label: 'Accepted', icon: ChefHat, description: 'The vendor accepted and started preparing it.' },
  { key: 'searching_driver', label: 'Finding Driver', icon: Clock, description: 'Nearby drivers are being matched.' },
  { key: 'driver_assigned', label: 'Driver Assigned', icon: Truck, description: 'Your driver is on the route.' },
  { key: 'picked_up', label: 'Picked Up', icon: Truck, description: 'Your order is travelling to you.' },
  { key: 'delivered', label: 'Delivered', icon: PartyPopper, description: 'Enjoy your meal!' },
];

const routePositions = [
  { cx: 50, cy: 100 },
  { cx: 150, cy: 80 },
  { cx: 250, cy: 120 },
  { cx: 350, cy: 75 },
  { cx: 450, cy: 125 },
  { cx: 550, cy: 100 },
];

const OrderTrackingPage = () => {
  const { orders, getActiveOrder } = useOrders();
  const { user } = useAuth();
  const navigate = useNavigate();
  const activeOrder = getActiveOrder();
  const latestOrder = activeOrder || orders[0];
  const latestEta = latestOrder?.eta_minutes || 0;
  const [eta, setEta] = useState(latestEta);

  useEffect(() => {
    setEta(latestEta);
  }, [latestEta]);

  useEffect(() => {
    if (eta <= 0) return;
    const timer = setInterval(() => setEta(prev => (prev > 0 ? prev - 1 : 0)), 60000);
    return () => clearInterval(timer);
  }, [eta]);

  useEffect(() => {
    if (!user) navigate('/auth');
  }, [user, navigate]);

  if (!latestOrder) {
    return (
      <div className="tracking-empty container animate-fade-in">
        <div className="empty-tracking-card glass-panel text-center">
          <div className="empty-icon-ring">
            <Truck size={36} />
          </div>
          <h2>No Active Orders</h2>
          <p className="text-secondary mt-2 mb-6">
            Place an order from the menu to see live vendor and driver updates here.
          </p>
          <Link to="/menu" className="btn btn-primary">Browse Menu</Link>
        </div>
      </div>
    );
  }

  const activeStepIndex = Math.max(0, STATUS_STEPS.findIndex(step => step.key === latestOrder.status));
  const markerX = routePositions[Math.min(activeStepIndex, routePositions.length - 1)].cx;

  return (
    <div className="tracking-page container animate-fade-in">
      <div className="tracking-header">
        <div>
          <button onClick={() => navigate('/menu')} className="back-link">
            <ArrowLeft size={18} /> Back to Menu
          </button>
          <h2 className="page-title mt-2">Track Your Order</h2>
        </div>
        <div className="order-id-badge glass-panel">
          <span className="text-muted">Order ID</span>
          <span className="order-id-value">{latestOrder.public_id}</span>
        </div>
      </div>

      <div className="tracking-grid mt-6">
        <div className="tracker-visual-section glass-panel">
          <div className="route-svg-container">
            <svg viewBox="0 0 600 200" className="route-svg" preserveAspectRatio="xMidYMid meet">
              <defs>
                <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ff5c38" />
                  <stop offset="100%" stopColor="#ff8342" />
                </linearGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <path d="M 50,100 C 150,40 250,160 350,80 C 400,50 450,120 550,100" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" strokeLinecap="round" />
              <path
                d="M 50,100 C 150,40 250,160 350,80 C 400,50 450,120 550,100"
                fill="none"
                stroke="url(#routeGrad)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray="1000"
                strokeDashoffset={1000 - ((activeStepIndex + 1) / STATUS_STEPS.length) * 1000}
                className="route-progress-path"
                filter="url(#glow)"
              />
              <path d="M 50,100 C 150,40 250,160 350,80 C 400,50 450,120 550,100" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="2" strokeDasharray="8,6" />
              {STATUS_STEPS.map((step, idx) => {
                const pos = routePositions[idx];
                const isReached = idx <= activeStepIndex;
                const isCurrent = idx === activeStepIndex;
                return (
                  <g key={step.key}>
                    {isCurrent && <circle cx={pos.cx} cy={pos.cy} r="18" fill="none" stroke="#ff5c38" strokeWidth="2" opacity="0.4" className="pulse-ring" />}
                    <circle cx={pos.cx} cy={pos.cy} r="12" fill={isReached ? '#ff5c38' : 'rgba(255,255,255,0.08)'} stroke={isReached ? '#ff8342' : 'rgba(255,255,255,0.15)'} strokeWidth="3" filter={isReached ? 'url(#glow)' : ''} />
                    {isReached && <text x={pos.cx} y={pos.cy + 4} textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">v</text>}
                  </g>
                );
              })}
              {latestOrder.status !== 'delivered' && (
                <g className="scooter-group" style={{ transform: `translateX(${markerX}px)` }}>
                  <circle cx={0} cy={50} r="16" fill="var(--bg-surface)" stroke="#ff5c38" strokeWidth="2" filter="url(#glow)" />
                  <text x={0} y={55} textAnchor="middle" fontSize="16">●</text>
                </g>
              )}
            </svg>
          </div>

          <div className="step-labels-row">
            {STATUS_STEPS.map((step, idx) => (
              <div key={step.key} className={`step-label ${idx <= activeStepIndex ? 'reached' : ''} ${idx === activeStepIndex ? 'current' : ''}`}>
                <span className="step-label-text">{step.label}</span>
              </div>
            ))}
          </div>

          {latestOrder.status !== 'delivered' && (
            <div className="eta-bar mt-6">
              <Clock size={18} className="text-primary" />
              <span>
                {latestOrder.status === 'pending_vendor' && 'Waiting for vendor acceptance'}
                {latestOrder.status === 'vendor_accepted' && 'Vendor accepted. Matching a driver now'}
                {latestOrder.status === 'searching_driver' && 'Looking for nearby drivers'}
                {['driver_assigned', 'picked_up'].includes(latestOrder.status) && (
                  <>Driver is <strong className="text-primary">{Number(latestOrder.distance_km).toFixed(1)} km</strong> away - ETA <strong className="text-primary">{eta > 0 ? `${eta} min` : 'Any moment now'}</strong></>
                )}
              </span>
            </div>
          )}

          {latestOrder.status === 'delivered' && (
            <div className="delivered-banner mt-6 animate-slide-up">
              <PartyPopper size={24} className="text-success" />
              <div>
                <h4 className="text-success">Order Delivered Successfully!</h4>
                <p className="text-secondary">Thank you for choosing BiteRoute.</p>
              </div>
            </div>
          )}
        </div>

        <div className="tracking-details-section">
          <div className="status-stepper glass-panel mb-4">
            <h3>Order Status</h3>
            <div className="stepper-list mt-4">
              {STATUS_STEPS.map((step, idx) => {
                const isReached = idx <= activeStepIndex;
                const isCurrent = idx === activeStepIndex;
                return (
                  <div key={step.key} className={`stepper-item ${isReached ? 'reached' : ''} ${isCurrent ? 'current' : ''}`}>
                    <div className="stepper-icon-col">
                      <div className={`stepper-icon-circle ${isReached ? 'active' : ''}`}>
                        {isReached ? <CheckCircle size={18} /> : <Circle size={18} />}
                      </div>
                      {idx < STATUS_STEPS.length - 1 && <div className={`stepper-line ${isReached ? 'active' : ''}`}></div>}
                    </div>
                    <div className="stepper-content">
                      <span className="stepper-title">{step.label}</span>
                      <span className="stepper-desc">{step.description}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="order-details-card glass-panel">
            <h3>Order Details</h3>
            <div className="order-items-list mt-4">
              {latestOrder.items.map((item) => (
                <div key={item.id} className="order-item-line">
                  <span>{item.name} <strong className="text-muted">x{item.quantity}</strong></span>
                  <span>${(Number(item.price) * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="order-total-line mt-4">
              <span>Total Paid</span>
              <span className="total-value">${Number(latestOrder.total).toFixed(2)}</span>
            </div>
            {latestOrder.driver && (
              <div className="driver-card mt-4">
                <Truck size={18} className="text-primary" />
                <div>
                  <strong>{latestOrder.driver.username}</strong>
                  <span className="text-secondary">{latestOrder.driver.phone || 'Driver assigned'}</span>
                </div>
              </div>
            )}
            <div className="order-meta-info mt-4">
              <div className="meta-row">
                <span className="text-muted">Payment</span>
                <span>{latestOrder.payment_method}</span>
              </div>
              <div className="meta-row">
                <span className="text-muted">Vendor</span>
                <span>{latestOrder.vendor.name}</span>
              </div>
              <div className="meta-row">
                <span className="text-muted">Address</span>
                <span>{latestOrder.delivery_address}</span>
              </div>
              <div className="meta-row">
                <span className="text-muted">Phone</span>
                <span>{latestOrder.delivery_phone}</span>
              </div>
            </div>
            <Link to="/menu" className="btn btn-secondary btn-full mt-6">Order More</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTrackingPage;
