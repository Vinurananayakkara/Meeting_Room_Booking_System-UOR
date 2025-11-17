import Reservation from '../models/Reservation.model.js';

// @desc    Create payment intent
// @route   POST /api/payments/create-intent
// @access  Private
export const createPaymentIntent = async (req, res, next) => {
  try {
    const { reservationId } = req.body;

    const reservation = await Reservation.findById(reservationId);
    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    // Check authorization
    if (reservation.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    // In a real application, you would create a Stripe payment intent here
    // For now, we'll simulate it
    const paymentIntent = {
      id: `pi_${Date.now()}`,
      amount: reservation.pricing.totalAmount * 100, // Convert to cents
      currency: reservation.pricing.currency.toLowerCase(),
      status: 'requires_payment_method'
    };

    res.json({
      success: true,
      data: {
        clientSecret: `${paymentIntent.id}_secret_${Math.random().toString(36).substring(7)}`,
        paymentIntentId: paymentIntent.id
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Confirm payment
// @route   POST /api/payments/confirm
// @access  Private
export const confirmPayment = async (req, res, next) => {
  try {
    const { reservationId, paymentIntentId } = req.body;

    const reservation = await Reservation.findById(reservationId);
    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    // Update reservation payment status
    reservation.paymentStatus = 'paid';
    reservation.status = 'confirmed';
    reservation.paymentDetails = {
      transactionId: paymentIntentId,
      paidAmount: reservation.pricing.totalAmount,
      paidAt: Date.now()
    };

    await reservation.save();

    // Emit socket event
    const io = req.app.get('io');
    io.emit('payment-confirmed', reservation);

    res.json({
      success: true,
      message: 'Payment confirmed successfully',
      data: reservation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Refund payment
// @route   POST /api/payments/refund/:reservationId
// @access  Private/Admin
export const refundPayment = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.reservationId);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    if (reservation.paymentStatus !== 'paid') {
      return res.status(400).json({
        success: false,
        message: 'No payment to refund'
      });
    }

    // Calculate refund amount (you can add refund policy logic here)
    const refundAmount = req.body.refundAmount || reservation.pricing.totalAmount;

    // Update reservation
    reservation.paymentStatus = 'refunded';
    reservation.paymentDetails.refundAmount = refundAmount;
    reservation.paymentDetails.refundedAt = Date.now();

    await reservation.save();

    res.json({
      success: true,
      message: 'Refund processed successfully',
      data: reservation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get payment history
// @route   GET /api/payments/history
// @access  Private
export const getPaymentHistory = async (req, res, next) => {
  try {
    const reservations = await Reservation.find({
      user: req.user.id,
      paymentStatus: { $in: ['paid', 'refunded'] }
    })
      .populate('hotel', 'name')
      .populate('room', 'roomNumber roomType')
      .sort({ 'paymentDetails.paidAt': -1 });

    res.json({
      success: true,
      count: reservations.length,
      data: reservations
    });
  } catch (error) {
    next(error);
  }
};
