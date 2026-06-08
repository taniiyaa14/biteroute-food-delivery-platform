import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, User, MapPin, Phone, AlertCircle } from 'lucide-react';
import './AuthPage.css';

const AuthPage = () => {
  const { login, signup, user, roleHome } = useAuth();
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  
  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');

  // If user is already logged in, redirect to menu
  useEffect(() => {
    if (user) {
      navigate(roleHome(user.role));
    }
  }, [user, navigate, roleHome]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      let authedUser;
      if (isLogin) {
        if (!email || !password) {
          setError('Please fill in all fields.');
          return;
        }
        authedUser = await login(email, password);
      } else {
        if (!email || !password || !username || !address || !phone) {
          setError('All fields are required.');
          return;
        }
        authedUser = await signup(username, email, password, address, phone);
      }
      navigate(roleHome(authedUser.role));
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <div className="auth-page-container container flex align-center justify-between animate-fade-in">
      <div className="auth-card-wrapper">
        <div className="auth-header text-center">
          <h2>Welcome to <span className="text-primary font-logo">BiteRoute</span></h2>
          <p className="text-secondary mt-1">
            {isLogin 
              ? 'Log in to track your paths and taste the speed' 
              : 'Create an account to start ordering delicious food'}
          </p>
        </div>

        {/* Tab Selection */}
        <div className="auth-tabs">
          <button 
            type="button" 
            className={`auth-tab ${isLogin ? 'active' : ''}`}
            onClick={() => { setIsLogin(true); setError(''); }}
          >
            Log In
          </button>
          <button 
            type="button" 
            className={`auth-tab ${!isLogin ? 'active' : ''}`}
            onClick={() => { setIsLogin(false); setError(''); }}
          >
            Sign Up
          </button>
        </div>

        {/* Error Alert Box */}
        {error && (
          <div className="auth-error-alert animate-pop">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form mt-4">
          {!isLogin && (
            <div className="form-group animate-slide-up">
              <label className="form-label" htmlFor="username">Full Name</label>
              <div className="input-with-icon">
                <User className="input-icon" size={18} />
                <input 
                  type="text" 
                  id="username" 
                  className="form-input" 
                  placeholder="John Doe"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <div className="input-with-icon">
              <Mail className="input-icon" size={18} />
              <input 
                type="email" 
                id="email" 
                className="form-input" 
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <div className="input-with-icon">
              <Lock className="input-icon" size={18} />
              <input 
                type="password" 
                id="password" 
                className="form-input" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {!isLogin && (
            <>
              <div className="form-group animate-slide-up">
                <label className="form-label" htmlFor="phone">Phone Number</label>
                <div className="input-with-icon">
                  <Phone className="input-icon" size={18} />
                  <input 
                    type="tel" 
                    id="phone" 
                    className="form-input" 
                    placeholder="+1 (555) 123-4567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group animate-slide-up">
                <label className="form-label" htmlFor="address">Delivery Address</label>
                <div className="input-with-icon">
                  <MapPin className="input-icon" size={18} />
                  <input 
                    type="text" 
                    id="address" 
                    className="form-input" 
                    placeholder="123 Foodie Lane, Flavor Town"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          <button type="submit" className="btn btn-primary btn-full mt-6">
            {isLogin ? 'Log In' : 'Create Account'}
          </button>
        </form>
        
      </div>
    </div>
  );
};

export default AuthPage;
