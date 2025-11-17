import Reservation from '../models/Reservation.model.js';
import Hotel from '../models/Hotel.model.js';
import Room from '../models/Room.model.js';
import User from '../models/User.model.js';
import Review from '../models/Review.model.js';

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private/Admin
export const getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Total counts
    const totalHotels = await Hotel.countDocuments({ isActive: true });
    const totalRooms = await Room.countDocuments({ 'availability.isAvailable': true });
    const totalUsers = await User.countDocuments();
    const totalReservations = await Reservation.countDocuments();

    // Today's stats
    const todayCheckIns = await Reservation.countDocuments({
      checkInDate: { $gte: today, $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) },
      status: { $in: ['confirmed', 'checked-in'] }
    });

    const todayCheckOuts = await Reservation.countDocuments({
      checkOutDate: { $gte: today, $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) },
      status: 'checked-in'
    });

    // Current occupancy
    const currentOccupied = await Reservation.countDocuments({
      status: 'checked-in'
    });

    const occupancyRate = totalRooms > 0 ? ((currentOccupied / totalRooms) * 100).toFixed(2) : 0;

    // Revenue stats (last 30 days)
    const revenueData = await Reservation.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo },
          paymentStatus: 'paid'
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$pricing.totalAmount' },
          count: { $sum: 1 }
        }
      }
    ]);

    const revenue = revenueData.length > 0 ? revenueData[0].totalRevenue : 0;
    const paidReservations = revenueData.length > 0 ? revenueData[0].count : 0;

    // Pending reservations
    const pendingReservations = await Reservation.countDocuments({
      status: 'pending'
    });

    // Recent reviews
    const recentReviews = await Review.find()
      .populate('user', 'firstName lastName')
      .populate('hotel', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        overview: {
          totalHotels,
          totalRooms,
          totalUsers,
          totalReservations
        },
        today: {
          checkIns: todayCheckIns,
          checkOuts: todayCheckOuts
        },
        occupancy: {
          occupied: currentOccupied,
          available: totalRooms - currentOccupied,
          rate: occupancyRate
        },
        revenue: {
          last30Days: revenue,
          paidReservations
        },
        pending: {
          reservations: pendingReservations
        },
        recentReviews
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recent reservations
// @route   GET /api/dashboard/recent-reservations
// @access  Private/Admin
export const getRecentReservations = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const reservations = await Reservation.find()
      .populate('user', 'firstName lastName email')
      .populate('hotel', 'name')
      .populate('room', 'roomNumber roomType')
      .sort({ createdAt: -1 })
      .limit(limit);

    res.json({
      success: true,
      count: reservations.length,
      data: reservations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get revenue statistics
// @route   GET /api/dashboard/revenue
// @access  Private/Admin
export const getRevenueStats = async (req, res, next) => {
  try {
    const { period = 'month' } = req.query;
    
    let startDate = new Date();
    if (period === 'week') {
      startDate.setDate(startDate.getDate() - 7);
    } else if (period === 'month') {
      startDate.setMonth(startDate.getMonth() - 1);
    } else if (period === 'year') {
      startDate.setFullYear(startDate.getFullYear() - 1);
    }

    const revenueByDay = await Reservation.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          paymentStatus: 'paid'
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          revenue: { $sum: '$pricing.totalAmount' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    const totalRevenue = revenueByDay.reduce((sum, day) => sum + day.revenue, 0);
    const totalBookings = revenueByDay.reduce((sum, day) => sum + day.count, 0);

    res.json({
      success: true,
      data: {
        period,
        totalRevenue,
        totalBookings,
        averageBookingValue: totalBookings > 0 ? (totalRevenue / totalBookings).toFixed(2) : 0,
        dailyBreakdown: revenueByDay
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get occupancy statistics
// @route   GET /api/dashboard/occupancy
// @access  Private/Admin
export const getOccupancyStats = async (req, res, next) => {
  try {
    const hotels = await Hotel.find({ isActive: true });
    
    const occupancyData = await Promise.all(
      hotels.map(async (hotel) => {
        const totalRooms = await Room.countDocuments({
          hotel: hotel._id,
          'availability.isAvailable': true
        });

        const occupiedRooms = await Reservation.countDocuments({
          hotel: hotel._id,
          status: 'checked-in'
        });

        const occupancyRate = totalRooms > 0 ? ((occupiedRooms / totalRooms) * 100).toFixed(2) : 0;

        return {
          hotelId: hotel._id,
          hotelName: hotel.name,
          totalRooms,
          occupiedRooms,
          availableRooms: totalRooms - occupiedRooms,
          occupancyRate
        };
      })
    );

    res.json({
      success: true,
      data: occupancyData
    });
  } catch (error) {
    next(error);
  }
};
