const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  stationName: { type: String, required: true },
  location: { type: String, required: true },
  availableSlots: { type: Number, required: true },
  isWorking: { type: Boolean, default: true }
});

module.exports = mongoose.model('Slot', slotSchema);
