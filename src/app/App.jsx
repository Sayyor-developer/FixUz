import React, { useState, useEffect, useCallback } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { supabase } from '../services/supabaseClient'; 
import 'react-toastify/dist/ReactToastify.css';

import './App.css';

// Komponentlar va Sahifalar
import Header from '../shared/components/navigation/header/Header';
import Home from '../features/home/pages/home/Home';
import Login from '../features/auth/pages/login/Login';
import Register from '../features/auth/pages/register/Register';
import PostJob from '../features/orders/pages/postjob/PostJob';
import Profile from '../features/profil/pages/Profile';
import FindJobs from '../features/workers/pages/FindJobs'; 

function App() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // 1. Profilni yuklash funksiyasi (useCallback bilan optimallashgan)
  const fetchProfile = useCallback(async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (err) {
      console.error("Profilni yuklashda xatolik:", err.message);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. Auth holatini kuzatish
  useEffect(() => {
    // Sayt yuklanganda joriy sessionni tekshirish
    const initAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        await fetchProfile(session.user.id);
      } else {
        setLoading(false);
      }
    };

    initAuth();

    // Login yoki Logout bo'lganda avtomat ishlash
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  // Yuklanish jarayoni (Spinner yoki oddiy matn)
  if (loading) {
    return (
      <div className="app-loader">
        <div className="spinner"></div>
        <p>Yuklanmoqda...</p>
      </div>
    );
  }

  return (
    <div className="App">
      {/* Bildirishnomalar uchun */}
      <ToastContainer 
        position="top-right" 
        autoClose={3000} 
        hideProgressBar={false} 
        newestOnTop 
        closeOnClick 
        pauseOnHover 
      />
      
      {/* Headerga profile uzatamiz, u yerda usta/mijozligiga qarab menyular chiqadi */}
      <Header profile={profile} />

      <main className="main-content">
        <Routes>
          {/* Asosiy sahifa - ishlarni ko'radi */}
          <Route path="/" element={<Home profile={profile} />} />
          
          {/* Auth sahifalari */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Mijoz ish joylashi uchun */}
          <Route path="/post-job" element={<PostJob profile={profile} />} />
          
          {/* Shaxsiy profil sahifasi */}
          <Route path="/profile" element={<Profile profile={profile} />} />
          
          {/* Ustalar uchun barcha mavjud ishlar */}
          <Route path="/find-jobs" element={<FindJobs profile={profile} />} />

          {/* 404 - Topilmadi sahifasi */}
          <Route path="*" element={
            <div className="not-found">
              <h2>404 - Sahifa topilmadi</h2>
              <p>Afsuski, siz qidirayotgan sahifa mavjud emas.</p>
            </div>
          } />
        </Routes>
      </main>

      {/* Footer ixtiyoriy */}
    </div>
  );
}

export default App;