const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  bookingId:     { type: String, required: true, unique: true },
  phone:         { type: String, required: true },
  stationName:   { type: String, required: true },
  location:      { type: String, required: true },
  slotNumber:    { type: Number, required: true },
  vehicleNumber: { type: String, required: true },
  userName:      { type: String, required: true },
  arrivalTime:   { type: String, required: true },
  // Status: Pending | Confirmed | Completed | Cancelled
  // Updates are BLOCKED if status is Completed or Cancelled
  status:        { type: String, enum: ['Pending','Confirmed','Completed','Cancelled'], default: 'Pending' }
});

module.exports = mongoose.model('Booking', bookingSchema);
