import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin } from 'lucide-react';
import Badge from './Badge.jsx';

/**
 * Reusable Product Card element for listing summaries.
 */
const ProductCard = ({
  product,
  isWishlisted = false,
  onWishlistToggle,
}) => {
  const {
    _id,
    title,
    sellingPrice,
    originalPrice,
    condition,
    images,
    college,
    status,
    createdAt
  } = product;

  const serverUrl = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';
  const coverImage = images && images.length > 0
    ? (images[0].startsWith('http') ? images[0] : `${serverUrl}${images[0]}`)
    : 'https://via.placeholder.com/300x200?text=No+Image';

  const formatPrice = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onWishlistToggle) {
      onWishlistToggle(_id);
    }
  };

  return (
    <Link
      to={`/products/${_id}`}
      className="group relative bg-white border border-slate-200 rounded-md overflow-hidden hover:shadow-lg transition duration-200 flex flex-col h-full"
    >
      {/* Cover Image container */}
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        <img
          src={coverImage}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          loading="lazy"
        />

        {/* Condition tag */}
        <div className="absolute top-2 left-2 z-10">
          <Badge>{condition}</Badge>
        </div>

        {/* Sold overlay */}
        {status === 'Sold' && (
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[1px] flex items-center justify-center z-10">
            <span className="px-4 py-1.5 border border-white text-white font-extrabold text-sm tracking-wider uppercase bg-slate-800 rounded">
              Sold
            </span>
          </div>
        )}

        {/* Wishlist Button */}
        {status !== 'Sold' && onWishlistToggle && (
          <button
            onClick={handleWishlistClick}
            className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center border border-slate-100 text-slate-400 hover:text-red-500 hover:scale-110 transition duration-150"
            aria-label="Toggle Wishlist"
          >
            <Heart
              className={`w-4.5 h-4.5 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`}
            />
          </button>
        )}
      </div>

      {/* Product Details body */}
      <div className="p-4 flex flex-col flex-grow justify-between space-y-3">
        <div className="space-y-1">
          {/* Prices */}
          <div className="flex items-baseline space-x-2">
            <span className="text-lg font-extrabold text-slate-800">
              {formatPrice(sellingPrice)}
            </span>
            <span className="text-xs line-through text-slate-400">
              {formatPrice(originalPrice)}
            </span>
          </div>

          {/* Title */}
          <h4 className="text-sm font-medium text-slate-700 line-clamp-2 hover:text-brand-500 group-hover:text-brand-500 transition duration-150">
            {title}
          </h4>
        </div>

        {/* Footer College / Location */}
        <div className="flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 pt-3">
          <div className="flex items-center space-x-1 max-w-[70%]">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-slate-400" />
            <span className="truncate">{college}</span>
          </div>
          <span>
            {new Date(createdAt).toLocaleDateString('en-IN', {
              month: 'short',
              day: 'numeric',
            })}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
