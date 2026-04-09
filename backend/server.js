const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const path = require('path');
const Booking = require('./models/Booking');

const app = express();
const PORT = 5000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(session({
  secret: 'ev_session_secret_2025',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false }
}));

// Serve frontend static files
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ─── MongoDB ───────────────────────────────────────────────────────────────────
mongoose.connect('mongodb://localhost:27017/ev_charging')
  .then(() => {
    console.log('✅ Connected to local MongoDB');
    seedDatabase();
  })
  .catch(err => console.log('❌ Failed to connect to MongoDB', err));

// ─── Seed sample records ────────────────────────────────────────────────────────
async function seedDatabase() {
  const count = await Booking.countDocuments();
  if (count === 0) {
    await Booking.insertMany([
      { bookingId: 'BK001', phone: '9876543210', stationName: 'VIT Main Gate Plug', location: 'Gate 1, VIT Vellore', slotNumber: 1, vehicleNumber: 'TN07AB1234', userName: 'Rahul Kumar Amar', arrivalTime: '10:00 AM', status: 'Pending' },
      { bookingId: 'BK002', phone: '9123456780', stationName: 'Hexagon Hub EV',      location: 'Hexagon Canteen, VIT', slotNumber: 2, vehicleNumber: 'TN09CD5678', userName: 'Priya Singh',      arrivalTime: '11:30 AM', status: 'Confirmed' },
      { bookingId: 'BK003', phone: '9000011111', stationName: "Men's Hostel FastCharge", location: 'L-Block, VIT', slotNumber: 3, vehicleNumber: 'TN06EF9012', userName: 'Arjun Mehta',    arrivalTime: '02:00 PM', status: 'Completed' },
      { bookingId: 'BK004', phone: '9888877770', stationName: 'VIT Main Gate Plug', location: 'Gate 1, VIT Vellore', slotNumber: 4, vehicleNumber: 'TN12GH3456', userName: 'Sneha Rajan',    arrivalTime: '04:00 PM', status: 'Cancelled' }
    ]);
    console.log('🗄️  Database seeded with 4 sample bookings!');
  }
}

// ─── Routes ────────────────────────────────────────────────────────────────────

// GET /api/search?bookingId=&phone=
// Server-side validation: both fields required, booking must exist
app.get('/api/search', async (req, res) => {
  try {
    const { bookingId, phone } = req.query;

    // Server-side validation using exception handling
    if (!bookingId || !phone) {
      return res.status(400).json({ success: false, error: 'Both Booking ID and Phone Number are required.' });
    }
    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({ success: false, error: 'Phone number must be exactly 10 digits.' });
    }

    const booking = await Booking.findOne({ bookingId: bookingId.trim(), phone: phone.trim() });

    if (!booking) {
      return res.status(404).json({ success: false, error: 'No record found. Please check your Booking ID and Phone Number.' });
    }

    // Store found record in session (cookie-based)
    req.session.lastSearch = { bookingId, phone };
    res.json({ success: true, booking });

  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error: ' + err.message });
  }
});

// PUT /api/update/:bookingId
// Business rules: cannot update if status is Completed or Cancelled
// Only vehicleNumber and arrivalTime are editable
app.put('/api/update/:bookingId', async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { vehicleNumber, arrivalTime } = req.body;

    // Server-side validation
    if (!vehicleNumber || !arrivalTime) {
      return res.status(400).json({ success: false, error: 'Vehicle Number and Arrival Time are required.' });
    }
    if (!/^[A-Z]{2}\d{2}[A-Z]{2}\d{4}$/.test(vehicleNumber)) {
      return res.status(400).json({ success: false, error: 'Invalid vehicle number format. Example: TN07AB1234' });
    }

    const booking = await Booking.findOne({ bookingId });
    if (!booking) {
      return res.status(404).json({ success: false, error: 'Booking not found.' });
    }

    // Business rule: block update if status is Completed or Cancelled
    if (booking.status === 'Completed' || booking.status === 'Cancelled') {
      return res.status(403).json({
        success: false,
        error: `Update not permitted. Booking status is "${booking.status}". Only Pending or Confirmed bookings can be updated.`
      });
    }

    // Apply only permitted field updates
    booking.vehicleNumber = vehicleNumber;
    booking.arrivalTime = arrivalTime;
    await booking.save();

    res.json({ success: true, message: 'Booking updated successfully!', booking });

  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error: ' + err.message });
  }
});

// GET /api/bookings — all bookings (home display)
app.get('/api/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find({}, '-__v');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
