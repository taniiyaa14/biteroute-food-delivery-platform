import { Link } from 'react-router-dom';
import { ArrowRight, Flame, ShieldCheck, Clock, MapPin } from 'lucide-react';
import './LandingPage.css';

const LandingPage = () => {
  return (
    <div className="landing-page animate-fade-in">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-text animate-slide-up">
            <div className="badge-promo">
              <Flame size={16} className="text-primary" />
              <span>Fastest delivery in your neighborhood</span>
            </div>
            <h1>
              Super-Fast Delivery of Your <span className="text-gradient">Favorite Food</span>
            </h1>
            <p className="hero-subtitle">
              Craving something delicious? Get piping hot, restaurant-quality dishes delivered straight to your doorstep along the smartest paths.
            </p>
            <div className="hero-actions">
              <Link to="/menu" className="btn btn-primary">
                Order Now <ArrowRight size={18} />
              </Link>
              <Link to="/menu" className="btn btn-secondary">
                View Menu
              </Link>
            </div>
            
            <div className="hero-stats">
              <div className="stat-item">
                <h3>50+</h3>
                <p>Restaurants</p>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <h3>15m</h3>
                <p>Avg Delivery</p>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <h3>4.9★</h3>
                <p>User Rating</p>
              </div>
            </div>
          </div>
          
          <div className="hero-image-container">
            <div className="hero-blob"></div>
            {/* Custom SVG Food/Delivery illustration */}
            <svg viewBox="0 0 500 500" className="hero-svg-graphic float-anim">
              <defs>
                <linearGradient id="orangeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ff5c38" />
                  <stop offset="100%" stopColor="#ff8342" />
                </linearGradient>
                <linearGradient id="purpleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
                <filter id="glowFilter" x="-10%" y="-10%" width="120%" height="120%">
                  <feGaussianBlur stdDeviation="8" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>
              {/* Ground shadow */}
              <ellipse cx="250" cy="420" rx="140" ry="20" fill="rgba(0,0,0,0.4)" filter="url(#glowFilter)" />
              
              {/* Delivery Path Lines */}
              <path d="M 100,250 Q 250,150 400,250" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" strokeDasharray="10, 10" />
              <path d="M 120,300 Q 250,220 380,300" fill="none" stroke="url(#orangeGrad)" strokeWidth="3" opacity="0.6" strokeDasharray="5, 5" />
              
              {/* Plate / Main circle */}
              <circle cx="250" cy="250" r="130" fill="rgba(255, 255, 255, 0.03)" stroke="rgba(255,255,255,0.1)" strokeWidth="2" filter="url(#glowFilter)" />
              <circle cx="250" cy="250" r="100" fill="url(#orangeGrad)" opacity="0.15" />
              
              {/* Delicious Burger SVG Elements */}
              <g transform="translate(150, 150) scale(1.3)">
                {/* Top Bun */}
                <path d="M 15,40 Q 15,20 40,15 Q 65,20 65,40 Z" fill="url(#orangeGrad)" />
                {/* Sesame Seeds */}
                <circle cx="30" cy="25" r="1.5" fill="#fff" opacity="0.8" />
                <circle cx="40" cy="20" r="1.5" fill="#fff" opacity="0.8" />
                <circle cx="50" cy="26" r="1.5" fill="#fff" opacity="0.8" />
                
                {/* Tomato slice */}
                <rect x="12" y="40" width="56" height="5" rx="2.5" fill="#ef4444" />
                
                {/* Cheese slice */}
                <path d="M 10,45 L 70,45 L 60,52 L 40,45 L 20,54 Z" fill="#f59e0b" />
                
                {/* Burger Patty */}
                <rect x="14" y="49" width="52" height="10" rx="5" fill="#6d4c41" />
                
                {/* Lettuce */}
                <path d="M 10,48 Q 20,53 30,48 Q 40,53 50,48 Q 60,53 70,48" fill="none" stroke="#10b981" strokeWidth="4" strokeLinecap="round" />
                
                {/* Bottom Bun */}
                <path d="M 15,59 L 65,59 Q 65,70 40,70 Q 15,70 15,59" fill="url(#orangeGrad)" opacity="0.85" />
              </g>

              {/* Decorative floating food items */}
              {/* Pizza slice floating */}
              <g transform="translate(330, 100) scale(0.7)" className="float-pizza">
                <polygon points="50,10 10,90 90,90" fill="#f59e0b" />
                <path d="M 10,90 Q 50,98 90,90" fill="none" stroke="#d97706" strokeWidth="8" strokeLinecap="round" />
                <circle cx="50" cy="60" r="8" fill="#ef4444" />
                <circle cx="35" cy="75" r="6" fill="#ef4444" />
                <circle cx="65" cy="78" r="6" fill="#ef4444" />
                <circle cx="45" cy="35" r="5" fill="#10b981" />
                <circle cx="58" cy="48" r="4" fill="#10b981" />
              </g>

              {/* Coffee Cup floating */}
              <g transform="translate(60, 300) scale(0.65)" className="float-cup">
                <rect x="20" y="30" width="60" height="70" rx="10" fill="url(#purpleGrad)" />
                <path d="M 80,45 Q 95,45 95,60 Q 95,75 80,75" fill="none" stroke="url(#purpleGrad)" strokeWidth="8" strokeLinecap="round" />
                <rect x="15" y="20" width="70" height="10" rx="5" fill="#fff" />
                <path d="M 40,15 L 43,5 M 50,15 L 53,3 M 60,15 L 63,5" stroke="rgba(255,255,255,0.4)" strokeWidth="3" strokeLinecap="round" />
              </g>

              {/* Decorative route points */}
              <circle cx="100" cy="250" r="6" fill="#6366f1" filter="url(#glowFilter)" />
              <circle cx="400" cy="250" r="6" fill="#ff5c38" filter="url(#glowFilter)" />
            </svg>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="text-center mb-6">
            <h2 className="section-title">How We Redefine Delivery</h2>
            <p className="section-subtitle">Experience premium service with cutting-edge convenience</p>
          </div>
          
          <div className="features-grid">
            <div className="feature-card glass-panel">
              <div className="feature-icon-wrapper red">
                <Clock className="feature-icon" />
              </div>
              <h3>Ultra-Fast Scheduling</h3>
              <p>State-of-the-art dispatching route algorithms verify that your hot food arrives in under 20 minutes.</p>
            </div>
            
            <div className="feature-card glass-panel">
              <div className="feature-icon-wrapper indigo">
                <MapPin className="feature-icon" />
              </div>
              <h3>Live Tracker Pathway</h3>
              <p>Follow your delivery partner on a simulated real-time map dashboard with detailed micro-updates.</p>
            </div>
            
            <div className="feature-card glass-panel">
              <div className="feature-icon-wrapper green">
                <ShieldCheck className="feature-icon" />
              </div>
              <h3>Zero-Contact Safe Payment</h3>
              <p>Complete mock transactions securely via integrated card modules, UPI codes, or cash options.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Taste Banner */}
      <section className="banner-section container">
        <div className="banner-wrapper glass-panel">
          <div className="banner-content">
            <h2>Ready to Taste the Difference?</h2>
            <p>Sign up now to save your delivery location details and track your orders live!</p>
            <Link to="/auth" className="btn btn-primary">
              Create Free Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
