import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiPackage, FiMapPin, FiCreditCard, FiAlertCircle } from 'react-icons/fi';
import { orderAPI } from '../../utils/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const STATUS_STYLES = {
  pending: 'badge-pending',
  processing: 'bg-blue-100 text-blue-800 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
  shipped: 'bg-purple-100 text-purple-800 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
  delivered: 'badge-approved',
  cancelled: 'badge-rejected',
};

const STEPS = ['pending', 'processing', 'shipped', 'delivered'];

const OrderDetailPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [disputeNote, setDisputeNote] = useState('');
  const [showDispute, setShowDispute] = useState(false);
  const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await orderAPI.getOne(id);
        setOrder(data.data);
      } catch { toast.error('Order not found'); } finally { setLoading(false); }
    };
    fetchOrder();
  }, [id]);

  const handleDispute = async () => {
    try {
      await orderAPI.openDispute(id, { note: disputeNote });
      toast.success('Dispute opened. Our team will review it.');
      setShowDispute(false);
      const { data } = await orderAPI.getOne(id);
      setOrder(data.data);
    } catch { toast.error('Failed to open dispute'); }
  };

  if (loading) return <LoadingSpinner size="lg" className="py-24" />;
  if (!order) return <div className="text-center py-24"><p className="text-gray-500">Order not found</p><Link to="/buyer/orders" className="btn-primary mt-4">Back to Orders</Link></div>;

  const stepIdx = STEPS.indexOf(order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Link to="/buyer/orders" className="text-divine-blue hover:underline text-sm">← Orders</Link>
        <h1 className="text-2xl font-serif font-semibold text-divine-blue">Order #{order._id.slice(-8).toUpperCase()}</h1>
        <span className={STATUS_STYLES[order.status] || 'badge-pending'}>{order.status}</span>
      </div>

      {/* Progress */}
      {!['cancelled', 'refunded'].includes(order.status) && (
        <div className="card p-6 mb-6">
          <div className="flex items-center justify-between">
            {STEPS.map((step, i) => (
              <React.Fragment key={step}>
                <div className="flex flex-col items-center gap-1">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${i <= stepIdx ? 'bg-divine-blue text-white' : 'bg-gray-100 text-gray-400'}`}>
                    {i < stepIdx ? '✓' : i + 1}
                  </div>
                  <span className={`text-xs capitalize ${i <= stepIdx ? 'text-divine-blue font-medium' : 'text-gray-400'}`}>{step}</span>
                </div>
                {i < STEPS.length - 1 && <div className={`flex-1 mx-2 h-0.5 ${i < stepIdx ? 'bg-divine-blue' : 'bg-gray-200'}`} />}
              </React.Fragment>
            ))}
          </div>
          {order.trackingNumber && (
            <p className="text-sm text-center text-gray-600 mt-4">Tracking: <span className="font-bold text-divine-blue">{order.trackingNumber}</span></p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Shipping */}
        <div className="card p-5">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><FiMapPin size={16} className="text-divine-blue" /> Shipping Address</h3>
          <div className="text-sm text-gray-600 space-y-0.5">
            <p className="font-medium">{order.shippingAddress?.name}</p>
            <p>{order.shippingAddress?.street}</p>
            <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zip}</p>
            <p>{order.shippingAddress?.country}</p>
            <p className="mt-2">📞 {order.shippingAddress?.phone}</p>
          </div>
        </div>

        {/* Payment */}
        <div className="card p-5">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><FiCreditCard size={16} className="text-divine-blue" /> Payment Info</h3>
          <div className="text-sm text-gray-600 space-y-1">
            <p>Method: <span className="font-medium capitalize">{order.paymentMethod}</span></p>
            <p>Status: <span className={`font-medium ${order.isPaid ? 'text-green-600' : 'text-red-500'}`}>{order.isPaid ? 'Paid' : 'Unpaid'}</span></p>
            {order.paidAt && <p>Paid at: {new Date(order.paidAt).toLocaleString()}</p>}
            <div className="border-t border-gray-100 mt-3 pt-3 space-y-1">
              <div className="flex justify-between"><span>Subtotal</span><span>${order.subtotal?.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{order.shippingPrice === 0 ? 'FREE' : `$${order.shippingPrice?.toFixed(2)}`}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>${order.taxPrice?.toFixed(2)}</span></div>
              <div className="flex justify-between font-bold text-divine-blue border-t border-gray-100 pt-1"><span>Total</span><span>${order.totalPrice?.toFixed(2)}</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="card mb-6">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2"><FiPackage size={16} className="text-divine-blue" /> Order Items ({order.items?.length})</h3>
        </div>
        <div className="divide-y divide-gray-50">
          {order.items?.map((item, i) => (
            <div key={i} className="px-5 py-4 flex items-center gap-4">
              <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                {item.image ? <img src={`${API_BASE}${item.image}`} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl">✝️</div>}
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-800">{item.name}</p>
                {item.size && <p className="text-xs text-gray-500">Size: {item.size}</p>}
                {item.color && <p className="text-xs text-gray-500">Color: {item.color}</p>}
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">×{item.quantity}</p>
                <p className="font-bold text-divine-blue">${(item.price * item.quantity).toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dispute */}
      {order.status === 'delivered' && order.disputeStatus === 'none' && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2"><FiAlertCircle size={16} className="text-orange-500" /> Report an Issue</h3>
            <button onClick={() => setShowDispute(!showDispute)} className="text-sm text-divine-blue hover:underline">
              {showDispute ? 'Cancel' : 'Open Dispute'}
            </button>
          </div>
          {showDispute && (
            <div>
              <textarea value={disputeNote} onChange={(e) => setDisputeNote(e.target.value)}
                className="input-field h-24 resize-none mb-3" placeholder="Describe your issue..." />
              <button onClick={handleDispute} disabled={!disputeNote.trim()} className="btn-primary disabled:opacity-60">Submit Dispute</button>
            </div>
          )}
        </div>
      )}
      {order.disputeStatus !== 'none' && (
        <div className={`card p-4 border-l-4 ${order.disputeStatus === 'open' ? 'border-orange-400 bg-orange-50' : 'border-green-400 bg-green-50'}`}>
          <p className="font-semibold text-sm">{order.disputeStatus === 'open' ? '⚠️ Dispute Open — Under Review' : '✅ Dispute Resolved'}</p>
          {order.disputeNote && <p className="text-sm text-gray-600 mt-1">"{order.disputeNote}"</p>}
        </div>
      )}
    </div>
  );
};

export default OrderDetailPage;
