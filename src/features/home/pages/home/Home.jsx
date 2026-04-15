import React from 'react';
import { useCategories } from '../../hooks/useCategories';
import './home.css'; // CSS faylni uladik

export default function Home() {
  const { categories, loading } = useCategories();

  if (loading) return <div className="loading">Yuklanmoqda...</div>;

  return (
    <div className="home-container">
      <h1 className="home-title">Qanday xizmat kerak?</h1>
      
      <div className="categories-grid">
        {categories.map((cat) => (
          <div key={cat.id} className="category-card">
            <div className="category-icon">{cat.icon}</div>
            <div className="category-name">{cat.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}