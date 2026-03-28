import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiLock, FiCreditCard, FiCheck } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { orderAPI, paymentAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const CheckoutPage = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=shipping, 2=payment, 3=success
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const [shipping, setShipping] = useState({
    name: user?.name || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zip: user?.address?.zip || '',
    country: user?.address?.country || 'United States',
    phone: user?.phone || '',
  });

  const [payment, setPayment] = useState({
    cardNumber: '4242 4242 4242 4242',
    expiryDate: '12/26',
    cvv: '123',
    nameOnCard: user?.name || '',
  });

  const shippingPrice = cartTotal > 100 ? 0 : 9.99;
  const taxPrice = cartTotal * 0.08;
  const total = cartTotal + shippingPrice + taxPrice;

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    const required = ['name', 'street', 'city', 'state', 'zip', 'country', 'phone'];
    for (const field of required) {
      if (!shipping[field]?.trim()) { toast.error(`Please fill in ${field}`); return; }
    }
    setStep(2);
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!cart?.items?.length) { toast.error('Your cart is empty'); return; }
    setLoading(true);
    try {
      // Create payment intent (mock)
      const intentRes = await paymentAPI.createIntent({ amount: total });
      const { id: paymentIntentId } = intentRes.data.data;

      // Create order
      const orderItems = cart.items.map((item) => ({
        product: item.product._id,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
      }));

      const orderRes = await orderAPI.create({ items: orderItems, shippingAddress: shipping, paymentMethod: 'stripe' });
      const newOrderId = orderRes.data.data._id;

      // Confirm payment (mock)
      await orderAPI.pay(newOrderId, { paymentIntentId, amount: total });

      await clearCart();
      setOrderId(newOrderId);
      setStep(3);
      toast.success('Order placed successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (step === 3) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
          <FiCheck size={40} className="text-green-600" />
        </div>
        <h1 className="text-3xl font-serif font-bold text-divine-blue mb-4">Order Confirmed!</h1>
        <p className="text-gray-600 mb-2">Thank you for your purchase. Your order has been placed successfully.</p>
        <p className="font-serif italic text-divine-gold mb-8">"Every good gift is from above." — James 1:17</p>
        <div className="card p-4 mb-6">
          <p className="text-sm text-gray-600">Order ID: <span className="font-bold text-divine-blue">#{orderId?.slice(-6).toUpperCase()}</span></p>
          <p className="text-sm text-gray-600 mt-1">You'll receive email updates about your order.</p>
        </div>
        <div className="flex gap-4 justify-center">
          <button onClick={() => navigate('/buyer/orders')} className="btn-primary">View Orders</button>
          <button onClick={() => navigate('/shop')} className="btn-outline">Continue Shopping</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-serif font-semibold text-divine-blue mb-8">Checkout</h1>

      {/* Progress Steps */}
      <div className="flex items-center mb-10">
        {['Shipping', 'Payment'].map((label, i) => (
          <React.Fragment key={label}>
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step > i + 1 ? 'bg-green-500 text-white' : step === i + 1 ? 'bg-divine-blue text-white' : 'bg-gray-200 text-gray-500'}`}>
                {step > i + 1 ? <FiCheck size={16} /> : i + 1}
              </div>
              <span className={`text-sm font-medium ${step === i + 1 ? 'text-divine-blue' : 'text-gray-500'}`}>{label}</span>
            </div>
            {i < 1 && <div className={`flex-1 mx-4 h-0.5 ${step > i + 1 ? 'bg-green-500' : 'bg-gray-200'}`} />}
          </React.Fragment>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {step === 1 && (
            <form onSubmit={handleShippingSubmit} className="card p-6">
              <h2 className="font-serif font-semibold text-lg text-divine-blue mb-6">Shipping Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Full Name</label>
                  <input value={shipping.name} onChange={(e) => setShipping({ ...shipping, name: e.target.value })} className="input-field" required />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Street Address</label>
                  <input value={shipping.street} onChange={(e) => setShipping({ ...shipping, street: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">City</label>
                  <input value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">State</label>
                  <input value={shipping.state} onChange={(e) => setShipping({ ...shipping, state: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">ZIP Code</label>
                  <input value={shipping.zip} onChange={(e) => setShipping({ ...shipping, zip: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Country</label>
                  <input value={shipping.country} onChange={(e) => setShipping({ ...shipping, country: e.target.value })} className="input-field" required />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Phone Number</label>
                  <input type="tel" value={shipping.phone} onChange={(e) => setShipping({ ...shipping, phone: e.target.value })} className="input-field" required />
                </div>
              </div>
              <button type="submit" className="btn-primary mt-6 w-full py-3">Continue to Payment</button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handlePayment} className="card p-6">
              <div className="flex items-center gap-2 mb-6">
                <h2 className="font-serif font-semibold text-lg text-divine-blue">Payment Information</h2>
                <FiLock size={16} className="text-green-500" />
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6 text-sm text-blue-700">
                <p>🔒 This is a mock payment for demo purposes. No real charges will be made.</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Name on Card</label>
                  <input value={payment.nameOnCard} onChange={(e) => setPayment({ ...payment, nameOnCard: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Card Number</label>
                  <div className="relative">
                    <input value={payment.cardNumber} onChange={(e) => setPayment({ ...payment, cardNumber: e.target.value })} className="input-field pr-12" maxLength={19} required />
                    <FiCreditCard className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Expiry Date</label>
                    <input value={payment.expiryDate} onChange={(e) => setPayment({ ...payment, expiryDate: e.target.value })} className="input-field" placeholder="MM/YY" maxLength={5} required />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">CVV</label>
                    <input type="password" value={payment.cvv} onChange={(e) => setPayment({ ...payment, cvv: e.target.value })} className="input-field" maxLength={4} required />
                  </div>
                </div>
              </div>
              <div className="flex gap-4 mt-6">
                <button type="button" onClick={() => setStep(1)} className="btn-outline flex-1">Back</button>
                <button type="submit" disabled={loading} className="btn-primary flex-1 py-3 flex items-center justify-center gap-2 disabled:opacity-60">
                  {loading ? 'Processing...' : (<><FiLock size={16} /> Place Order (${total.toFixed(2)})</>)}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="card p-6 h-fit sticky top-24">
          <h2 className="font-serif font-semibold text-lg text-divine-blue mb-4">Order Summary</h2>
          <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
            {cart?.items?.map((item) => {
              const p = item.product;
              const price = p?.discountPrice > 0 ? p.discountPrice : p?.price || 0;
              return (
                <div key={item._id} className="flex justify-between text-sm">
                  <span className="text-gray-600 line-clamp-1 flex-1">{p?.name} × {item.quantity}</span>
                  <span className="font-medium ml-2">${(price * item.quantity).toFixed(2)}</span>
                </div>
              );
            })}
          </div>
          <div className="border-t border-gray-200 pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>${cartTotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-gray-600"><span>Shipping</span><span>{shippingPrice === 0 ? <span className="text-green-600">FREE</span> : `$${shippingPrice.toFixed(2)}`}</span></div>
            <div className="flex justify-between text-gray-600"><span>Tax</span><span>${taxPrice.toFixed(2)}</span></div>
            <div className="flex justify-between font-bold text-base border-t border-gray-200 pt-2">
              <span>Total</span><span className="text-divine-blue">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
