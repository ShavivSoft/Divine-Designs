const asyncHandler = require('express-async-handler');

// @desc    Create mock payment intent
// @route   POST /api/payment/create-intent
// @access  Private
const createPaymentIntent = asyncHandler(async (req, res) => {
  const { amount } = req.body;

  // Mock payment intent (replace with real Stripe in production)
  const mockPaymentIntent = {
    id: `pi_mock_${Date.now()}`,
    client_secret: `pi_mock_${Date.now()}_secret_mock`,
    amount: Math.round(amount * 100),
    currency: 'usd',
    status: 'requires_payment_method',
  };

  res.json({ success: true, data: mockPaymentIntent });
});

// @desc    Confirm mock payment
// @route   POST /api/payment/confirm
// @access  Private
const confirmPayment = asyncHandler(async (req, res) => {
  const { paymentIntentId } = req.body;

  // Mock successful payment confirmation
  res.json({
    success: true,
    data: {
      id: paymentIntentId,
      status: 'succeeded',
      amount_received: req.body.amount,
    },
  });
});

module.exports = { createPaymentIntent, confirmPayment };
