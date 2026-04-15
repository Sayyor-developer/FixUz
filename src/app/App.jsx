import React from 'react';
import { Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import './App.css';

// Komponentlar va Sahifalar
import Header from '../shared/components/navigation/header/Header';
import Home from '../features/home/pages/home/Home';
import Login from '../features/auth/pages/login/Login';
import Register from '../features/auth/pages/register/Register';

function App() {
  return (
    <div className="App">
      <ToastContainer position="top-right" autoClose={3000} />
      
      {/* Alohida CSS bilan ishlovchi Header */}
      <Header />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={
            <div style={{ textAlign: 'center', padding: '50px' }}>
              <h2>404 - Sahifa topilmadi</h2>
            </div>
          } />
        </Routes>
      </main>
    </div>
  );
}

export default App;