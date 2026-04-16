import React, { useState, useEffect } from 'react';
import { supabase } from '../../../services/supabaseClient'; 
import { FaTools, FaMapMarkerAlt, FaClock, FaCheckCircle } from 'react-icons/fa';
import './FindJobs.css';

const FindJobs = ({ profile }) => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAvailableJobs();
    }, []);

    const fetchAvailableJobs = async () => {
        setLoading(true);
        try {
            // Faqat usta biriktirilmagan va statusi 'pending' ishlarni olamiz
            const { data, error } = await supabase
                .from('jobs')
                .select('*')
                .is('worker_id', null)
                .eq('status', 'pending')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setJobs(data || []);
        } catch (err) {
            console.error("Xato:", err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleTakeJob = async (jobId) => {
        // Bloklanganligini tekshirish (boyagi SQL'da qo'shgan bo'lsang)
        if (profile?.is_blocked) {
            alert("Siz bloklangansiz! Ish qabul qila olmaysiz.");
            return;
        }

        if (!window.confirm("Ushbu ishni o'z zimmangizga olasizmi?")) return;

        try {
            const { error } = await supabase
                .from('jobs')
                .update({ 
                    worker_id: profile.id, // Sayyorjon'ning UUID'si birikadi
                    status: 'in_progress'
                })
                .eq('id', jobId)
                .is('worker_id', null);

            if (error) throw error;

            alert("Ish muvaffaqiyatli qabul qilindi!");
            fetchAvailableJobs(); // Ro'yxatni yangilash
        } catch (err) {
            alert("Xatolik yuz berdi: " + err.message);
        }
    };

    if (loading) return <div className="loading">Ishlar yuklanmoqda...</div>;

    return (
        <div className="find-jobs-page">
            <h2 className="page-title">Mavjud Buyurtmalar</h2>
            
            <div className="jobs-list-wrapper">
                {jobs.length > 0 ? (
                    jobs.map(job => (
                        <div key={job.id} className="job-card-new">
                            <div className="job-main">
                                <div className="job-icon-box"><FaTools /></div>
                                <div className="job-content">
                                    <h3>{job.title}</h3>
                                    <p>{job.description}</p>
                                    <div className="job-tags">
                                        <span><FaMapMarkerAlt /> {job.location || 'Manzil yo\'q'}</span>
                                        <span><FaClock /> {new Date(job.created_at).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>
                            <button 
                                className="accept-job-action" 
                                onClick={() => handleTakeJob(job.id)}
                            >
                                <FaCheckCircle /> Ishni olish
                            </button>
                        </div>
                    ))
                ) : (
                    <div className="empty-state">Hozircha bo'sh ishlar mavjud emas.</div>
                )}
            </div>
        </div>
    );
};

export default FindJobs;