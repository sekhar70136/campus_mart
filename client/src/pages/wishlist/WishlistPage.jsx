import React, { useEffect, useState } from 'react';
import wishlistService from '../../services/wishlistService.js';
import { useToast } from '../../hooks/useToast.js';
import ProductCard from '../../components/ProductCard.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Loader from '../../components/Loader.jsx';
import { useNavigate } from 'react-router-dom';

const WishlistPage = () => {
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchWishlist = React.useCallback(async () => {
    try {
      const response = await wishlistService.getWishlist();
      if (response.success) {
        setWishlist(response.wishlist.filter(item => item.product));
      }
    } catch {
      addToast('Failed to load wishlist items.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const handleWishlistRemove = async (productId) => {
    if (actionLoading) return;
    setActionLoading(true);

    try {
      const response = await wishlistService.removeFromWishlist(productId);
      if (response.success) {
        // Optimistically remove from state list
        setWishlist((prev) => prev.filter((item) => item.product?._id !== productId));
        addToast('Removed from wishlist', 'success');
      }
    } catch {
      addToast('Failed to remove bookmark.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <Loader text="Loading your wishlist..." />;

  return (
    <div className="space-y-6 text-left">
      <div>
        <h2 className="text-xl font-extrabold text-slate-800">My Saved Wishlist</h2>
        <p className="text-xs text-slate-500 mt-1">
          Review bookmarks and check availability status
        </p>
      </div>

      {wishlist.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          description="You haven't bookmarked any listings yet. Browse items in the marketplace and click the heart icon to save them."
          actionText="Browse Marketplace"
          onActionClick={() => navigate('/products')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {wishlist.map((item) => {
            // Check if product object exists (in case it was deleted by the seller)
            if (!item.product) return null;
            return (
              <ProductCard
                key={item._id}
                product={item.product}
                isWishlisted={true}
                onWishlistToggle={handleWishlistRemove}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
