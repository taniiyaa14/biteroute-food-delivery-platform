import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrderContext';
import { MapPin, Phone, CreditCard, Shield, Loader, CheckCircle, Smartphone } from 'lucide-react';
import './CheckoutPage.css';

const CheckoutPage = () => {
  const { user } = useAuth();
  const { cartItems, getCartTotal, clearCart } = useCart();
  const { placeOrder } = useOrders();
  const navigate = useNavigate();

  // Redirect if not logged in or cart is empty
  useEffect(() => {
    if (!user) {
      navigate('/auth');
    } else if (cartItems.length === 0) {
      navigate('/menu');
    }
  }, [user, cartItems, navigate]);

  // Delivery details form state
  const [address, setAddress] = useState(user?.address || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [paymentMethod, setPaymentMethod] = useState('CARD');
  
  // Checkout values from sessionStorage
  const [checkoutValues, setCheckoutValues] = useState({
    code: '',
    amount: 0,
    total: 0
  });

  useEffect(() => {
    const savedCheckout = sessionStorage.getItem('biteroute_checkout_discount');
    if (savedCheckout) {
      setCheckoutValues(JSON.parse(savedCheckout));
    } else {
      // Fallback calculations if reloaded
      const subtotal = getCartTotal();
      const delivery = subtotal > 0 ? 2.00 : 0.00;
      const tax = subtotal * 0.08;
      setCheckoutValues({
        code: '',
        amount: 0,
        total: subtotal + delivery + tax
      });
    }
  }, [getCartTotal]);

  // Mock Payment Modal state
  const [showModal, setShowModal] = useState(false);
  const [paymentStep, setPaymentStep] = useState(0); // 0: loading, 1: verifying, 2: success

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (!address || !phone) {
      alert('Please fill in your delivery details.');
      return;
    }

    // Trigger payment animation modal
    setShowModal(true);
    setPaymentStep(0);

    // Timeline simulations
    setTimeout(() => {
      setPaymentStep(1); // Verifying
    }, 1500);

    setTimeout(() => {
      setPaymentStep(2); // Success!
    }, 3200);

    setTimeout(async () => {
      try {
        await placeOrder(
          cartItems,
          checkoutValues.total,
          paymentMethod,
          address,
          phone
        );

        clearCart();
        sessionStorage.removeItem('biteroute_checkout_discount');
        setShowModal(false);
        navigate('/track-order');
      } catch (err) {
        setShowModal(false);
        alert(err.message || 'Unable to place this order. Please try again.');
      }
    }, 4800);
  };

  return (
    <div className="checkout-page-container container animate-fade-in">
      <h2 className="page-title mb-6">Checkout & Payment</h2>

      <form onSubmit={handlePlaceOrder} className="checkout-layout-grid">
        {/* Left: Shipping/Billing Details */}
        <div className="checkout-details-section">
          <div className="checkout-card glass-panel mb-4">
            <h3>1. Delivery Information</h3>
            <div className="delivery-inputs mt-4">
              <div className="form-group">
                <label className="form-label">Delivery Address</label>
                <div className="input-with-icon">
                  <MapPin className="input-icon" size={18} />
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Where should we drop the food?"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Mobile Contact Number</label>
                <div className="input-with-icon">
                  <Phone className="input-icon" size={18} />
                  <input 
                    type="tel" 
                    className="form-input" 
                    placeholder="Enter phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="checkout-card glass-panel">
            <h3>2. Secure Payment Gateway</h3>
            <p className="text-muted mt-1">Select a simulated banking provider to handle this transaction</p>

            <div className="payment-options mt-4">
              <label className={`payment-option-card ${paymentMethod === 'CARD' ? 'active' : ''}`}>
                <input 
                  type="radio" 
                  name="payment" 
                  value="CARD" 
                  checked={paymentMethod === 'CARD'} 
                  onChange={() => setPaymentMethod('CARD')}
                />
                <CreditCard className="pay-icon" />
                <div className="pay-details">
                  <span className="pay-name">Credit / Debit Card</span>
                  <span className="pay-desc">Simulated Visa / Mastercard</span>
                </div>
              </label>

              <label className={`payment-option-card ${paymentMethod === 'UPI' ? 'active' : ''}`}>
                <input 
                  type="radio" 
                  name="payment" 
                  value="UPI" 
                  checked={paymentMethod === 'UPI'} 
                  onChange={() => setPaymentMethod('UPI')}
                />
                <Smartphone className="pay-icon" />
                <div className="pay-details">
                  <span className="pay-name">Instant UPI Code</span>
                  <span className="pay-desc">Simulate GPay / PhonePe</span>
                </div>
              </label>

              <label className={`payment-option-card ${paymentMethod === 'COD' ? 'active' : ''}`}>
                <input 
                  type="radio" 
                  name="payment" 
                  value="COD" 
                  checked={paymentMethod === 'COD'} 
                  onChange={() => setPaymentMethod('COD')}
                />
                <Shield className="pay-icon" />
                <div className="pay-details">
                  <span className="pay-name">Cash on Delivery (COD)</span>
                  <span className="pay-desc">Pay upon courier route arrival</span>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Small Order Summary Panel */}
        <div className="checkout-summary-section">
          <div className="checkout-summary-card glass-panel">
            <h3>Your Order</h3>
            
            <div className="checkout-items-list mt-4">
              {cartItems.map(item => (
                <div key={item.id} className="checkout-item-sub">
                  <span>{item.name} <strong className="text-secondary">x{item.quantity}</strong></span>
                  <span>${(Number(item.price) * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="checkout-bill-lines mt-4">
              <div className="checkout-bill-line">
                <span>Subtotal</span>
                <span>${getCartTotal().toFixed(2)}</span>
              </div>
              {checkoutValues.amount > 0 && (
                <div className="checkout-bill-line discount">
                  <span className="text-success">Promo Code Savings</span>
                  <span className="text-success">-${checkoutValues.amount.toFixed(2)}</span>
                </div>
              )}
              <div className="checkout-bill-line">
                <span>Delivery Pathway</span>
                <span>$2.00</span>
              </div>
              <div className="checkout-bill-line total-line mt-4">
                <span>Total Amount</span>
                <span className="final-price">${checkoutValues.total.toFixed(2)}</span>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full mt-6">
              Place Simulated Order
            </button>
          </div>
        </div>
      </form>

      {/* Mock Payment Gateway Modal Overlay */}
      {showModal && (
        <div className="payment-modal-overlay">
          <div className="payment-modal-card glass-panel text-center animate-pop">
            
            {paymentStep === 0 && (
              <div className="modal-step animate-fade-in">
                <Loader size={48} className="spinner text-primary" />
                <h3>Connecting Gateway...</h3>
                <p className="text-secondary mt-1">Initiating secure sandbox transaction channel.</p>
              </div>
            )}

            {paymentStep === 1 && (
              <div className="modal-step animate-fade-in">
                <Loader size={48} className="spinner text-secondary" />
                <h3>Verifying Credentials...</h3>
                <p className="text-secondary mt-1">Reviewing sandbox tokens & validating routing details.</p>
              </div>
            )}

            {paymentStep === 2 && (
              <div className="modal-step animate-fade-in">
                <CheckCircle size={48} className="success-icon text-success animate-pop" />
                <h3 className="text-success">Payment Successful!</h3>
                <p className="text-secondary mt-1">Routing order to restaurant dispatcher. Launching tracker...</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckoutPage;
