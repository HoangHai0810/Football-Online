import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import LoginSuccess from './pages/LoginSuccess';
import Dashboard from './pages/Dashboard';
import Squad from './pages/Squad';
import Market from './pages/Market';
import Packs from './pages/Packs';
import Quests from './pages/Quests';
import Tournaments from './pages/Tournaments';
import TournamentHub from './pages/TournamentHub';
import Trophies from './pages/Trophies';
import Upgrade from './pages/Upgrade';
import PrivateRoute from './components/PrivateRoute';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import AiAssistant from './components/AiAssistant';
import TopUpModal from './components/TopUpModal';
import { Plus, Home, Users, ArrowLeftRight, Package, LayoutGrid } from 'lucide-react';
import './styles/globals.css';

const BrandMark = () => (
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#C6F432" />
    <circle cx="16" cy="16" r="5" fill="none" stroke="#0B1A00" strokeWidth="2" />
    <path d="M16 1v30" stroke="#0B1A00" strokeWidth="2" />
  </svg>
);

const NavLink = ({ to, label }) => {
  const location = useLocation();
  const isActive = location.pathname === to || (to === '/dashboard' && location.pathname === '/')
    || (to === '/tournaments' && location.pathname.startsWith('/tournaments'));
  return (
    <Link to={to} className={`nav-link${isActive ? ' active' : ''}`}>
      {label}
    </Link>
  );
};

const TabLink = ({ to, label, icon: Icon }) => {
  const location = useLocation();
  const isActive = location.pathname === to || (to === '/dashboard' && location.pathname === '/');
  return (
    <Link to={to} className={isActive ? 'on' : ''} aria-label={label}>
      <Icon size={22} />
      {label}
    </Link>
  );
};

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showTopUp, setShowTopUp] = useState(false);
  const location = useLocation();

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const coins = user?.coins;
  const initials = (user?.username || user?.email || 'FO').slice(0, 2).toUpperCase();

  const navItems = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/squad', label: 'Squad' },
    { to: '/market', label: 'Market' },
    { to: '/packs', label: 'Packs' },
    { to: '/quests', label: 'Quests' },
    { to: '/tournaments', label: 'Tournaments' },
    { to: '/trophies', label: 'Trophies' },
    { to: '/upgrade', label: 'Upgrade' },
  ];

  return (
    <>
      <nav className="navbar">
        <Link to="/dashboard" className="navbar-brand">
          <BrandMark />
          Football Online
        </Link>

        <div className="navbar-links">
          <NavLink to="/dashboard" label="Dashboard" />
          {isAuthenticated && (
            <>
              <NavLink to="/squad" label="Squad" />
              <NavLink to="/market" label="Market" />
              <NavLink to="/packs" label="Packs" />
              <NavLink to="/quests" label="Quests" />
              <NavLink to="/tournaments" label="Tournaments" />
              <NavLink to="/trophies" label="Trophies" />
              <NavLink to="/upgrade" label="Upgrade" />
            </>
          )}
        </div>

        <div className="navbar-right">
          {isAuthenticated ? (
            <>
              <button
                type="button"
                className="coins-badge"
                onClick={() => setShowTopUp(true)}
                aria-label="Top up coins"
              >
                <i className="coin-ic" />
                <span>{coins != null ? coins.toLocaleString() : '—'}</span>
                <span className="coins-plus"><Plus size={16} /></span>
              </button>
              <div className="navbar-avatar" aria-hidden="true">{initials}</div>
              <button onClick={logout} className="btn btn-ghost btn-sm navbar-logout">Logout</button>
            </>
          ) : (
            <Link to="/login" className="btn btn-lime btn-sm">Login</Link>
          )}
          <button
            className="mobile-menu-btn"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            <div className={`hamburger ${mobileOpen ? 'open' : ''}`}>
              <span /><span /><span />
            </div>
          </button>
        </div>
      </nav>

      {isAuthenticated && (
        <nav className="tabbar" aria-label="Main">
          <TabLink to="/dashboard" label="Home" icon={Home} />
          <TabLink to="/squad" label="Squad" icon={Users} />
          <TabLink to="/market" label="Market" icon={ArrowLeftRight} />
          <TabLink to="/packs" label="Packs" icon={Package} />
          <button type="button" onClick={() => setMobileOpen(true)} aria-label="More">
            <LayoutGrid size={22} />
            More
          </button>
        </nav>
      )}

      <TopUpModal isOpen={showTopUp} onClose={() => setShowTopUp(false)} />

      {mobileOpen && <div className="mobile-overlay" onClick={() => setMobileOpen(false)} />}
      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        <div style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {(isAuthenticated ? navItems : [navItems[0]]).map(item => (
            <Link
              key={item.to}
              to={item.to}
              className={`mobile-nav-link ${location.pathname === item.to ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          {isAuthenticated && (
            <button className="btn btn-ghost btn-sm" style={{ marginTop: 16, width: '100%' }}
              onClick={() => { logout(); setMobileOpen(false); }}>Logout</button>
          )}
        </div>
      </div>
    </>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <div style={{ minHeight: '100vh' }}>
          <Navbar />
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                background: '#0D1C15',
                color: '#EAF3EC',
                border: '1px solid rgba(234,243,236,0.24)',
                fontFamily: "'Barlow', sans-serif",
                fontSize: '14px',
                borderRadius: '10px',
              },
              success: {
                iconTheme: { primary: '#C6F432', secondary: '#0B1A00' },
                style: { border: '1px solid rgba(198,244,50,0.5)' }
              },
              error: {
                iconTheme: { primary: '#FF6B5A', secondary: '#2B0500' },
                style: { border: '1px solid rgba(255,107,90,0.5)' }
              }
            }}
          />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/login-success" element={<LoginSuccess />} />
            <Route path="/squad" element={<PrivateRoute><Squad /></PrivateRoute>} />
            <Route path="/market" element={<PrivateRoute><Market /></PrivateRoute>} />
            <Route path="/packs" element={<PrivateRoute><Packs /></PrivateRoute>} />
            <Route path="/quests" element={<PrivateRoute><Quests /></PrivateRoute>} />
            <Route path="/tournaments" element={<PrivateRoute><TournamentHub /></PrivateRoute>} />
            <Route path="/tournaments/:id" element={<PrivateRoute><Tournaments /></PrivateRoute>} />
            <Route path="/trophies" element={<PrivateRoute><Trophies /></PrivateRoute>} />
            <Route path="/upgrade" element={<PrivateRoute><Upgrade /></PrivateRoute>} />
            <Route path="*" element={<Dashboard />} />
          </Routes>
          <AiAssistant />
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
