import React, { useEffect } from 'react';
import './Modal.css';

const Modal = ({ isOpen, onClose, children }) => {
  // Modal ochiqligida orqa fon skroll bo'lmasligi uchun
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="mdl-overlay" onClick={onClose}>
      <div className="mdl-content" onClick={(e) => e.stopPropagation()}>
        <button className="mdl-close-x" onClick={onClose}>&times;</button>
        {children}
      </div>
    </div>
  );
};

export default Modal;