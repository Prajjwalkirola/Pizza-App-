import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';

const ResendVerification = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');
    try {
      const res = await axios.post('/auth/resend-verification', { email });
      setMessage(res.data?.message || 'Verification email sent');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to send');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Resend Verification Email</h1>
        <p className="text-gray-600 mb-6">Enter your account email to receive a new verification link.</p>
        <form onSubmit={onSubmit} className="space-y-4">
          <input className="form-input w-full" type="email" placeholder="you@example.com" value={email} onChange={(e)=>setEmail(e.target.value)} required />
          <button disabled={submitting} className="btn btn-primary w-full">{submitting ? 'Sending…' : 'Send Link'}</button>
        </form>
        {message && <p className="mt-4 text-center text-sm text-gray-700">{message}</p>}
      </motion.div>
    </div>
  );
};

export default ResendVerification;


