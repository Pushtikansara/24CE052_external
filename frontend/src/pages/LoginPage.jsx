import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Stethoscope, LogIn, UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { isAuthenticated, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/my-appointments'} replace />;
  }

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        const response = await apiClient.post('/auth/login', { email, password });
        const data = response.data;
        const jwtToken = data.token;
        const userData = data.user || {
          name: data.name || email.split('@')[0],
          email,
          role: data.role || 'patient',
        };

        if (!jwtToken) {
          throw new Error('Authentication token missing in server response.');
        }

        login(userData, jwtToken);
        navigate(userData.role === 'doctor' ? '/doctor' : '/my-appointments', { replace: true });
      } else {
        const response = await apiClient.post('/auth/register', { name, email, password });
        const data = response.data;

        if (data.token) {
          const userData = data.user || { name, email, role: data.role || 'patient' };
          login(userData, data.token);
          navigate('/my-appointments', { replace: true });
        } else {
          setSuccessMsg('Registration successful. Please sign in with your credentials.');
          setMode('login');
          setPassword('');
        }
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Authentication failed. Please check your credentials.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-heading">
        <div className="auth-brand">
          <div className="auth-logo" aria-hidden="true">
            <Stethoscope size={26} />
          </div>
          <div>
            <h1 id="auth-heading" className="page-title">
              {mode === 'login' ? 'Sign in to MediSlot' : 'Create Patient Account'}
            </h1>
            <p className="auth-subtitle">
              Clinic appointment booking &amp; consultation management
            </p>
          </div>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tab ${mode === 'login' ? 'is-active' : ''}`}
            onClick={() => switchMode('login')}
          >
            <LogIn size={15} aria-hidden="true" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`auth-tab ${mode === 'register' ? 'is-active' : ''}`}
            onClick={() => switchMode('register')}
          >
            <UserPlus size={15} aria-hidden="true" />
            <span>Register</span>
          </button>
        </div>

        {error && (
          <div className="alert alert-error" role="alert" aria-live="polite">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="alert alert-success" role="status" aria-live="polite">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="clinical-form">
          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="auth-name">
                Full Name <span aria-hidden="true" className="required-mark">*</span>
              </label>
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Patel"
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-email">
              Email Address <span aria-hidden="true" className="required-mark">*</span>
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">
              Password <span aria-hidden="true" className="required-mark">*</span>
            </label>
            <input
              id="auth-password"
              name="password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password (min. 6 characters)"
            />
          </div>

          <button type="submit" className="btn-primary btn-full" disabled={isSubmitting}>
            {isSubmitting
              ? mode === 'login'
                ? 'Signing in...'
                : 'Creating account...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </form>
      </section>
    </main>
  );
}
