import React from 'react';
import { Link } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiStar } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { userAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const ProductCard = ({ product, onWishlistChange }) => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const price = product.discountPrice > 0 ? product.discountPrice : product.price;
  const hasDiscount = product.discountPrice > 0;
  const imageUrl = product.images?.[0]
    ? `${process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000'}${product.images[0]}`
    : null;

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user || user.role !== 'buyer') { toast.error('Please login as a buyer'); return; }
    try {
      await userAPI.toggleWishlist(product._id);
      toast.success('Wishlist updated');
      if (onWishlistChange) onWishlistChange(product._id);
    } catch { toast.error('Failed to update wishlist'); }
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!user || user.role !== 'buyer') { toast.error('Please login as a buyer'); return; }
    await addToCart(product._id, 1);
  };

  return (
    <Link to={`/product/${product._id}`} className="card group hover:shadow-md transition-shadow duration-200 block">
      <div className="relative overflow-hidden aspect-square bg-gray-100">
        {imageUrl ? (
          <img src={imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-cream-100 to-cream-200">
            <span className="text-4xl">✝️</span>
          </div>
        )}
        {hasDiscount && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
            -{Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
          </span>
        )}
        {product.isFeatured && (
          <span className="absolute top-2 right-2 bg-divine-gold text-white text-xs font-bold px-2 py-0.5 rounded-full">
            Featured
          </span>
        )}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-200 flex items-end justify-end p-2 gap-2 opacity-0 group-hover:opacity-100">
          <button onClick={handleWishlist} className="p-2 bg-white rounded-full shadow hover:text-red-500 transition-colors">
            <FiHeart size={16} />
          </button>
          <button onClick={handleAddToCart} className="p-2 bg-divine-blue text-white rounded-full shadow hover:bg-blue-900 transition-colors">
            <FiShoppingCart size={16} />
          </button>
        </div>
      </div>
      <div className="p-4">
        <p className="text-xs text-divine-gold uppercase font-semibold tracking-wider mb-1">{product.category}</p>
        <h3 className="font-semibold text-gray-800 text-sm line-clamp-2 mb-2 group-hover:text-divine-blue transition-colors">{product.name}</h3>
        {product.scripture && (
          <p className="text-xs text-gray-500 italic line-clamp-1 mb-2">"{product.scripture}"</p>
        )}
        <div className="flex items-center gap-1 mb-2">
          <FiStar size={12} className="text-yellow-400 fill-current" />
          <span className="text-xs text-gray-600">{product.rating?.toFixed(1) || '0.0'} ({product.numReviews || 0})</span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <span className="font-bold text-divine-blue">${price?.toFixed(2)}</span>
            {hasDiscount && <span className="text-xs text-gray-400 line-through ml-1">${product.price?.toFixed(2)}</span>}
          </div>
          <span className={`text-xs ${product.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
            {product.stock > 0 ? `${product.stock} left` : 'Out of stock'}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
