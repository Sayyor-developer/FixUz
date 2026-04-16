import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../../../services/supabaseClient'; 
import { FaMapMarkerAlt, FaClock, FaCheckCircle, FaLock } from 'react-icons/fa';
import { toast } from 'react-toastify';
import './home.css';

const Home = ({ profile }) => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchJobs = useCallback(async () => {
        setLoading(true);
        try {
            // FAQAT bitmagan ishlarni olib kelamiz (completed bo'lmaganlarini)
            const { data, error } = await supabase
                .from('jobs')
                .select('*')
                .neq('status', 'completed') 
                .order('created_at', { ascending: false });

            if (error) throw error;
            setJobs(data || []);
        } catch (err) {
            console.error("Xatolik:", err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchJobs();
    }, [fetchJobs]);

    const handleTakeJob = async (job) => {
        if (!profile || profile.role !== 'worker') {
            toast.warning("Faqat ustalar ish qabul qilishi mumkin!");
            return;
        }

        if (!window.confirm("Ushbu ishni band qilmoqchimisiz?")) return;

        try {
            // 1. Ishni band qilish (worker_id ni yozish va statusni 'in_progress' qilish)
            const { error: jobError } = await supabase
                .from('jobs')
                .update({ 
                    worker_id: profile.id, 
                    status: 'in_progress' 
                })
                .eq('id', job.id)
                .is('worker_id', null); // Faqat bo'sh bo'lsa band qiladi

            if (jobError) throw jobError;

            // Bazadagi ustun nomi 'phone' ekanligini hisobga oldik
            const ustaName = profile.full_name || "Usta";
            const ustaPhone = profile.phone || "Raqam yo'q";

            // 2. Mijozga bildirishnoma
            await supabase.from('notifications').insert([{
                user_id: job.client_id, 
                worker_id: profile.id,
                job_id: job.id,
                message: `"${job.title}" e'loningizni ${ustaName} band qildi. Tel: ${ustaPhone}`,
                is_read: false
            }]);

            toast.success("Ish qulfga tushdi va band qilindi!");
            fetchJobs(); 
        } catch (err) {
            toast.error("Xatolik: " + err.message);
        }
    };

    if (loading) return <div className="home-loader"><div className="spinner"></div></div>;

    return (
        <div className="home-container">
            <div className="home-hero">
                <h1>Aktiv ishlar</h1>
                <p>Biz bilan ishingiz yanada oson</p>
            </div>

            <div className="jobs-grid">
                {jobs.map(job => {
                    const isTaken = job.worker_id !== null;
                    const isWorker = profile?.role === 'worker';

                    return (
                        <div key={job.id} className={`home-job-card ${isTaken ? 'job-locked' : ''}`}>
                            <div className="card-body">
                                <div className="info">
                                    <h3>{job.title}</h3>
                                    <p className="desc">{job.description}</p>
                                    <div className="meta-info">
                                        <span><FaMapMarkerAlt /> {job.location || 'Kiritilmagan'}</span>
                                        <span><FaClock /> {new Date(job.created_at).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="card-actions">
                                {isTaken ? (
                                    <button className="btn-locked" disabled>
                                        <FaLock /> Band qilingan (Qulfda)
                                    </button>
                                ) : (
                                    isWorker && (
                                        <button className="btn-take" onClick={() => handleTakeJob(job)}>
                                            <FaCheckCircle /> Ishni band qilish
                                        </button>
                                    )
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Home;