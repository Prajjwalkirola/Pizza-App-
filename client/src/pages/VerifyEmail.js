import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await axios.get(`/auth/verify-email/${token}`);
        setStatus('success');
        setMessage(res.data?.message || 'Email verified successfully');
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed');
      }
    };
    verify();
  }, [token]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
        {status === 'verifying' && (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <h1 className="text-xl font-semibold">Verifying your email…</h1>
          </>
        )}

        {status !== 'verifying' && (
          <>
            <h1 className={`text-2xl font-bold mb-2 ${status === 'success' ? 'text-green-600' : 'text-red-600'}`}>{status === 'success' ? 'Success' : 'Oops'}</h1>
            <p className="text-gray-700 mb-6">{message}</p>
            <div className="flex gap-3 justify-center">
              <Link to="/login" className="btn btn-primary">Go to Login</Link>
              <Link to="/" className="btn btn-secondary">Home</Link>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default VerifyEmail;


