# 🍕 Pizza Delivery Application

A full-stack pizza delivery application built with React, Node.js, and MongoDB. Features include user authentication, custom pizza creation, payment integration with Razorpay, admin dashboard, and inventory management.

## ✨ Features

### User Features
- **User Authentication**: Complete registration, login, email verification, and password reset
- **Pizza Dashboard**: Browse available pizza varieties with beautiful UI
- **Custom Pizza Creation**: Build your own pizza with 5 base options, 5 sauce options, cheese selection, and multiple toppings
- **Shopping Cart**: Add pizzas to cart and manage quantities
- **Payment Integration**: Secure payment processing with Razorpay
- **Order Tracking**: Real-time order status updates
- **Order History**: View past orders and their details

### Admin Features
- **Admin Dashboard**: Comprehensive overview of orders, revenue, and statistics
- **Order Management**: Update order status (received, in kitchen, sent to delivery, delivered)
- **Inventory Management**: Track stock levels for all ingredients
- **Low Stock Notifications**: Automated email alerts when stock is low
- **User Management**: View and manage user accounts
- **Real-time Updates**: Live order status updates reflected in user dashboard

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Nodemailer** - Email sending
- **Razorpay** - Payment gateway
- **node-cron** - Scheduled tasks

### Frontend
- **React** - UI library
- **React Router** - Navigation
- **Axios** - HTTP client
- **Framer Motion** - Animations
- **React Icons** - Icon library
- **React Hot Toast** - Notifications
- **CSS3** - Styling with custom utilities

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- Razorpay account (for payments)
- Email service (Gmail recommended)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Pizza_Delivery_App
   ```

2. **Install dependencies**
   ```bash
   # Install server dependencies
   npm install
   
   # Install client dependencies
   cd client
   npm install
   cd ..
   ```

3. **Environment Setup**
   ```bash
   # Copy environment example
   cp env.example .env
   
   # Edit .env file with your configuration
   ```

4. **Configure Environment Variables**
   ```env
   MONGODB_URI=mongodb://localhost:27017/pizza_delivery
   JWT_SECRET=your_jwt_secret_key_here_make_it_long_and_secure
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_email_app_password
   RAZORPAY_KEY_ID=rzp_test_your_razorpay_key_id
   RAZORPAY_KEY_SECRET=your_razorpay_secret_key
   PORT=5000
   CLIENT_URL=http://localhost:3000
   ```

5. **Start the application**
   ```bash
   # Development mode (runs both server and client)
   npm run dev
   
   # Or run separately:
   # Terminal 1 - Server
   npm run server
   
   # Terminal 2 - Client
   npm run client
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 📁 Project Structure

```
Pizza_Delivery_App/
├── server/
│   ├── models/
│   │   ├── User.js
│   │   ├── Pizza.js
│   │   ├── Order.js
│   │   └── Inventory.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── pizza.js
│   │   ├── order.js
│   │   ├── admin.js
│   │   └── inventory.js
│   ├── middleware/
│   │   └── auth.js
│   ├── utils/
│   │   └── email.js
│   └── index.js
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── contexts/
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── package.json
└── README.md
```

## 🔧 Configuration

### MongoDB Setup
1. Install MongoDB locally or use MongoDB Atlas
2. Create a database named `pizza_delivery`
3. Update `MONGODB_URI` in your `.env` file

### Email Configuration
1. Enable 2-factor authentication on your Gmail account
2. Generate an app password
3. Update `EMAIL_USER` and `EMAIL_PASS` in your `.env` file

### Razorpay Setup
1. Create a Razorpay account
2. Get your test API keys from the dashboard
3. Update `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in your `.env` file

## 🎯 Key Features Implementation

### Custom Pizza Creation
- Users can select from 5 different pizza bases
- Choose from 5 sauce options
- Select cheese type
- Add multiple vegetable toppings
- Add meat toppings (optional)
- Real-time price calculation

### Payment Integration
- Razorpay checkout integration
- Test mode support for development
- Payment verification and order confirmation
- Automatic inventory updates after successful payment

### Admin Dashboard
- Real-time order statistics
- Revenue tracking
- User management
- Inventory monitoring
- Low stock alerts via email

### Inventory Management
- Track stock levels for all ingredients
- Automatic stock deduction after orders
- Low stock notifications (daily at 9 AM)
- Manual restock functionality
- Supplier information tracking

## 🚀 Deployment

### Backend Deployment
1. Deploy to platforms like Heroku, Railway, or DigitalOcean
2. Set environment variables in your hosting platform
3. Ensure MongoDB connection is accessible

### Frontend Deployment
1. Build the React app: `npm run build`
2. Deploy to platforms like Vercel, Netlify, or GitHub Pages
3. Update API endpoints for production

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the code comments

## 🎉 Acknowledgments

- React team for the amazing framework
- MongoDB for the database
- Razorpay for payment integration
- All open-source contributors

---

**Happy Coding! 🍕✨** 