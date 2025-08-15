const express = require('express');
const EventBooking = require('../models/EventBooking');
const { sendEmail } = require('../utils/email');

const router = express.Router();

// Public: Create an event booking request
router.post('/book', async (req, res) => {
  try {
    const { name, email, phone, eventType, date, guests, address, notes } = req.body;

    if (!name || !email || !phone || !eventType || !date || !guests || !address) {
      return res.status(400).json({ message: 'All required fields must be provided' });
    }

    const booking = await EventBooking.create({
      name,
      email,
      phone,
      eventType,
      date,
      guests,
      address,
      notes: notes || ''
    });

    // Send confirmation emails (best-effort)
    try {
      await sendEmail(
        email,
        'We received your event booking request',
        `Thanks ${name}, your ${eventType} request for ${new Date(date).toDateString()} has been received. We will contact you shortly.`
      );

      if (process.env.EMAIL_USER) {
        await sendEmail(
          process.env.EMAIL_USER,
          'New Event Booking Request',
          `New booking from ${name} (${email}, ${phone}) for ${eventType} on ${new Date(date).toDateString()} for ${guests} guests. Address: ${address}. Notes: ${notes || '—'}`
        );
      }
    } catch (e) {
      // continue without failing the request
      console.log('Email notification failed for event booking');
    }

    res.status(201).json({ message: 'Booking request submitted', booking });
  } catch (error) {
    console.error('Event booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;


