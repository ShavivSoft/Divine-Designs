import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiStar, FiHeart, FiShoppingCart, FiShare2, FiChevronLeft } from 'react-icons/fi';
import { productAPI, userAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const ProductDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await productAPI.getOne(id);
        setProduct(data.data);
      } catch { toast.error('Product not found'); } finally { setLoading(false); }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user || user.role !== 'buyer') { toast.error('Please login as a buyer'); return; }
    if (product.sizes?.length > 0 && !selectedSize) { toast.error('Please select a size'); return; }
    await addToCart(product._id, quantity, selectedSize, selectedColor);
  };

  const handleWishlist = async () => {
    if (!user || user.role !== 'buyer') { toast.error('Please login as a buyer'); return; }
    await userAPI.toggleWishlist(product._id);
    toast.success('Wishlist updated!');
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to review'); return; }
    setSubmittingReview(true);
    try {
      await productAPI.addReview(id, reviewForm);
      toast.success('Review submitted!');
      const { data } = await productAPI.getOne(id);
      setProduct(data.data);
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally { setSubmittingReview(false); }
  };

  if (loading) return <LoadingSpinner size="lg" className="py-32" />;
  if (!product) return <div className="text-center py-32"><p className="text-gray-500">Product not found</p></div>;

  const price = product.discountPrice > 0 ? product.discountPrice : product.price;
  const hasDiscount = product.discountPrice > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-divine-blue">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-divine-blue">Shop</Link>
        <span>/</span>
        <Link to={`/shop?category=${product.category}`} className="hover:text-divine-blue capitalize">{product.category}</Link>
        <span>/</span>
        <span className="text-gray-800 line-clamp-1">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
        {/* Images */}
        <div>
          <div className="aspect-square rounded-xl overflow-hidden bg-gray-100 mb-3">
            {product.images?.[selectedImage] ? (
              <img src={`${API_BASE}${product.images[selectedImage]}`} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-8xl bg-gradient-to-br from-cream-100 to-cream-200">✝️</div>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-2 flex-wrap">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImage(i)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${selectedImage === i ? 'border-divine-blue' : 'border-gray-200'}`}>
                  <img src={`${API_BASE}${img}`} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          <span className="text-xs font-semibold text-divine-gold uppercase tracking-wider">{product.category}</span>
          <h1 className="text-3xl font-serif font-semibold text-gray-900 mt-1 mb-2">{product.name}</h1>

          {product.scripture && (
            <p className="font-serif italic text-divine-blue text-sm mb-4 p-3 bg-cream-50 rounded-lg border-l-4 border-divine-gold">
              "{product.scripture}"
            </p>
          )}

          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <FiStar key={s} size={18} className={s <= Math.round(product.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'} />
              ))}
            </div>
            <span className="text-sm text-gray-600">{product.rating?.toFixed(1)} ({product.numReviews} reviews)</span>
          </div>

          <div className="flex items-baseline gap-3 mb-4">
            <span className="text-3xl font-bold text-divine-blue">${price?.toFixed(2)}</span>
            {hasDiscount && <span className="text-gray-400 line-through text-lg">${product.price?.toFixed(2)}</span>}
            {hasDiscount && <span className="text-green-600 font-semibold text-sm">Save {Math.round(((product.price - product.discountPrice) / product.price) * 100)}%</span>}
          </div>

          <p className="text-gray-600 leading-relaxed mb-6">{product.description}</p>

          {/* Sizes */}
          {product.sizes?.length > 0 && (
            <div className="mb-4">
              <label className="text-sm font-medium text-gray-700 mb-2 block">Size</label>
              <div className="flex gap-2 flex-wrap">
                {product.sizes.map((size) => (
                  <button key={size} onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${selectedSize === size ? 'bg-divine-blue text-white border-divine-blue' : 'bg-white text-gray-700 border-gray-300 hover:border-divine-blue'}`}>
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Colors */}
          {product.colors?.length > 0 && (
            <div className="mb-4">
              <label className="text-sm font-medium text-gray-700 mb-2 block">Color</label>
              <div className="flex gap-2 flex-wrap">
                {product.colors.map((color) => (
                  <button key={color} onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium capitalize transition-colors ${selectedColor === color ? 'bg-divine-blue text-white border-divine-blue' : 'bg-white text-gray-700 border-gray-300 hover:border-divine-blue'}`}>
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center gap-4 mb-6">
            <label className="text-sm font-medium text-gray-700">Quantity</label>
            <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-2 hover:bg-gray-100 text-gray-600 font-bold">-</button>
              <span className="px-4 py-2 text-sm font-semibold border-x border-gray-300">{quantity}</span>
              <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="px-3 py-2 hover:bg-gray-100 text-gray-600 font-bold">+</button>
            </div>
            <span className={`text-sm ${product.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          <div className="flex gap-3">
            <button onClick={handleAddToCart} disabled={product.stock === 0}
              className="flex-1 btn-primary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
              <FiShoppingCart size={18} /> Add to Cart
            </button>
            <button onClick={handleWishlist} className="p-3 border border-gray-300 rounded-lg hover:border-red-400 hover:text-red-500 transition-colors">
              <FiHeart size={20} />
            </button>
          </div>

          <div className="mt-4 text-sm text-gray-500">
            <p>Sold by: <span className="text-divine-blue font-medium">{product.seller?.storeName || product.seller?.name}</span></p>
            {product.sku && <p>SKU: {product.sku}</p>}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="max-w-3xl">
        <h2 className="text-2xl font-serif font-semibold text-divine-blue mb-6">Customer Reviews</h2>

        {user?.role === 'buyer' && (
          <form onSubmit={handleReview} className="card p-6 mb-8">
            <h3 className="font-semibold text-gray-800 mb-4">Write a Review</h3>
            <div className="flex items-center gap-2 mb-4">
              <label className="text-sm text-gray-600">Rating:</label>
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} type="button" onClick={() => setReviewForm({ ...reviewForm, rating: s })}>
                  <FiStar size={24} className={s <= reviewForm.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'} />
                </button>
              ))}
            </div>
            <textarea value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              className="input-field h-24 resize-none mb-4" placeholder="Share your experience..." required />
            <button type="submit" disabled={submittingReview} className="btn-primary disabled:opacity-60">
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}

        {product.reviews?.length === 0 ? (
          <p className="text-gray-500 italic">No reviews yet. Be the first to review!</p>
        ) : (
          <div className="space-y-4">
            {product.reviews?.map((r) => (
              <div key={r._id} className="card p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-divine-blue text-white flex items-center justify-center text-sm font-semibold">
                      {r.name?.charAt(0)}
                    </div>
                    <span className="font-medium text-sm">{r.name}</span>
                  </div>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => <FiStar key={s} size={14} className={s <= r.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'} />)}
                  </div>
                </div>
                <p className="text-sm text-gray-600">{r.comment}</p>
                <p className="text-xs text-gray-400 mt-2">{new Date(r.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetailPage;
