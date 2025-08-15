import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';

const EventBooking = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    eventType: 'birthday',
    date: '',
    guests: 20,
    address: '',
    notes: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.post('/event/book', form);
      toast.success('Booking request submitted! We will contact you soon.');
      setForm({ name: '', email: '', phone: '', eventType: 'birthday', date: '', guests: 20, address: '', notes: '' });
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to submit request';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Book Catering / Party</h1>
          <p className="text-gray-600 mb-6">Planning a birthday, office party or event? Tell us the details and we’ll handle the food.</p>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Name</label>
              <input name="name" value={form.name} onChange={handleChange} required className="form-input" />
            </div>
            <div>
              <label className="form-label">Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required className="form-input" />
            </div>
            <div>
              <label className="form-label">Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} required className="form-input" />
            </div>
            <div>
              <label className="form-label">Event Type</label>
              <select name="eventType" value={form.eventType} onChange={handleChange} className="form-input">
                <option value="birthday">Birthday Party</option>
                <option value="party">Party</option>
                <option value="corporate">Corporate</option>
                <option value="catering">Catering</option>
                <option value="kids_party">Kids Party</option>
                <option value="anniversary">Anniversary</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="form-label">Date</label>
              <input type="date" name="date" value={form.date} onChange={handleChange} required className="form-input" />
            </div>
            <div>
              <label className="form-label">Guests</label>
              <input type="number" min="1" name="guests" value={form.guests} onChange={handleChange} required className="form-input" />
            </div>
            <div className="md:col-span-2">
              <label className="form-label">Address</label>
              <textarea name="address" value={form.address} onChange={handleChange} required rows="2" className="form-input" />
            </div>
            <div className="md:col-span-2">
              <label className="form-label">Notes</label>
              <textarea name="notes" value={form.notes} onChange={handleChange} rows="3" className="form-input" placeholder="Any special requests or menu preferences" />
            </div>
            <div className="md:col-span-2 text-right">
              <button disabled={submitting} className="btn btn-primary">
                {submitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default EventBooking;


