import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signIn } from '../../services/authService';
import { toast } from 'react-toastify';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return toast.error("To'g'ri email kiriting!");
    if (password.length < 6) return toast.error("Parol kamida 6 ta belgi bo'lsin!");

    setLoading(true);
    try {
      await signIn(email, password);
      toast.success("Xush kelibsiz!");
      navigate('/');
    } catch (error) {
      toast.error("Email yoki parol xato!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lgn-wrapper">
      {/* autoComplete="off" va name="loginForm" brauzerni chalg'itadi */}
      <form onSubmit={handleLogin} className="lgn-card" autoComplete="off" name="no-fill-login">
        <h2 className="lgn-title">Tizimga kirish</h2>
        
        <div className="lgn-field-container">
          <input 
            className="lgn-input"
            type="email" 
            placeholder="Email manzilingiz" 
            value={email}
            onChange={(e) => setEmail(e.target.value)} 
            /* Mana shu qismlar avtomatik to'ldirishni to'xtatishga yordam beradi */
            name="lgn_user_email_secure" 
            id="lgn_user_email_secure"
            autoComplete="one-time-code" 
          />
          
          <div className="lgn-pass-row">
            <input 
              className="lgn-input"
              type={showPassword ? "text" : "password"} 
              placeholder="Parolingiz" 
              value={password}
              onChange={(e) => setPassword(e.target.value)} 
              /* Brauzer bu yangi parol deb o'ylashi uchun */
              name="lgn_user_password_secure"
              id="lgn_user_password_secure"
              autoComplete="new-password"
            />
            <span className="lgn-eye" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>
        </div>

        <button type="submit" className="lgn-submit-btn" disabled={loading}>
          {loading ? "Kirilmoqda..." : "Kirish"}
        </button>
        
        <p className="lgn-footer-text">
          Accountingiz yo'qmi? <Link to="/register" className="lgn-link">Ro'yxatdan o'tish</Link>
        </p>
      </form>
    </div>
  );
}