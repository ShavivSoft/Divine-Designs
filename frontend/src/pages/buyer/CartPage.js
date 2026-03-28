import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const CartPage = () => {
  const { cart, loading, cartTotal, updateQuantity, removeItem, clearCart } = useCart();
  const navigate = useNavigate();
  const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

  const shippingPrice = cartTotal > 100 ? 0 : 9.99;
  const taxPrice = cartTotal * 0.08;
  const total = cartTotal + shippingPrice + taxPrice;

  if (loading) return <LoadingSpinner size="lg" className="py-24" />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-serif font-semibold text-divine-blue mb-8">Shopping Cart</h1>

      {!cart?.items?.length ? (
        <div className="text-center py-24">
          <FiShoppingBag size={64} className="mx-auto text-gray-200 mb-4" />
          <h2 className="text-xl font-serif text-gray-500 mb-4">Your cart is empty</h2>
          <p className="text-gray-400 mb-6">Add some faith-inspired products to get started</p>
          <Link to="/shop" className="btn-primary">Browse Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center mb-2">
              <p className="text-sm text-gray-500">{cart.items.length} item(s)</p>
              <button onClick={clearCart} className="text-sm text-red-500 hover:text-red-700 font-medium">Clear Cart</button>
            </div>
            {cart.items.map((item) => {
              const p = item.product;
              const price = p?.discountPrice > 0 ? p.discountPrice : p?.price || 0;
              return (
                <div key={item._id} className="card p-4 flex items-center gap-4">
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    {p?.images?.[0] ? (
                      <img src={`${API_BASE}${p.images[0]}`} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">✝️</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link to={`/product/${p?._id}`} className="font-semibold text-gray-800 hover:text-divine-blue text-sm line-clamp-2">{p?.name}</Link>
                    {item.size && <p className="text-xs text-gray-500 mt-0.5">Size: {item.size}</p>}
                    {item.color && <p className="text-xs text-gray-500">Color: {item.color}</p>}
                    <p className="font-bold text-divine-blue mt-1">${price?.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                      <button onClick={() => updateQuantity(item._id, item.quantity - 1)} className="px-2 py-1.5 hover:bg-gray-100 text-gray-600">
                        <FiMinus size={14} />
                      </button>
                      <span className="px-3 py-1.5 text-sm font-semibold border-x border-gray-200">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item._id, item.quantity + 1)} className="px-2 py-1.5 hover:bg-gray-100 text-gray-600">
                        <FiPlus size={14} />
                      </button>
                    </div>
                    <button onClick={() => removeItem(item._id)} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                  <div className="text-right min-w-20">
                    <p className="font-bold text-gray-800">${(price * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              <h2 className="font-serif font-semibold text-lg text-divine-blue mb-4">Order Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className={shippingPrice === 0 ? 'text-green-600 font-medium' : ''}>{shippingPrice === 0 ? 'FREE' : `$${shippingPrice.toFixed(2)}`}</span>
                </div>
                {shippingPrice > 0 && (
                  <p className="text-xs text-gray-400">Free shipping on orders over $100</p>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Tax (8%)</span>
                  <span>${taxPrice.toFixed(2)}</span>
                </div>
                <div className="border-t border-gray-200 pt-3 flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-divine-blue">${total.toFixed(2)}</span>
                </div>
              </div>
              <button onClick={() => navigate('/checkout')} className="w-full btn-primary mt-6 py-3 flex items-center justify-center gap-2">
                Proceed to Checkout <FiArrowRight size={18} />
              </button>
              <Link to="/shop" className="block text-center text-sm text-divine-blue hover:underline mt-3">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
