import { useSocket } from '../hooks/useSocket.js';
import React, { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import Avatar from '../components/Avatar.jsx';
import Button from '../components/Button.jsx';
import {
  MessageSquare,
  Heart,
  Bell,
  LogOut,
  User,
  PlusCircle,
  Menu,
  X,
  ChevronDown
} from 'lucide-react';
import notificationService from '../services/notificationService.js';

const MainLayout = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const { socket } = useSocket();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  // Fetch unread notification counts if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const fetchUnreadCount = async () => {
        try {
          const response = await notificationService.getUnreadCount();
          if (response.success) {
            setUnreadNotifications(response.unreadCount);
          }
        } catch {
          console.error('[Navbar] Unread count fetch failed');
        }
      };

      fetchUnreadCount();

      // Heartbeat count check every 30 seconds
      const interval = setInterval(fetchUnreadCount, 30000);
      socket?.on('notification', fetchUnreadCount);
      window.addEventListener('notifications:read', fetchUnreadCount);
      return () => {
        clearInterval(interval);
        socket?.off('notification', fetchUnreadCount);
        window.removeEventListener('notifications:read', fetchUnreadCount);
      };
    }
  }, [isAuthenticated, location, socket]);

  const handleLogout = async () => {
    try {
      await logout();
      addToast('Logged out successfully', 'success');
      navigate('/login');
    } catch {
      addToast('Failed to logout', 'error');
    }
  };

  const isAuthPage = location.pathname.startsWith('/profile') ||
                      location.pathname.startsWith('/wishlist') ||
                      location.pathname.startsWith('/chats');

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* HEADER / NAVBAR */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-2">
                <span className="text-2xl font-extrabold tracking-tight text-brand-500 hover:text-brand-600 transition">
                  Campus<span className="text-accent-blue">Mart</span>
                </span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-6">
              <Link
                to="/products"
                className="text-sm font-bold text-slate-700 hover:text-brand-500 transition"
              >
                Browse
              </Link>

              {isAuthenticated ? (
                <>
                  {/* Messages link */}
                  <Link
                    to="/chats"
                    className="relative p-1 text-slate-600 hover:text-brand-500 transition"
                    title="Messages"
                  >
                    <MessageSquare className="w-6 h-6" />
                  </Link>

                  {/* Wishlist Link */}
                  <Link
                    to="/wishlist"
                    className="p-1 text-slate-600 hover:text-brand-500 transition"
                    title="Saved items"
                  >
                    <Heart className="w-6 h-6" />
                  </Link>

                  {/* Notification badge trigger */}
                  <Link
                    to="/profile/me?tab=notifications"
                    className="relative p-1 text-slate-600 hover:text-brand-500 transition"
                    title="Notifications"
                  >
                    <Bell className="w-6 h-6" />
                    {unreadNotifications > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center bg-red-500 text-[10px] font-bold text-white rounded-full">
                        {unreadNotifications}
                      </span>
                    )}
                  </Link>

                  {/* Sell Button */}
                  <Link to="/products/new">
                    <Button variant="secondary" size="sm" className="font-bold border-2 flex items-center space-x-1.5 hover:bg-slate-50">
                      <PlusCircle className="w-4 h-4" />
                      <span>Sell</span>
                    </Button>
                  </Link>

                  {/* User profile dropdown trigger */}
                  <div className="relative">
                    <button
                      onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                      className="flex items-center space-x-1.5 focus:outline-none"
                    >
                      <Avatar src={user.profilePicture} name={user.fullName} size="sm" />
                      <ChevronDown className="w-4 h-4 text-slate-500" />
                    </button>

                    {profileDropdownOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-10"
                          onClick={() => setProfileDropdownOpen(false)}
                        />
                        <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-md shadow-lg z-20 py-1 overflow-hidden">
                          <Link
                            to="/profile/me"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center space-x-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                          >
                            <User className="w-4 h-4" />
                            <span>My Profile</span>
                          </Link>
                          <Link
                            to="/wishlist"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center space-x-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                          >
                            <Heart className="w-4 h-4" />
                            <span>Wishlist</span>
                          </Link>
                          <button
                            onClick={() => {
                              setProfileDropdownOpen(false);
                              handleLogout();
                            }}
                            className="w-full text-left flex items-center space-x-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Logout</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link
                    to="/login"
                    className="text-sm font-bold text-slate-700 hover:text-brand-500 transition"
                  >
                    Login
                  </Link>
                  <Link to="/register">
                    <Button variant="primary" size="sm">
                      Register
                    </Button>
                  </Link>
                </div>
              )}
            </nav>

            {/* Mobile Menu Toggle Button */}
            <div className="md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-slate-600 hover:text-brand-500 focus:outline-none p-1"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-3 shadow-md">
            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-bold text-slate-700 hover:text-brand-500"
            >
              Browse Products
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  to="/chats"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-bold text-slate-700 hover:text-brand-500"
                >
                  Chats
                </Link>
                <Link
                  to="/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-bold text-slate-700 hover:text-brand-500"
                >
                  Wishlist
                </Link>
                <Link
                  to="/profile/me"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-bold text-slate-700 hover:text-brand-500"
                >
                  Profile
                </Link>
                <Link
                  to="/products/new"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block"
                >
                  <Button variant="secondary" size="sm" className="w-full flex justify-center items-center space-x-1.5">
                    <PlusCircle className="w-4 h-4" />
                    <span>Sell Item</span>
                  </Button>
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full py-2 text-left text-sm font-bold text-red-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex flex-col space-y-2 pt-2 border-t border-slate-100">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2 text-sm font-bold text-slate-700"
                >
                  Login
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* CONTENT WORKSPACE */}
      {isAuthenticated && isAuthPage ? (
        // Split layout for authenticated setting directories (Sidebar + Outlet)
        <div className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-6">
          <aside className="w-full md:w-64 flex-shrink-0 bg-white border border-slate-200 rounded-lg p-4 h-fit space-y-1">
            <h4 className="px-3 py-2 text-xs font-extrabold text-slate-400 uppercase tracking-wider">
              Dashboard
            </h4>
            <Link
              to="/profile/me"
              className={`flex items-center space-x-2.5 px-3 py-2 text-sm font-bold rounded-md ${
                location.pathname.startsWith('/profile')
                  ? 'bg-brand-50 text-brand-600'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <User className="w-4.5 h-4.5" />
              <span>Profile Settings</span>
            </Link>
            <Link
              to="/wishlist"
              className={`flex items-center space-x-2.5 px-3 py-2 text-sm font-bold rounded-md ${
                location.pathname.startsWith('/wishlist')
                  ? 'bg-brand-50 text-brand-600'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Heart className="w-4.5 h-4.5" />
              <span>My Wishlist</span>
            </Link>
            <Link
              to="/chats"
              className={`flex items-center space-x-2.5 px-3 py-2 text-sm font-bold rounded-md ${
                location.pathname.startsWith('/chats')
                  ? 'bg-brand-50 text-brand-600'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <MessageSquare className="w-4.5 h-4.5" />
              <span>Messages</span>
            </Link>
          </aside>
          <main className="min-w-0 flex-grow">
            <Outlet />
          </main>
        </div>
      ) : (
        // Plain full-width workspace
        <main className="min-w-0 flex-grow">
          <Outlet />
        </main>
      )}

      {/* FOOTER */}
      <footer className="bg-brand-600 border-t border-brand-700 py-10 mt-auto text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
          <div>
            <h4 className="font-extrabold text-white text-base tracking-wide">
              CAMPUS<span className="text-accent-yellow">MART</span>
            </h4>
            <p className="text-xs mt-1">
              On-Campus Second-hand Student Marketplace.
            </p>
          </div>
          <p className="text-xs text-slate-400">
            &copy; {new Date().getFullYear()} Campus Mart.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
