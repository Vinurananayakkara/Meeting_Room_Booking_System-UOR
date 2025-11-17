import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  hotel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hotel',
    required: true
  },
  roomNumber: {
    type: String,
    required: [true, 'Room number is required']
  },
  roomType: {
    type: String,
    enum: ['single', 'double', 'twin', 'suite', 'deluxe', 'presidential', 'family'],
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    maxlength: 1000
  },
  images: [{
    url: String,
    caption: String
  }],
  capacity: {
    adults: {
      type: Number,
      required: true,
      min: 1
    },
    children: {
      type: Number,
      default: 0
    }
  },
  bedConfiguration: [{
    type: {
      type: String,
      enum: ['single', 'double', 'queen', 'king', 'sofa-bed']
    },
    count: Number
  }],
  size: {
    value: Number, // in square meters
    unit: {
      type: String,
      default: 'sqm'
    }
  },
  amenities: [{
    name: String,
    icon: String
  }],
  features: [{
    type: String,
    enum: [
      'air-conditioning', 'heating', 'tv', 'mini-bar', 'safe', 
      'balcony', 'sea-view', 'city-view', 'mountain-view',
      'bathtub', 'shower', 'hairdryer', 'toiletries',
      'desk', 'seating-area', 'kitchenette', 'coffee-maker'
    ]
  }],
  pricing: {
    basePrice: {
      type: Number,
      required: true,
      min: 0
    },
    weekendPrice: Number,
    seasonalPrices: [{
      season: String,
      startDate: Date,
      endDate: Date,
      price: Number
    }],
    currency: {
      type: String,
      default: 'USD'
    }
  },
  availability: {
    isAvailable: {
      type: Boolean,
      default: true
    },
    maintenanceMode: {
      type: Boolean,
      default: false
    }
  },
  floor: {
    type: Number
  },
  smokingAllowed: {
    type: Boolean,
    default: false
  },
  petFriendly: {
    type: Boolean,
    default: false
  },
  wheelchairAccessible: {
    type: Boolean,
    default: false
  },
  totalBookings: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Compound index for hotel and room number uniqueness
roomSchema.index({ hotel: 1, roomNumber: 1 }, { unique: true });
roomSchema.index({ hotel: 1, roomType: 1 });

const Room = mongoose.model('Room', roomSchema);

export default Room;
