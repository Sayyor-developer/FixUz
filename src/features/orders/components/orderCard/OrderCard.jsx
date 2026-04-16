import React from 'react';
import './OrderCard.css';
import { FaMapMarkerAlt, FaMoneyBillWave, FaPhoneAlt } from 'react-icons/fa';

export default function OrderCard({ order }) {
  // Sana formatini chiroyli qilamiz
  const date = order.created_at ? new Date(order.created_at).toLocaleDateString('uz-UZ') : '';

  return (
    <div className="ord-card">
      <div className="ord-header">
        <span className="ord-category">{order.category}</span>
        <span className="ord-date">{date}</span>
      </div>
      
      <h3 className="ord-title">{order.title}</h3>
      <p className="ord-desc">{order.description}</p>
      
      <div className="ord-details">
        <div className="ord-info-row">
          <FaMapMarkerAlt className="ord-icon" />
          <span>{order.location}</span>
        </div>
        <div className="ord-info-row">
          <FaMoneyBillWave className="ord-icon" />
          <span className="ord-price">{order.price} so'm</span>
        </div>
      </div>

      <a href={`tel:${order.phone_contact}`} className="ord-btn">
        <FaPhoneAlt /> Bog'lanish
      </a>
    </div>
  );
}