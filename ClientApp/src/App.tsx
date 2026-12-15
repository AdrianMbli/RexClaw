import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { Routes, Route, Navigate, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu, ChevronLeft, LogOut,
  Home, Search, FolderKanban,
  FileText, Clock, Plug, Zap,
  Settings,
  Loader2, Check, AlertCircle, Info,
  Copy
} from 'lucide-react';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import ChatPage from './pages/ChatPage';
import SettingsPage from './pages/SettingsPage';
import SearchPage from './pages/SearchPage';
import ProjectsPage from './pages/ProjectsPage';
import ArtifactsPage from './pages/ArtifactsPage';
import ScheduledPage from './pages/ScheduledPage';
import PluginsPage from './pages/PluginsPage';
import SkillsPage from './pages/SkillsPage';
import { ToastProvider } from './components/ToastContainer';
import './styles/index.css';

// Auth Context
interface User {
  userId: string;
  username: string;
  email: string;
  token: string;
  settings?: any;
}

interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  loading: boolean;
  updateUserSettings: (settings: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for token in cookie or localStorage
    const token = getCookie('auth_token') || localStorage.getItem('auth_token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser({
          userId: payload.sub,
          username: payload.username,
          email: payload.email,
          token
        });
      } catch {
        // Invalid token
        clearAuth();
      }
    }
    setLoading(false);
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem('auth_token', userData.token);
    // Cookie is set by server
  };

  const logout = () => {
    clearAuth();
  };

  const clearAuth = () => {
    setUser(null);
    localStorage.removeItem('auth_token');
    document.cookie = 'auth_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  };

  const updateUserSettings = async (settings: any) => {
    if (!user) return;
    try {
      const response = await fetch('/api/user/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(settings)
      });
      if (!response.ok) {
        throw new Error('Failed to update settings');
      }
    } catch (error) {
      console.error('Failed to update user settings:', error);
      // Still save locally even if backend fails
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, updateUserSettings }}>
      {children}
    </AuthContext.Provider>
  );
};

function getCookie(name: string): string | null {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
  return null;
}

// Protected Route
const ProtectedRoute: React.FC = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

// Public Route (for login/signup)
const PublicRoute: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

// Main Layout with Sidebar
const MainLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { path: '/', icon: Home, label: 'Chat', badge: null },
    { path: '/search', icon: Search, label: 'Search', badge: null },
    { path: '/projects', icon: FolderKanban, label: 'Projects', badge: null },
    { path: '/artifacts', icon: FileText, label: 'Artifacts', badge: null },
    { path: '/scheduled', icon: Clock, label: 'Scheduled', badge: null },
    { path: '/plugins', icon: Plug, label: 'Plugins', badge: null },
    { path: '/skills', icon: Zap, label: 'Skills', badge: null },
    { path: '/settings', icon: Settings, label: 'Settings', badge: null },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={`app-layout ${sidebarCollapsed ? 'collapsed' : ''}`}>
      {/* Sidebar */}
      <aside className="app-sidebar" role="navigation" aria-label="Main navigation">
        <div className="sidebar-header">
          {!sidebarCollapsed && (
            <h2 className="sidebar-title">Navigation</h2>
          )}
        </div>

        <nav className="sidebar-nav" aria-label="Main">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path ||
              (item.path !== '/' && location.pathname.startsWith(item.path));

            return (
              <a
                key={item.path}
                href={item.path}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path);
                }}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                {!sidebarCollapsed && <span>{item.label}</span>}
                {item.badge && !sidebarCollapsed && (
                  <span className="ml-auto px-2 py-0.5 text-xs bg-accent text-white rounded-full">
                    {item.badge}
                  </span>
                )}
              </a>
            );
          })}
        </nav>

        {!sidebarCollapsed && user && (
          <div className="sidebar-footer">
            <div className="user-info">
              <div className="user-avatar">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="user-details">
                <div className="user-name">{user.username}</div>
                <div className="user-email">{user.email}</div>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Header */}
      <header className="app-header">
        <div className="header-left">
          <button
            className="btn btn-ghost btn-icon"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!sidebarCollapsed}
          >
            {sidebarCollapsed ? <ChevronLeft className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {!sidebarCollapsed && (
            <a href="/" className="logo" aria-label="AI Desktop Home">
              <div className="logo-icon">
                <Zap className="w-5 h-5" />
              </div>
              <span className="logo-text">AI Desktop</span>
            </a>
          )}
        </div>

        <div className="header-right">
          <div className="header-search">
            <Search className="w-4 h-4" aria-hidden="true" />
            <input
              type="search"
              className="input"
              placeholder="Search..."
              aria-label="Search"
            />
          </div>

          <button className="btn btn-ghost btn-icon" aria-label="Notifications">
            <AlertCircle className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <button className="btn btn-ghost btn-icon" aria-label="Help">
              <Info className="w-5 h-5" />
            </button>
            <button className="btn btn-secondary" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
              {!sidebarCollapsed && <span>Logout</span>}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="app-main" role="main">
        <div className="main-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

// Callback page for desktop auth
const DesktopCallbackPage: React.FC = () => {
  const [code, setCode] = useState<string | null>(null);
  const [userData, setUserData] = useState<{ userId: string; username: string; email: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const authCode = params.get('code');
    const authToken = params.get('token');
    const userId = params.get('userId');
    const username = params.get('username');
    const email = params.get('email');

    if (authCode && authToken && userId && username && email) {
      setCode(authCode);
      setUserData({ userId, username, email });

      // Save to localStorage for desktop app to pick up
      localStorage.setItem('desktop_auth_code', authCode);
      localStorage.setItem('auth_token', authToken);

      // Try to open desktop app via custom protocol
      window.location.href = `ai-desktop://auth?code=${encodeURIComponent(authCode)}&token=${encodeURIComponent(authToken)}&userId=${encodeURIComponent(userId)}&username=${encodeURIComponent(username)}&email=${encodeURIComponent(email)}`;
    }
  }, [location.search]);

  const copyCode = async () => {
    if (code) {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!code || !userData) {
    return (
      <div className="auth-page">
        <div className="auth-container">
          <div className="auth-card">
            <div className="auth-header">
              <div className="auth-logo">
                <Loader2 className="w-7 h-7 animate-spin text-white" />
              </div>
              <h1 className="auth-title">Completing Authentication</h1>
              <p className="auth-subtitle">Please wait while we redirect you...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">
              <Check className="w-7 h-7 text-white" />
            </div>
            <h1 className="auth-title">Authentication Successful</h1>
            <p className="auth-subtitle">Welcome back, {userData.username}!</p>
          </div>

          <div className="mt-6 p-4 bg-bg-tertiary border border-border-primary rounded-lg">
            <p className="text-sm text-text-secondary mb-3">Desktop App Code:</p>
            <div className="flex gap-2">
              <code className="flex-1 text-sm font-mono bg-bg-primary border border-border-primary rounded px-3 py-2 break-all" id="auth-code">
                {code}
              </code>
              <button
                className="btn btn-secondary"
                onClick={copyCode}
                aria-label={copied ? 'Copied' : 'Copy code'}
              >
                {copied ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-text-muted mt-2">
              Paste this code in the desktop app if it doesn't open automatically.
            </p>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              className="btn btn-primary flex-1"
              onClick={() => navigate('/')}
            >
              <Home className="w-4 h-4" />
              Continue to Web App
            </button>
            <button
              className="btn btn-secondary"
              onClick={copyCode}
            >
              <Copy className="w-4 h-4" />
              {copied ? 'Copied!' : 'Copy Code'}
            </button>
          </div>

          <p className="auth-footer mt-6">
            The desktop app should open automatically. If not, copy the code above and paste it in the desktop app.
          </p>
        </div>
      </div>
    </div>
  );
};

// Toast provider wrapper - using ToastProvider from ToastContainer

// Main App
const App: React.FC = () => {
  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          {/* Public routes */}
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/auth/desktop-callback" element={<DesktopCallbackPage />} />
          </Route>

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/" element={<ChatPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/artifacts" element={<ArtifactsPage />} />
              <Route path="/scheduled" element={<ScheduledPage />} />
              <Route path="/plugins" element={<PluginsPage />} />
              <Route path="/skills" element={<SkillsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          {/* Redirect root to login if not authenticated */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
};

export default App;