import React, { useState, useEffect, useCallback } from 'react';
import { 
  FaStar, FaStarHalfAlt, FaRegStar, 
  FaCheckCircle, FaQuoteLeft, FaUserCircle, 
  FaPhoneAlt, FaMapMarkerAlt, FaClipboardList, FaBell 
} from 'react-icons/fa';
import { supabase } from '../../../services/supabaseClient'; 
import { toast } from 'react-toastify';
import './WorkerDashboard.css';

const WorkerDashboard = ({ profile }) => {
  const [stats, setStats] = useState({
    rating: 0,
    reviewsCount: 0,
    completedJobs: 0
  });
  const [reviews, setReviews] = useState([]);
  const [myActiveJobs, setMyActiveJobs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWorkerData = useCallback(async () => {
    if (!profile?.id) return;
    
    try {
      setLoading(true);

      // 1. Sharhlar va Reyting
      const { data: reviewsData, error: revError } = await supabase
        .from('reviews')
        .select(`
          id, rating, comment, created_at,
          client:profiles!client_id (full_name, phone)
        `)
        .eq('worker_id', profile.id)
        .order('created_at', { ascending: false });

      if (revError) console.error("Reviews error:", revError.message);
      else setReviews(reviewsData || []);

      // 2. Bildirishnomalar (Reyting haqida xabar)
      const { data: notesData } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false });
      
      setNotifications(notesData || []);

      // 3. Aktiv ishlar
      const { data: activeJobs } = await supabase
        .from('jobs')
        .select(`*, client:profiles!client_id (full_name, phone)`)
        .eq('worker_id', profile.id)
        .eq('status', 'in_progress');

      setMyActiveJobs(activeJobs || []);

      // 4. Statistika hisoblash
      if (reviewsData && reviewsData.length > 0) {
        const total = reviewsData.reduce((acc, curr) => acc + curr.rating, 0);
        setStats(prev => ({
          ...prev,
          rating: total / reviewsData.length,
          reviewsCount: reviewsData.length
        }));
      }

      const { count } = await supabase
        .from('jobs')
        .select('*', { count: 'exact', head: true })
        .eq('worker_id', profile.id)
        .eq('status', 'completed');

      setStats(prev => ({ ...prev, completedJobs: count || 0 }));

    } catch (err) {
      console.error("Dashboard error:", err.message);
      toast.error("Ma'lumotlarni yuklashda xatolik");
    } finally {
      setLoading(false);
    }
  }, [profile?.id]);

  useEffect(() => {
    fetchWorkerData();
  }, [fetchWorkerData]);

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= Math.floor(rating)) stars.push(<FaStar key={i} className="gold-star" />);
      else if (i === Math.ceil(rating) && rating % 1 !== 0) stars.push(<FaStarHalfAlt key={i} className="gold-star" />);
      else stars.push(<FaRegStar key={i} className="gray-star" />);
    }
    return stars;
  };

  if (loading) return <div className="loading-state">Ma'lumotlar yuklanmoqda...</div>;

  return (
    <div className="worker-dashboard">
      <h2 className="dash-title">Usta Boshqaruv Paneli</h2>
      
      {/* YANGI: USTAGA BILDIRISHNOMALAR */}
      {notifications.length > 0 && (
        <div className="worker-notifications">
          <div className="section-header"><FaBell /> <h3>Bildirishnomalar</h3></div>
          <div className="notes-list-worker">
            {notifications.map(n => (
              <div key={n.id} className="note-card-worker">
                <p>{n.message}</p>
                <span>{new Date(n.created_at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STATISTIKA */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-info">
            <h3>{stats.rating > 0 ? stats.rating.toFixed(1) : "0.0"}</h3>
            <div className="stars-row">{renderStars(stats.rating)}</div>
            <p>{stats.reviewsCount} ta sharh</p>
          </div>
          <div className="stat-icon-box rating-bg"><FaStar /></div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <h3>{stats.completedJobs}</h3>
            <p>Bajarilgan ishlar</p>
          </div>
          <div className="stat-icon-box jobs-bg"><FaCheckCircle /></div>
        </div>
      </div>

      {/* BAND QILINGAN ISHLAR */}
      <div className="active-jobs-section">
        <div className="section-header">
           <FaClipboardList /> <h3>Hozirgi ishlaringiz</h3>
        </div>
        {myActiveJobs.length > 0 ? (
          <div className="active-jobs-list">
            {myActiveJobs.map(job => (
              <div key={job.id} className="active-job-item">
                <div className="job-main-info">
                  <h4>{job.title}</h4>
                  <p><FaMapMarkerAlt /> {job.location || 'Manzil yo\'q'}</p>
                  <div className="client-contact">
                    <span><FaUserCircle /> {job.client?.full_name || 'Mijoz'}</span>
                    <a href={`tel:${job.client?.phone}`} className="call-btn"><FaPhoneAlt /> {job.client?.phone}</a>
                  </div>
                </div>
                <div className="job-status-badge">Jarayonda</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state-card">Aktiv ishlaringiz yo'q.</div>
        )}
      </div>

      {/* SHARHLAR */}
      <div className="reviews-section">
        <div className="section-header">
          <FaQuoteLeft /> <h3>Mijozlar fikri</h3>
        </div>
        {reviews.length > 0 ? (
          <div className="reviews-list">
            {reviews.map((rev) => (
              <div key={rev.id} className="review-item">
                <div className="review-user">
                  <FaUserCircle className="user-avatar" />
                  <div className="user-meta">
                    <strong>{rev.client?.full_name}</strong>
                    <span>{new Date(rev.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <p className="review-text">"{rev.comment}"</p>
                <div className="stars-row">{renderStars(rev.rating)}</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-reviews">Sharhlar hali yo'q.</p>
        )}
      </div>
    </div>
  );
};

export default WorkerDashboard;