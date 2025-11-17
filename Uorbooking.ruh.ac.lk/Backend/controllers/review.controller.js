import Review from '../models/Review.model.js';
import Hotel from '../models/Hotel.model.js';
import Reservation from '../models/Reservation.model.js';

// @desc    Create review
// @route   POST /api/reviews
// @access  Private
export const createReview = async (req, res, next) => {
  try {
    const { reservationId, hotelId, ratings, title, comment, pros, cons, images } = req.body;

    // Check if reservation exists and belongs to user
    const reservation = await Reservation.findById(reservationId);
    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    if (reservation.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to review this reservation'
      });
    }

    // Check if reservation is completed
    if (reservation.status !== 'checked-out') {
      return res.status(400).json({
        success: false,
        message: 'Can only review completed stays'
      });
    }

    // Check if review already exists
    const existingReview = await Review.findOne({ reservation: reservationId });
    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'Review already exists for this reservation'
      });
    }

    // Create review
    const review = await Review.create({
      user: req.user.id,
      hotel: hotelId,
      reservation: reservationId,
      ratings,
      title,
      comment,
      pros,
      cons,
      images,
      isVerified: true
    });

    // Update hotel rating
    await updateHotelRating(hotelId);

    // Update reservation with review
    reservation.review = {
      rating: ratings.overall,
      comment,
      submittedAt: Date.now()
    };
    await reservation.save();

    await review.populate('user', 'firstName lastName avatar');

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: review
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get hotel reviews
// @route   GET /api/reviews/hotel/:hotelId
// @access  Public
export const getHotelReviews = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({ hotel: req.params.hotelId })
      .populate('user', 'firstName lastName avatar')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Review.countDocuments({ hotel: req.params.hotelId });

    res.json({
      success: true,
      count: reviews.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: reviews
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private
export const updateReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check authorization
    if (review.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this review'
      });
    }

    const updatedReview = await Review.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    // Update hotel rating
    await updateHotelRating(review.hotel);

    res.json({
      success: true,
      message: 'Review updated successfully',
      data: updatedReview
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private
export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check authorization
    if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this review'
      });
    }

    const hotelId = review.hotel;
    await review.deleteOne();

    // Update hotel rating
    await updateHotelRating(hotelId);

    res.json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark review as helpful
// @route   PUT /api/reviews/:id/helpful
// @access  Private
export const markHelpful = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { $inc: { helpful: 1 } },
      { new: true }
    );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    res.json({
      success: true,
      data: review
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Respond to review
// @route   POST /api/reviews/:id/respond
// @access  Private/Admin
export const respondToReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    review.response = {
      text: req.body.responseText,
      respondedBy: req.user.id,
      respondedAt: Date.now()
    };

    await review.save();

    res.json({
      success: true,
      message: 'Response added successfully',
      data: review
    });
  } catch (error) {
    next(error);
  }
};

// Helper function to update hotel rating
async function updateHotelRating(hotelId) {
  const reviews = await Review.find({ hotel: hotelId });
  
  if (reviews.length === 0) {
    await Hotel.findByIdAndUpdate(hotelId, {
      'rating.average': 0,
      'rating.totalReviews': 0
    });
    return;
  }

  const totalRating = reviews.reduce((sum, review) => sum + review.ratings.overall, 0);
  const averageRating = totalRating / reviews.length;

  await Hotel.findByIdAndUpdate(hotelId, {
    'rating.average': averageRating.toFixed(1),
    'rating.totalReviews': reviews.length
  });
}
