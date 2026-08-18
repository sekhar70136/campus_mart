import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Providers Import
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { SocketProvider } from './context/SocketContext.jsx';

// Layouts Import
import MainLayout from './layouts/MainLayout.jsx';
import AuthLayout from './layouts/AuthLayout.jsx';

// Components Import
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Pages Import
import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';
import ProfilePage from './pages/profile/ProfilePage.jsx';
import EditProfilePage from './pages/profile/EditProfilePage.jsx';
import BrowseProductsPage from './pages/marketplace/BrowseProductsPage.jsx';
import CreateListingPage from './pages/marketplace/CreateListingPage.jsx';
import EditListingPage from './pages/marketplace/EditListingPage.jsx';
import ProductDetailsPage from './pages/marketplace/ProductDetailsPage.jsx';
import WishlistPage from './pages/wishlist/WishlistPage.jsx';
import ChatPage from './pages/chat/ChatPage.jsx';
import UnauthorizedPage from './pages/UnauthorizedPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// Placeholders for future phases integration compatibility
const _BrowseProductsPlaceholder = () => (
  <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-slate-200 rounded-lg max-w-lg mx-auto my-8">
    <h3 className="text-lg font-bold text-slate-800">Browse Products Page</h3>
    <p className="text-sm text-slate-500 mt-1">This workspace page is designated for next phase implementation.</p>
  </div>
);

const _CreateListingPlaceholder = () => (
  <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-slate-200 rounded-lg max-w-lg mx-auto my-8">
    <h3 className="text-lg font-bold text-slate-800">Create Listing Page</h3>
    <p className="text-sm text-slate-500 mt-1">This workspace page is designated for next phase implementation.</p>
  </div>
);

const _ProductDetailsPlaceholder = () => (
  <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-slate-200 rounded-lg max-w-lg mx-auto my-8">
    <h3 className="text-lg font-bold text-slate-800">Product Details Page</h3>
    <p className="text-sm text-slate-500 mt-1">This workspace page is designated for next phase implementation.</p>
  </div>
);

const _EditListingPlaceholder = () => (
  <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-slate-200 rounded-lg max-w-lg mx-auto my-8">
    <h3 className="text-lg font-bold text-slate-800">Edit Listing Page</h3>
    <p className="text-sm text-slate-500 mt-1">This workspace page is designated for next phase implementation.</p>
  </div>
);

const _ChatsPlaceholder = () => (
  <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-slate-200 rounded-lg max-w-lg mx-auto my-8">
    <h3 className="text-lg font-bold text-slate-800">Chat Workspace</h3>
    <p className="text-sm text-slate-500 mt-1">This workspace page is designated for next phase implementation.</p>
  </div>
);

const _WishlistPlaceholder = () => (
  <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-slate-200 rounded-lg max-w-lg mx-auto my-8">
    <h3 className="text-lg font-bold text-slate-800">My Wishlist Page</h3>
    <p className="text-sm text-slate-500 mt-1">This workspace page is designated for next phase implementation.</p>
  </div>
);

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <SocketProvider>
          <BrowserRouter>
          <Routes>
            {/* Guest/Auth routes (Unauthenticated Layout) */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Application core routes (Main Layout) */}
            <Route element={<MainLayout />}>
              {/* Default redirect to Browse */}
              <Route path="/" element={<Navigate to="/products" replace />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />

              {/* Protected Routes Block */}
              <Route element={<ProtectedRoute />}>
                <Route path="/products" element={<BrowseProductsPage />} />
                <Route path="/products/new" element={<CreateListingPage />} />
                <Route path="/products/:id" element={<ProductDetailsPage />} />
                <Route path="/products/:id/edit" element={<EditListingPage />} />
                <Route path="/chats" element={<ChatPage />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                
                {/* User Settings Split Pages */}
                <Route path="/profile/me" element={<ProfilePage />} />
                <Route path="/profile/edit" element={<EditProfilePage />} />
              </Route>

              {/* Fallback 404 handler inside Main Layout structure */}
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
          </BrowserRouter>
        </SocketProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
