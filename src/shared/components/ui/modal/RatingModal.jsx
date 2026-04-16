import React, { useState } from 'react';
import { FaStar } from 'react-icons/fa';
import { supabase } from '../../../../services/supabaseClient';
import { toast } from 'react-toastify';
import './RatingModal.css';

const RatingModal = ({ workerId, orderId, profile, onClose, onUpdate }) => {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(null);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) return toast.warning("Iltimos, kamida 1 ta yulduzcha qo'ying!");
    
    setSubmitting(true);
    try {
      // 1. Sharhni saqlash (order_id ishlatamiz)
      const { error: reviewError } = await supabase.from('reviews').insert([
        { 
          worker_id: workerId, 
          client_id: profile.id,
          order_id: orderId, // Agar bazada 'job_id' bo'lsa, buni o'zgartiring
          rating: rating, 
          comment: comment 
        }
      ]);

      if (reviewError) throw reviewError;

      // 2. Ish statusini 'completed' qilish
      const { error: jobError } = await supabase
        .from('jobs')
        .update({ status: 'completed' })
        .eq('id', orderId);

      if (jobError) throw jobError;

      // 3. Ustaga bildirishnoma yuborish
      const { error: notifyError } = await supabase.from('notifications').insert([
        {
          user_id: workerId,
          message: `Mijoz ${profile.full_name} ishni yakunladi va sizni ${rating} ball bilan baholadi. Izoh: "${comment}"`,
          is_read: false,
          job_id: orderId
        }
      ]);

      if (notifyError) console.error("Xabar yuborishda xato:", notifyError.message);

      toast.success("Rahmat! Bahoyingiz usta profiliga yuborildi.");
      if (onUpdate) onUpdate();
      onClose();
      
    } catch (err) {
      toast.error("Xatolik yuz berdi: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="rating-modal-card">
        <h3>Usta ishini baholang</h3>
        <p>Sizning fikringiz usta reytingi uchun muhim</p>
        <div className="stars-interactive-big">
          {[...Array(5)].map((_, i) => {
            const val = i + 1;
            return (
              <FaStar 
                key={i}
                className="star-anim"
                color={val <= (hover || rating) ? "#ffbe00" : "#e2e8f0"}
                onClick={() => setRating(val)}
                onMouseEnter={() => setHover(val)}
                onMouseLeave={() => setHover(null)}
              />
            );
          })}
        </div>
        <textarea 
          placeholder="Fikringizni yozing..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        <div className="modal-actions">
          <button className="cancel-btn" onClick={onClose} disabled={submitting}>Keyinroq</button>
          <button className="submit-rating-btn" onClick={handleSubmit} disabled={submitting}>
            {submitting ? "Yuborilmoqda..." : "Yuborish"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RatingModal;