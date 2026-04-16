import React from 'react';
import { FaExclamationTriangle } from 'react-icons/fa';
import './DeleteConfirmModal.css';

const DeleteConfirmModal = ({ isOpen, onClose, onConfirm, title }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="delete-modal-card">
        <div className="warning-icon-circle">
          <FaExclamationTriangle />
        </div>
        <h3>E'lonni o'chirasizmi?</h3>
        <p><strong>"{title}"</strong> nomli e'lonni o'chirmoqchisiz. Bu amalni ortga qaytarib bo'lmaydi!</p>
        <div className="delete-modal-actions">
          <button className="cancel-btn-alt" onClick={onClose}>Bekor qilish</button>
          <button className="confirm-delete-btn" onClick={onConfirm}>Ha, o'chirilsin</button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;