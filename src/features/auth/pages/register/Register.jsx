import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signUp } from '../../services/authService';
import { toast } from 'react-toastify';
// Professional iconlarni import qilamiz
import { FaEye, FaEyeSlash } from 'react-icons/fa'; 
import './Register.css'; 

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+998');
  const [role, setRole] = useState('client');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const handlePhoneChange = (e) => {
    const value = e.target.value;
    if (/^[0-9+]*$/.test(value) && value.length <= 13) {
      setPhone(value);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!fullName.trim()) {
      return toast.error("Ism-familiyangizni kiriting!");
    }
    
    if (!email.trim() || !email.includes('@')) {
      return toast.error("To'g'ri email manzilini kiriting!");
    }

    if (phone.length !== 13) {
      return toast.error("Telefon raqami 13 ta belgidan iborat bo'lishi shart!");
    }

    if (password.length < 6) {
      return toast.error("Parol kamida 6 ta belgidan iborat bo'lishi shart!");
    }

    setLoading(true);
    try {
      await signUp(email, password, fullName, role, phone);
      toast.success("Muvaffaqiyatli ro'yxatdan o'tdingiz!");
      
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (error) {
      let errorMsg = error.message;
      if (errorMsg.includes("unique") || errorMsg.includes("profiles_pkey")) {
        errorMsg = "Bu email yoki telefon raqami allaqachon ro'yxatdan o'tgan!";
      } else {
        errorMsg = "Bu email yoki telefon raqami allaqachon ro'yxatdan o'tgan!";
      }
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form onSubmit={handleRegister} className="auth-form" autoComplete="off">
        <h2>Ro'yxatdan o'tish</h2>
        
        <div className="input-group">
          <input 
            type="text" 
            placeholder="To'liq ismingiz" 
            value={fullName} 
            onChange={(e) => setFullName(e.target.value)} 
            autoComplete="new-password"
          />
          <input 
            type="email" 
            placeholder="Email manzilingiz" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            autoComplete="off"
            name="user_email_unique"
          />
          
          {/* Parol qismi professional ko'zcha bilan */}
          <div style={{ position: 'relative' }}>
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder="Parol yarating" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              autoComplete="new-password"
              style={{ width: '100%', paddingRight: '40px' }} // Icon uchun joy
            />
            <span 
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                cursor: 'pointer',
                fontSize: '18px',
                color: '#888', // Icon rangini biroz pasaytiramiz
                userSelect: 'none'
              }}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>

          <input 
            type="text" 
            placeholder="Telefon (+998...)" 
            value={phone} 
            onChange={handlePhoneChange} 
            autoComplete="off"
          />
          
          <label style={{ fontSize: '13px', color: '#666', marginBottom: '-5px' }}>
            Sizning rolingiz:
          </label>
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="client">Mijozman</option>
            <option value="worker">Ustaman</option>
          </select>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Yuborilmoqda..." : "Ro'yxatdan o'tish"}
        </button>

        <p>
          Accountingiz bormi? <Link to="/login">Kirish</Link>
        </p>
      </form>
    </div>
  );
}
