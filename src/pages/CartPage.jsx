import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Trash2, Plus, Minus, ArrowRight, Ticket, Check, ShoppingCart } from 'lucide-react';
import './CartPage.css';

const CartPage = () => {
  const { cartItems, updateQuantity, removeFromCart, getCartTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0); // decimal e.g. 0.2
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    
    if (couponCode.toUpperCase() === 'BITESTART') {
      setAppliedDiscount(0.20);
      setCouponSuccess('Promo code BITESTART applied: 20% OFF Subtotal!');
    } else if (couponCode.trim() === '') {
      setCouponError('Please enter a coupon code.');
    } else {
      setCouponError('Invalid promo code.');
    }
  };

  // Calculations
  const subtotal = getCartTotal();
  const discountAmount = subtotal * appliedDiscount;
  const deliveryFee = subtotal > 0 ? 2.00 : 0.00;
  const taxRate = 0.08; // 8% tax
  const taxAmount = (subtotal - discountAmount) * taxRate;
  const total = subtotal - discountAmount + deliveryFee + taxAmount;

  const handleCheckoutRedirect = () => {
    if (!user) {
      // Redirect to login with alert query or state
      navigate('/auth');
    } else {
      // Save discount details to sessionStorage to load in checkout
      sessionStorage.setItem('biteroute_checkout_discount', JSON.stringify({
        code: appliedDiscount > 0 ? 'BITESTART' : '',
        amount: discountAmount,
        total: total
      }));
      navigate('/checkout');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="cart-page-empty container flex align-center justify-between animate-fade-in">
        <div className="empty-cart-card glass-panel text-center">
          <div className="empty-icon-wrapper">
            <ShoppingCart size={40} className="empty-icon" />
          </div>
          <h2>Your Cart is Empty 🛒</h2>
          <p className="text-secondary mt-1 mb-6">
            Looks like you haven't added any delicious items to your route yet. Let's fix that!
          </p>
          <Link to="/menu" className="btn btn-primary">
            Browse Our Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page-container container animate-fade-in">
      <h2 className="page-title mb-6">Your Cart Selection</h2>

      <div className="cart-layout-grid">
        {/* Left Side: Items List */}
        <div className="cart-items-section">
          {cartItems.map(item => (
            <div key={item.id} className="cart-item-row glass-panel mb-4">
              <div className="item-image-wrapper">
                <img src={item.image} alt={item.name} className="item-image" />
              </div>
              
              <div className="item-info">
                <h3>{item.name}</h3>
                <p className="text-muted">{item.category}</p>
                <span className="item-price-each">${Number(item.price).toFixed(2)} each</span>
              </div>

              {/* Quantity selectors */}
              <div className="item-quantity-controls">
                <button 
                  onClick={() => updateQuantity(item.id, -1)}
                  className="qty-btn"
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="qty-display">{item.quantity}</span>
                <button 
                  onClick={() => updateQuantity(item.id, 1)}
                  className="qty-btn"
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>

              <div className="item-total-price">
                <span>${(Number(item.price) * item.quantity).toFixed(2)}</span>
              </div>

              <button 
                onClick={() => removeFromCart(item.id)}
                className="item-delete-btn"
                aria-label="Remove item"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>

        {/* Right Side: Order Summary */}
        <div className="cart-summary-section">
          <div className="summary-card glass-panel">
            <h3>Order Summary</h3>
            
            {/* Promo Code Form */}
            <form onSubmit={handleApplyCoupon} className="coupon-form mt-4">
              <div className="coupon-input-group">
                <Ticket className="coupon-icon" size={16} />
                <input 
                  type="text" 
                  className="form-input coupon-input" 
                  placeholder="Promo Code (BITESTART)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                />
                <button type="submit" className="btn btn-secondary btn-small coupon-btn">
                  Apply
                </button>
              </div>
              {couponError && <p className="coupon-msg error mt-1">{couponError}</p>}
              {couponSuccess && <p className="coupon-msg success mt-1"><Check size={12} /> {couponSuccess}</p>}
            </form>

            {/* Calculations lines */}
            <div className="summary-lines mt-6">
              <div className="summary-line">
                <span className="text-secondary">Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              
              {appliedDiscount > 0 && (
                <div className="summary-line discount">
                  <span className="text-success">Discount (20%)</span>
                  <span className="text-success">-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              
              <div className="summary-line">
                <span className="text-secondary">Delivery Fee</span>
                <span>${deliveryFee.toFixed(2)}</span>
              </div>
              
              <div className="summary-line">
                <span className="text-secondary">Est. Taxes (8%)</span>
                <span>${taxAmount.toFixed(2)}</span>
              </div>
              
              <div className="summary-line total-line mt-4">
                <span>Total</span>
                <span className="final-price">${total.toFixed(2)}</span>
              </div>
            </div>

            <button 
              onClick={handleCheckoutRedirect}
              className="btn btn-primary btn-full mt-6 checkout-redirect-btn"
            >
              {user ? 'Proceed to Checkout' : 'Login to Order'} <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
