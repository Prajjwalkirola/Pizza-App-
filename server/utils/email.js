const nodemailer = require('nodemailer');

// Create transporter (pooled with timeouts to avoid hanging the app)
let transporter = null;
try {
  transporter = nodemailer.createTransport({
    service: 'gmail',
    pool: true,
    maxConnections: 2,
    maxMessages: 50,
    rateDelta: 1000,
    rateLimit: 5,
    connectionTimeout: 8000,
    socketTimeout: 8000,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
} catch (e) {
  console.log('Email transporter init failed:', e?.message || e);
}

// Send email function
const sendEmail = async (to, subject, text, html = null) => {
  if (process.env.DISABLE_EMAILS === 'true') {
    console.log('Email suppressed (DISABLE_EMAILS=true):', subject, '->', to);
    return null;
  }
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject,
      text,
      html: html || text
    };

    if (!transporter) {
      throw new Error('Email transporter not configured');
    }

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Email sending error:', error);
    throw error;
  }
};

// Send low stock notification
const sendLowStockNotification = async (adminEmail, inventoryItems) => {
  const subject = 'Low Stock Alert - Pizza Delivery';
  const html = `
    <h2>Low Stock Alert</h2>
    <p>The following items are running low on stock:</p>
    <ul>
      ${inventoryItems.map(item => `
        <li><strong>${item.name}</strong> (${item.category}): ${item.currentStock} ${item.unit} remaining</li>
      `).join('')}
    </ul>
    <p>Please restock these items to avoid running out of inventory.</p>
  `;

  return sendEmail(adminEmail, subject, '', html);
};

// Send order confirmation
const sendOrderConfirmation = async (userEmail, orderDetails) => {
  const subject = 'Order Confirmation - Pizza Delivery';
  const html = `
    <h2>Order Confirmation</h2>
    <p>Thank you for your order! Here are the details:</p>
    <p><strong>Order ID:</strong> ${orderDetails._id}</p>
    <p><strong>Total Amount:</strong> ₹${orderDetails.totalAmount}</p>
    <p><strong>Status:</strong> ${orderDetails.status}</p>
    <p>We'll notify you when your order is ready for delivery.</p>
  `;

  return sendEmail(userEmail, subject, '', html);
};

// Send order status update
const sendOrderStatusUpdate = async (userEmail, orderId, status) => {
  const subject = 'Order Status Update - Pizza Delivery';
  const html = `
    <h2>Order Status Update</h2>
    <p>Your order (ID: ${orderId}) status has been updated to: <strong>${status}</strong></p>
    <p>Thank you for choosing our pizza delivery service!</p>
  `;

  return sendEmail(userEmail, subject, '', html);
};

module.exports = {
  sendEmail,
  sendLowStockNotification,
  sendOrderConfirmation,
  sendOrderStatusUpdate
}; 