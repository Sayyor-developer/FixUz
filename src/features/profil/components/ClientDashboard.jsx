import React, { useState, useEffect, useCallback } from 'react';
import { 
    FaPlus, FaClipboardList, FaCheckCircle, 
    FaUserAlt, FaPhoneAlt, FaBell, FaTrashAlt 
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../services/supabaseClient';
import RatingModal from '../../../shared/components/ui/modal/RatingModal';
import DeleteConfirmModal from '../../../shared/components/ui/modal/DeleteConfirmModal';
import { toast } from 'react-toastify';
import './ClientDashboard.css';

const ClientDashboard = ({ profile }) => {
    const navigate = useNavigate();
    
    // State-lar
    const [isRatingOpen, setIsRatingOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [myJobs, setMyJobs] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [loading, setLoading] = useState(true);

    // 1. Bildirishnomalarni yuklash (O'chirmasdan saqlaydi)
    const fetchNotifications = useCallback(async () => {
        if (!profile?.id) return;
        try {
            const { data, error } = await supabase
                .from('notifications')
                .select('*')
                .eq('user_id', profile.id)
                .order('created_at', { ascending: false });
            
            if (!error) {
                setNotifications(data || []);
            }
        } catch (err) {
            console.error("Bildirishnoma yuklashda xato:", err);
        }
    }, [profile?.id]);

    // 2. Mijozning e'lonlarini yuklash
    const fetchMyJobs = useCallback(async () => {
        if (!profile?.id) return;
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('jobs')
                .select(`
                    *,
                    worker:profiles!worker_id (id, full_name, phone)
                `)
                .eq('client_id', profile.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setMyJobs(data || []);
            
            // Xabarlarni ham yangilab qo'yamiz
            await fetchNotifications();
        } catch (err) {
            console.error("Xatolik:", err.message);
            toast.error("Ma'lumotlarni yuklashda xatolik yuz berdi");
        } finally {
            setLoading(false);
        }
    }, [profile?.id, fetchNotifications]);

    // Effekt: Sahifa yuklanganda ma'lumotlarni olish
    useEffect(() => {
        fetchMyJobs();
    }, [fetchMyJobs]);

    // 3. O'chirish modalini ochish
    const handleOpenDelete = (job) => {
        setSelectedJob(job);
        setIsDeleteOpen(true);
    };

    // 4. O'chirishni tasdiqlash (SQL CASCADE ishlashi shart)
    const confirmDelete = async () => {
        if (!selectedJob) return;
        try {
            const { error } = await supabase
                .from('jobs')
                .delete()
                .eq('id', selectedJob.id);

            if (error) throw error;

            toast.success("E'lon muvaffaqiyatli o'chirildi");
            setIsDeleteOpen(false);
            fetchMyJobs(); // Ro'yxatni yangilash
        } catch (err) {
            toast.error("O'chirishda xatolik: " + err.message);
        }
    };

    // 5. Reyting/Tugatish modalini ochish
    const handleOpenRating = (job) => {
        setSelectedJob(job);
        setIsRatingOpen(true);
    };

    // Reyting muvaffaqiyatli berilganda
    const handleRatingSuccess = () => {
        setIsRatingOpen(false);
        fetchMyJobs();
    };

    return (
        <div className="client-dashboard">
            {/* SALOMLASHISH */}
            <div className="welcome-box">
                <div className="welcome-text">
                    <h4>Xush kelibsiz, <span>{profile?.full_name?.split(' ')[0]}!</span></h4>
                    <p>E'lonlaringiz va ustalar holatini shu yerdan kuzatib boring.</p>
                </div>
                <button className="add-job-btn" onClick={() => navigate('/post-job')}>
                    <FaPlus /> Yangi e'lon berish
                </button>
            </div>

            {/* BILDIRISHNOMALAR (Notification Center) */}
            {notifications.length > 0 && (
                <div className="notifications-section">
                    <div className="section-header">
                        <FaBell className="bell-icon-anim" /> <h3>Bildirishnomalar</h3>
                    </div>
                    <div className="notifications-list">
                        {notifications.map(note => (
                            <div key={note.id} className="notification-card-real">
                                <div className="note-body">
                                    <p>{note.message}</p>
                                    <span className="note-time">
                                        {new Date(note.created_at).toLocaleDateString()}
                                    </span>
                                </div>
                                {/* Ishni tugatish tugmasi faqat ishga bog'liq bildirishnomada */}
                                {note.job_id && !note.message.includes("baholadi") && (
                                    <button 
                                        className="finish-btn-action small" 
                                        onClick={() => handleOpenRating({ 
                                            id: note.job_id, 
                                            worker_id: note.worker_id 
                                        })}
                                    >
                                        Ish bajarildi
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* MENING E'LONLARIM */}
            <div className="my-orders-section">
                <div className="section-header">
                    <FaClipboardList /> <h3>Mening e'lonlarim</h3>
                </div>

                {loading ? (
                    <div className="loading-container">
                        <div className="spinner"></div>
                        <p>Ma'lumotlar yuklanmoqda...</p>
                    </div>
                ) : myJobs.length > 0 ? (
                    <div className="jobs-list">
                        {myJobs.map((job) => (
                            <div key={job.id} className={`order-card-real ${job.status}`}>
                                <div className="order-info-text">
                                    <div className="card-header-flex">
                                        <div className="title-group">
                                            <strong>{job.title}</strong>
                                            <span className={`status-badge ${job.status}`}>
                                                {job.status === 'completed' ? 'Tugallangan' : 
                                                 job.status === 'in_progress' ? 'Usta ishlamoqda' : 'Kutilmoqda'}
                                            </span>
                                        </div>
                                        {/* O'chirish tugmasi */}
                                        <button 
                                            className="delete-job-btn-icon" 
                                            onClick={() => handleOpenDelete(job)}
                                            title="E'lonni o'chirish"
                                        >
                                            <FaTrashAlt />
                                        </button>
                                    </div>
                                    
                                    <p className="job-desc-short">
                                        {job.description?.substring(0, 100)}...
                                    </p>
                                    
                                    {job.worker && (
                                        <div className="worker-details-mini">
                                            <p><FaUserAlt /> <b>Usta:</b> {job.worker.full_name}</p>
                                            <div className="contact-actions">
                                                <a href={`tel:${job.worker.phone}`} className="call-btn-link">
                                                    <FaPhoneAlt /> {job.worker.phone}
                                                </a>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* STATUSGA QARAB TUGMALAR */}
                                {job.worker_id && job.status !== 'completed' && (
                                    <button 
                                        className="finish-btn-action" 
                                        onClick={() => handleOpenRating(job)}
                                    >
                                        <FaCheckCircle /> Ish bajarildi deb belgilash
                                    </button>
                                )}

                                {job.status === 'completed' && (
                                    <div className="completed-label">
                                        <FaCheckCircle /> Muvaffaqiyatli yakunlangan
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="orders-empty-state">
                        <img src="/assets/empty-box.png" alt="Bo'sh" />
                        <p>Hozircha sizda hech qanday e'lon mavjud emas.</p>
                        <button onClick={() => navigate('/post-job')}>Birinchi e'lonni joylang</button>
                    </div>
                )}
            </div>

            {/* MODALLAR */}
            {isRatingOpen && selectedJob && (
                <RatingModal
                    workerId={selectedJob.worker_id}
                    orderId={selectedJob.id}
                    profile={profile}
                    onClose={() => setIsRatingOpen(false)}
                    onUpdate={handleRatingSuccess}
                />
            )}

            <DeleteConfirmModal 
                isOpen={isDeleteOpen}
                title={selectedJob?.title}
                onClose={() => setIsDeleteOpen(false)}
                onConfirm={confirmDelete}
            />
        </div>
    );
};

export default ClientDashboard;