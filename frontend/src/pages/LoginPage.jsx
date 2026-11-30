import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FiLock, FiMail, FiUserCheck } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const PORTALS = [
  { id: 'customer', label: 'Customer', email: 'customer@dineease.com' },
  { id: 'admin', label: 'Restaurant Admin', email: 'admin@dineease.com' },
  { id: 'kitchen', label: 'Kitchen Staff', email: 'kitchen@dineease.com' },
];

const LoginPage = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [portal, setPortal] = useState('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from?.pathname;

  const fillDemoCredentials = (selectedPortal) => {
    const match = PORTALS.find((p) => p.id === selectedPortal);
    setPortal(selectedPortal);
    setEmail(match.email);
    setPassword('password123');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const userData = await login({ email, password, portal });
      showToast(`Welcome back, ${userData.name}!`);

      if (from) {
        navigate(from, { replace: true });
      } else if (userData.role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (userData.role === 'kitchen') {
        navigate('/kitchen', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (error) {
      showToast(
        error.response?.data?.message || 'Invalid credentials',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section auth-section">
      <div className="auth-card">
        <div className="auth-header">
          <span className="section-eyebrow">Welcome Back</span>
          <h1>Sign In to DineEase</h1>
          <p className="muted-text">
            Choose your portal to access Customer Ordering, Admin Management, or
            Kitchen Display.
          </p>
        </div>

        <div className="portal-tabs">
          {PORTALS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`portal-tab ${portal === p.id ? 'active' : ''}`}
              onClick={() => setPortal(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <div className="input-with-icon">
              <FiMail />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="input-with-icon">
              <FiLock />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={submitting}
          >
            {submitting ? 'Signing In...' : `Sign In as ${portal.toUpperCase()}`}
          </button>
        </form>

        <div className="demo-box">
          <span>
            <FiUserCheck /> Quick Demo Accounts (password: <code>password123</code>)
          </span>
          <div className="demo-btns">
            {PORTALS.map((p) => (
              <button
                key={p.id}
                type="button"
                className="btn btn-outline btn-xs"
                onClick={() => fillDemoCredentials(p.id)}
              >
                Use {p.label}
              </button>
            ))}
          </div>
        </div>

        <p className="auth-footer-link">
          New to DineEase? <Link to="/register">Create a customer account</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
