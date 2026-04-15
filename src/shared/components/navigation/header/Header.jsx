import React from 'react';
import { Link } from 'react-router-dom';
import './Header.css'; // CSS faylini ulash

const Header = () => {
  return (
    <header className="site-header">
      <div className="logo">
        <Link to="/">FixUz</Link>
      </div>
      <nav className="nav-links">
        <Link to="/login" className="login-link">Kirish</Link>
        <Link to="/register" className="register-btn">Ro'yxatdan o'tish</Link>
      </nav>
    </header>
  );
};

export default Header;