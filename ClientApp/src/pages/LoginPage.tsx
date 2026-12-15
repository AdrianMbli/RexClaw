import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../App';
import { Mail, Lock, AlertCircle, CheckCircle, Loader2, MessageSquare } from 'lucide-react';

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || '/';

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // In production, call your API to verify credentials
      // For now, simulate successful login
      await new Promise(resolve => setTimeout(resolve, 1000));

      const mockUser = {
        userId: '1',
        username: formData.email.split('@')[0],
        email: formData.email,
        token: 'mock-jwt-token-' + Date.now()
      };

      login(mockUser);
      navigate(from, { replace: true });
    } catch (err) {
      setError('Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDiscordLogin = () => {
    const clientId = (import.meta as any).env?.VITE_DISCORD_CLIENT_ID || '1582102093509169266';
    const redirectUri = (import.meta as any).env?.VITE_DISCORD_REDIRECT_URI || 'https://rexclaw.onrender.com/auth/discord/callback';
    const state = `platform=web&redirect=${encodeURIComponent(from)}`;
    const discordUrl = `https://discord.com/oauth2/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=identify%20email&state=${state}`;
    window.location.href = discordUrl;
  };

  const handleDesktopLogin = () => {
    const clientId = (import.meta as any).env?.VITE_DISCORD_CLIENT_ID || '1582102093509169266';
    const redirectUri = (import.meta as any).env?.VITE_DISCORD_REDIRECT_URI || 'https://rexclaw.onrender.com/auth/discord/callback';
    const state = `platform=desktop&redirect=${encodeURIComponent(from)}`;
    const discordUrl = `https://discord.com/oauth2/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=identify%20email&state=${state}`;
    window.location.href = discordUrl;
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">
              <CheckCircle className="w-7 h-7 text-white" />
            </div>
            <h1 className="auth-title">Welcome Back</h1>
            <p className="auth-subtitle">Sign in to your AI Desktop account</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-accent/10 border border-accent/30 text-accent rounded-lg mb-4" role="alert">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email" className="label">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted pointer-events-none" aria-hidden="true" />
                <input
                  type="email"
                  id="email"
                  className="input pl-10"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  autoComplete="email"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password" className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted pointer-events-none" aria-hidden="true" />
                <input
                  type="password"
                  id="password"
                  className="input pl-10"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  autoComplete="current-password"
                  disabled={loading}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full mt-2" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="divider">
            <span className="divider-text">Or continue with</span>
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              className="social-btn"
              onClick={handleDiscordLogin}
              disabled={loading}
            >
              <MessageSquare className="w-5 h-5" style={{ color: '#5865F2' }} />
              Continue with Discord
            </button>
          </div>

          <div className="divider">
            <span className="divider-text">Desktop App</span>
          </div>

          <button
            type="button"
            className="social-btn"
            onClick={handleDesktopLogin}
            disabled={loading}
          >
            <CheckCircle className="w-5 h-5" style={{ color: '#5865F2' }} />
            Link Desktop App (Discord OAuth)
          </button>

          <p className="auth-footer">
            Don't have an account? <Link to="/signup">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;