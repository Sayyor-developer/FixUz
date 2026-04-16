import { supabase } from '../../../../services/supabaseClient';
import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import './PostJob.css';

// Kategoriyalar ro'yxati
const CATEGORIES = [
  "🏠 Uy tozalash",
  "📦 Yuk tashish",
  "🌳 Bog'dorchilik",
  "🛠️ Mayda ta'mir",
  "🧹 Kunlik yordamchi",
  "🎨 Bo'yoqchilik",
  "✨ Boshqa ishlar"
];

export default function PostJob() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('+998');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Oddiy validatsiya
    if (title.length < 5) return toast.error("Sarlavha juda qisqa!");
    if (description.length < 10) return toast.error("Batafsil ma'lumot bering!");
    if (phone.length !== 13) return toast.error("Telefon raqami xato!");

    setLoading(true);

    try {
      // Hozirgi foydalanuvchini olish
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        toast.error("Avval tizimga kiring!");
        return navigate('/login');
      }

      const { error } = await supabase.from('jobs').insert([
        {
          client_id: user.id,
          title,
          description,
          category,
          price,
          location,
          phone_contact: phone,
          status: 'open'
        }
      ]);

      if (error) throw error;

      toast.success("E'lon muvaffaqiyatli joylandi!");
      navigate('/'); // Bosh sahifaga qaytish
    } catch (error) {
      toast.error("Xato yuz berdi: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pst-wrapper">
      <form onSubmit={handleSubmit} className="pst-card">
        <h2 className="pst-title">Ish e'lon qilish</h2>
        
        <div className="pst-form-grid">
          <input 
            className="pst-input" 
            placeholder="Ish sarlavhasi (masalan: Uy oqlash)" 
            value={title} 
            onChange={(e) => setTitle(e.target.value)} 
          />

          <select className="pst-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((cat, index) => (
              <option key={index} value={cat}>{cat}</option>
            ))}
          </select>

          <textarea 
            className="pst-textarea" 
            placeholder="Ish haqida batafsil ma'lumot..." 
            value={description} 
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="pst-row">
            <input 
              className="pst-input" 
              placeholder="Narxi (masalan: 200,000 yoki Kelishiladi)" 
              value={price} 
              onChange={(e) => setPrice(e.target.value)} 
            />
            <input 
              className="pst-input" 
              placeholder="Manzil (Tuman, ko'cha)" 
              value={location} 
              onChange={(e) => setLocation(e.target.value)} 
            />
          </div>

          <input 
            className="pst-input" 
            type="text" 
            value={phone} 
            onChange={(e) => setPhone(e.target.value)} 
            maxLength={13}
          />
        </div>

        <button type="submit" className="pst-btn" disabled={loading}>
          {loading ? "Joylanmoqda..." : "E'lonni chiqarish"}
        </button>
      </form>
    </div>
  );
}