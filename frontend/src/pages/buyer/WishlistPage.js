import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiHeart, FiShoppingCart } from 'react-icons/fi';
import { userAPI } from '../../utils/api';
import { useCart } from '../../context/CartContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const WishlistPage = () => {
  const { addToCart } = useCart();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const { data } = await userAPI.getWishlist();
        setWishlist(data.data);
      } catch {} finally { setLoading(false); }
    };
    fetchWishlist();
  }, []);

  const removeFromWishlist = async (productId) => {
    await userAPI.toggleWishlist(productId);
    setWishlist((prev) => prev.filter((p) => p._id !== productId));
    toast.success('Removed from wishlist');
  };

  if (loading) return <LoadingSpinner size="lg" className="py-24" />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-serif font-semibold text-divine-blue mb-8">My Wishlist</h1>

      {wishlist.length === 0 ? (
        <div className="text-center py-24">
          <FiHeart size={64} className="mx-auto text-gray-200 mb-4" />
          <h2 className="text-xl font-serif text-gray-500 mb-4">Your wishlist is empty</h2>
          <Link to="/shop" className="btn-primary">Browse Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {wishlist.map((product) => {
            const price = product.discountPrice > 0 ? product.discountPrice : product.price;
            return (
              <div key={product._id} className="card group hover:shadow-md transition-shadow">
                <div className="relative aspect-square bg-gray-100 overflow-hidden">
                  {product.images?.[0] ? (
                    <img src={`${API_BASE}${product.images[0]}`} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl bg-gradient-to-br from-cream-100 to-cream-200">✝️</div>
                  )}
                  <button onClick={() => removeFromWishlist(product._id)}
                    className="absolute top-2 right-2 p-2 bg-white rounded-full shadow text-red-500 hover:bg-red-50">
                    <FiHeart size={16} className="fill-current" />
                  </button>
                </div>
                <div className="p-4">
                  <Link to={`/product/${product._id}`}>
                    <h3 className="font-semibold text-gray-800 text-sm line-clamp-2 hover:text-divine-blue">{product.name}</h3>
                  </Link>
                  <p className="font-bold text-divine-blue mt-2">${price?.toFixed(2)}</p>
                  <button onClick={() => addToCart(product._id, 1)}
                    className="w-full mt-3 flex items-center justify-center gap-2 py-2 bg-divine-blue text-white text-sm rounded-lg hover:bg-blue-900 transition-colors">
                    <FiShoppingCart size={14} /> Add to Cart
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
