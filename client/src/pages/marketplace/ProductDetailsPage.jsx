import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import productService from '../../services/productService.js';
import wishlistService from '../../services/wishlistService.js';
import chatService from '../../services/chatService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import Loader from '../../components/Loader.jsx';
import Badge from '../../components/Badge.jsx';
import Button from '../../components/Button.jsx';
import Avatar from '../../components/Avatar.jsx';
import ProductCard from '../../components/ProductCard.jsx';
import {
  Heart,
  Phone,
  MessageSquare,
  Eye,
  Calendar,
  MapPin,
  Edit2,
  Trash2,
  CheckCircle,
  Star
} from 'lucide-react';

const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);

  const serverUrl = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';

  const fetchProductDetails = async () => {
    try {
      const response = await productService.getProductById(id);
      if (response.success) {
        setProduct(response.product);
        setRelated(response.relatedProducts || []);
      }
    } catch {
      addToast(err.response?.data?.message || 'Product not found.', 'error');
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  const checkWishlistStatus = async () => {
    try {
      const response = await wishlistService.getWishlist();
      if (response.success) {
        const wishlisted = response.wishlist.some((item) => item.product?._id === id);
        setIsWishlisted(wishlisted);
      }
    } catch (err) {
      console.error('[Details] Wishlist check failed:', err.message);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchProductDetails();
    checkWishlistStatus();
    setActiveImageIndex(0);
  }, [id]);

  const handleWishlistToggle = async () => {
    if (actionLoading) return;
    setActionLoading(true);
    try {
      if (isWishlisted) {
        await wishlistService.removeFromWishlist(id);
        setIsWishlisted(false);
        addToast('Removed from wishlist', 'info');
      } else {
        await wishlistService.addToWishlist(id);
        setIsWishlisted(true);
        addToast('Saved to wishlist', 'success');
      }
    } catch {
      addToast('Failed to toggle wishlist bookmark.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleChatInitiation = async () => {
    if (actionLoading) return;
    setActionLoading(true);
    try {
      // Connect/Fetch conversation room endpoint
      const sellerId = product.seller?._id;
      const response = await chatService.sendMessage({
        receiverId: sellerId,
        productId: product._id,
        message: `Hi ${product.seller.fullName}, I am interested in your item: "${product.title}". Is it still available?`
      });
      if (response.success) {
        addToast('Conversation started! Redirecting to chat...', 'success');
        navigate(`/chats?productId=${product._id}&userId=${sellerId}`);
      }
    } catch {
      addToast('Failed to open chat conversation.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteListing = async () => {
    if (!window.confirm('Are you sure you want to delete this listing permanently?')) return;
    setActionLoading(true);
    try {
      const response = await productService.deleteProduct(id);
      if (response.success) {
        addToast('Product listing deleted successfully', 'success');
        navigate('/products');
      }
    } catch {
      addToast('Failed to delete product listing.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkAsSold = async () => {
    if (!window.confirm('Mark this item as Sold? This cannot be undone.')) return;
    setActionLoading(true);
    try {
      const response = await productService.markProductAsSold(id);
      if (response.success) {
        setProduct((prev) => ({ ...prev, status: 'Sold' }));
        addToast('Item marked as Sold successfully', 'success');
      }
    } catch {
      addToast('Failed to update status.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <Loader text="Loading product details..." />;
  if (!product) return null;

  const isOwner = user && product.seller?._id === user._id;

  const formatPrice = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 text-left">
      {/* Back button */}
      <div>
        <Link to="/products" className="text-sm font-bold text-slate-500 hover:text-brand-500 transition">
          &larr; Back to Listings
        </Link>
      </div>

      {/* Main product wrapper grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Side: Images & Description */}
        <div className="lg:col-span-2 space-y-6">
          {/* Image Display panel */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden relative shadow-sm">
            <div className="aspect-[4/3] bg-slate-100 relative flex items-center justify-center">
              <img
                src={
                  product.images && product.images.length > 0
                    ? product.images[activeImageIndex].startsWith('http')
                      ? product.images[activeImageIndex]
                      : `${serverUrl}${product.images[activeImageIndex]}`
                    : 'https://via.placeholder.com/600x400?text=No+Image'
                }
                alt={product.title}
                className="w-full h-full object-contain max-h-[500px]"
              />

              {product.status === 'Sold' && (
                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[1px] flex items-center justify-center z-10">
                  <span className="px-6 py-2 border border-white text-white font-extrabold text-lg tracking-wider uppercase bg-slate-800 rounded">
                    Sold
                  </span>
                </div>
              )}
            </div>

            {/* Thumbnails list */}
            {product.images.length > 1 && (
              <div className="flex p-4 border-t border-slate-100 overflow-x-auto space-x-3 bg-slate-50">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImageIndex(i)}
                    className={`relative w-20 aspect-[4/3] rounded overflow-hidden border-2 flex-shrink-0 transition duration-150 ${
                      activeImageIndex === i ? 'border-brand-500 scale-95 shadow-md' : 'border-slate-300'
                    }`}
                  >
                    <img
                      src={img.startsWith('http') ? img : `${serverUrl}${img}`}
                      alt={`${product.title} thumbnail ${i}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description Section */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-2">
              Product Description
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>
        </div>

        {/* Right Side: Details, Actions & Seller Info */}
        <div className="space-y-6">
          {/* Details Box */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5 shadow-sm">
            <div className="space-y-2">
              <div className="flex items-baseline space-x-3">
                <h1 className="text-3xl font-black text-slate-800">
                  {formatPrice(product.sellingPrice)}
                </h1>
                <span className="text-sm line-through text-slate-400">
                  {formatPrice(product.originalPrice)}
                </span>
              </div>
              <h2 className="text-base font-bold text-slate-700 leading-snug">{product.title}</h2>
            </div>

            {/* Badges indicators */}
            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
              <Badge>{product.category}</Badge>
              <Badge variant="blue">Condition: {product.condition}</Badge>
            </div>

            {/* Metrics */}
            <div className="space-y-2 text-xs text-slate-500 pt-1">
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span>Meet location: <span className="font-bold text-slate-600">{product.location}</span></span>
              </div>
              <div className="flex items-center space-x-2">
                <Eye className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span>Views count: {product.viewsCount || 0}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span>
                  Posted on:{' '}
                  {new Date(product.createdAt).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
            </div>

            {/* Action buttons (Ownership dependent) */}
            <div className="pt-4 border-t border-slate-100">
              {isOwner ? (
                <div className="flex flex-col space-y-3">
                  {product.status !== 'Sold' && (
                    <Button
                      onClick={handleMarkAsSold}
                      variant="primary"
                      className="w-full flex items-center justify-center space-x-1.5"
                      loading={actionLoading}
                    >
                      <CheckCircle className="w-4.5 h-4.5" />
                      <span>Mark as Sold</span>
                    </Button>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    <Link to={`/products/${product._id}/edit`}>
                      <Button
                        variant="secondary"
                        className="w-full flex items-center justify-center space-x-1.5 border-slate-300"
                        disabled={actionLoading}
                      >
                        <Edit2 className="w-4 h-4" />
                        <span>Edit</span>
                      </Button>
                    </Link>
                    <Button
                      onClick={handleDeleteListing}
                      variant="danger"
                      className="w-full flex items-center justify-center space-x-1.5"
                      loading={actionLoading}
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete</span>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col space-y-3">
                  {product.status !== 'Sold' ? (
                    <>
                      {/* Chat Button */}
                      <Button
                        onClick={handleChatInitiation}
                        variant="primary"
                        className="w-full flex items-center justify-center space-x-1.5"
                        loading={actionLoading}
                      >
                        <MessageSquare className="w-4.5 h-4.5" />
                        <span>Chat with Seller</span>
                      </Button>

                      {/* Wishlist Button */}
                      <Button
                        onClick={handleWishlistToggle}
                        variant="secondary"
                        className="w-full flex items-center justify-center space-x-1.5 border-slate-300"
                        disabled={actionLoading}
                      >
                        <Heart className={`w-4.5 h-4.5 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                        <span>{isWishlisted ? 'Wishlisted' : 'Save to Wishlist'}</span>
                      </Button>
                    </>
                  ) : (
                    <div className="p-3 bg-slate-50 border border-slate-200 text-center rounded text-sm font-semibold text-slate-500 italic">
                      This transaction is completed. Item is Sold.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Seller Metadata Box */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4 shadow-sm">
            <h3 className="text-sm font-extrabold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
              Seller Profile
            </h3>
            <div className="flex items-center space-x-3">
              <Avatar
                src={product.seller?.profilePicture}
                name={product.seller?.fullName}
                size="lg"
              />
              <div className="text-left space-y-0.5">
                <Link
                  to={`/profile/${product.seller?._id}`}
                  className="font-bold text-slate-800 hover:text-brand-500"
                >
                  {product.seller?.fullName}
                </Link>
                <div className="flex items-center space-x-1 text-xs text-slate-500">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span className="font-bold text-slate-700">
                    {product.seller?.averageRating || '0.0'}
                  </span>
                  <span>({product.seller?.totalReviews || 0} reviews)</span>
                </div>
                <p className="text-[10px] text-slate-400">
                  {product.seller?.college} ({product.seller?.branch})
                </p>
              </div>
            </div>

            {/* Mobile Contact Number (Always Visible) */}
            <a
              href={`tel:${product.seller?.mobileNumber}`}
              className="flex items-center justify-center space-x-2 p-3 bg-brand-50 border border-brand-100 text-brand-700 hover:bg-brand-100 rounded-md font-bold text-sm transition"
            >
              <Phone className="w-4.5 h-4.5" />
              <span>Contact: {product.seller?.mobileNumber}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Related Products Section */}
      {related.length > 0 && (
        <div className="space-y-4 border-t border-slate-200 pt-8">
          <h3 className="text-lg font-bold text-slate-800">Related Products</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {related.map((prod) => (
              <ProductCard key={prod._id} product={prod} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetailsPage;
