import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { FaPizzaSlice, FaUser, FaSignOutAlt, FaBars, FaTimes, FaShoppingCart } from 'react-icons/fa';

const Navbar = () => {
	const { user, logout, isAdmin } = useAuth();
	const navigate = useNavigate();
	const location = useLocation();
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const [cartItemCount, setCartItemCount] = useState(0);

	// Get cart item count
	useEffect(() => {
    try {
      const raw = localStorage.getItem('cart');
      const cartItems = raw ? JSON.parse(raw) : [];
      const count = Array.isArray(cartItems)
        ? cartItems.reduce((total, item) => total + (item?.quantity || 0), 0)
        : 0;
      setCartItemCount(count);
    } catch {
      setCartItemCount(0);
    }
	}, [location.pathname]);

  const handleLogout = () => {
    const savedKeys = ['deliveryAddress'];
    const saved = {};
    savedKeys.forEach(k => {
      const v = localStorage.getItem(k);
      if (v !== null) saved[k] = v;
    });
    localStorage.clear();
    Object.entries(saved).forEach(([k, v]) => localStorage.setItem(k, v));
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

	const isActive = (path) => location.pathname === path;

	const navItems = [
		{ path: '/', label: 'Home', show: true },
		{ path: '/menu', label: 'Menu', show: true },
		{ path: '/dashboard', label: 'Dashboard', show: user },
		{ path: '/custom-pizza', label: 'Custom Pizza', show: user },
		{ path: '/orders', label: 'My Orders', show: user },
		{ path: '/admin', label: 'Admin Panel', show: isAdmin },
	];

	return (
		<nav className="navbar">
			<div className="navbar-inner">
				{/* Logo */}
				<Link to="/" className="brand">
					<motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.5 }}>
						<FaPizzaSlice className="text-primary" style={{ fontSize: 28 }} />
					</motion.div>
					<span className="brand-title">Pizza Delivery</span>
				</Link>

				{/* Desktop Navigation */}
				<div className="nav-links desktop-only">
					{navItems.map((item) => (
						item.show && (
							<Link
								key={item.path}
								to={item.path}
								className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
							>
								{item.label}
							</Link>
						)
					))}
				</div>

				{/* User Menu */}
				<div className="desktop-only" style={{ alignItems: 'center', gap: 16 }}>
					{user ? (
						<div style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
							<Link to="/cart" className="cart-button" aria-label="Cart">
								<FaShoppingCart style={{ fontSize: 18 }} />
								{cartItemCount > 0 && <span className="badge">{cartItemCount}</span>}
							</Link>
							<div className="user-chip">
								<FaUser style={{ fontSize: 14 }} />
								<span>{user.name}</span>
							</div>
							<button onClick={handleLogout} className="icon-btn">
								<FaSignOutAlt />
								<span>Logout</span>
							</button>
						</div>
					) : (
						<div style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
							<Link to="/login" className="nav-link">Login</Link>
							<Link to="/register" className="nav-link active" style={{ color: '#fff', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>Register</Link>
						</div>
					)}
				</div>

				{/* Mobile menu button */}
				<div className="mobile-only">
					<button onClick={() => setIsMenuOpen(!isMenuOpen)} className="icon-btn" aria-label="Menu">
						{isMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
					</button>
				</div>
			</div>

			{/* Mobile Navigation */}
			{isMenuOpen && (
				<div className="mobile-menu">
					<div className="mobile-menu-inner">
						{navItems.map((item) => (
							item.show && (
								<Link
									key={item.path}
									to={item.path}
									onClick={() => setIsMenuOpen(false)}
									className={`mobile-menu-link ${isActive(item.path) ? 'active' : ''}`}
								>
									{item.label}
								</Link>
							)
						))}

						{user ? (
							<div style={{ borderTop: '1px solid #e5e7eb', marginTop: 12, paddingTop: 12 }}>
								<Link to="/cart" onClick={() => setIsMenuOpen(false)} className="mobile-menu-link" style={{ display: 'flex', justifyContent: 'space-between' }}>
									<span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
										<FaShoppingCart /> Cart
									</span>
									{cartItemCount > 0 && <span className="badge" style={{ position: 'static' }}>{cartItemCount}</span>}
								</Link>
								<div className="user-chip" style={{ marginTop: 8 }}>
									<FaUser /> Welcome, {user.name}
								</div>
								<button onClick={handleLogout} className="mobile-menu-link" style={{ textAlign: 'left' }}>
									<FaSignOutAlt /> Logout
								</button>
							</div>
						) : (
							<div style={{ borderTop: '1px solid #e5e7eb', marginTop: 12, paddingTop: 12 }}>
								<Link to="/login" onClick={() => setIsMenuOpen(false)} className="mobile-menu-link">Login</Link>
								<Link to="/register" onClick={() => setIsMenuOpen(false)} className="mobile-menu-link" style={{ color: '#fff', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>Register</Link>
							</div>
						)}
					</div>
				</div>
			)}
		</nav>
	);
};

export default Navbar; 