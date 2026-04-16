import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '../../../services/supabaseClient';
import { FaCamera, FaEdit, FaBell, FaCheckCircle } from 'react-icons/fa';
import WorkerDashboard from '../components/WorkerDashboard';
import ClientDashboard from '../components/ClientDashboard';
import './Profile.css';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const fetchProfileData = useCallback(async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 1. Profilni yuklash
      const { data: profData, error: profError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profError) throw profError;
      setProfile(profData);

      // 2. Bildirishnomalarni yuklash
      const { data: notifData } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      setNotifications(notifData || []);

      // 3. O'qilgan deb belgilash (Headerdagi qizil son yo'qolishi uchun)
      await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', user.id)
        .eq('is_read', false);

    } catch (error) {
      console.error("Yuklashda xato:", error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfileData();
  }, [fetchProfileData]);

  const handleAvatarUpload = async (event) => {
    try {
      setUploading(true);
      const file = event.target.files[0];
      if (!file) return;

      const { data: { user } } = await supabase.auth.getUser();
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Math.random()}.${fileExt}`;
      const filePath = fileName;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id);

      if (updateError) throw updateError;
      setProfile(prev => ({ ...prev, avatar_url: publicUrl }));
      
    } catch (error) {
      alert("Rasm yuklashda xato: " + error.message);
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return <div className="profile-loader-wrapper"><div className="spinner"></div></div>;
  }

  return (
    <div className="profile-page-wrapper">
      <div className="profile-main-card">
        
        {/* BILDIRISHNOMALAR BO'LIMI - Chiroyli Dizayn */}
        {notifications.length > 0 && (
          <div className="notif-wrapper">
            <div className="notif-header">
              <h3><FaBell className="bell-icon" /> Bildirishnomalar</h3>
              <span className="notif-count">{notifications.filter(n => !n.is_read).length} ta yangi</span>
            </div>
            <div className="notif-list">
              {notifications.map(notif => (
                <div key={notif.id} className={`notif-card ${!notif.is_read ? 'unread' : 'read'}`}>
                  <div className="notif-icon-circle">
                    <FaCheckCircle />
                  </div>
                  <div className="notif-content">
                    <p className="notif-msg">{notif.message}</p>
                    <span className="notif-date">
                      {new Date(notif.created_at).toLocaleString('uz-UZ')}
                    </span>
                  </div>
                  {!notif.is_read && <div className="unread-dot"></div>}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="profile-header">
          <div className="avatar-container">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="Avatar" className="user-avatar-img" />
            ) : (
              <div className="avatar-placeholder-big">
                {profile?.full_name?.charAt(0).toUpperCase()}
              </div>
            )}
            
            <label className="upload-icon-btn">
              {uploading ? <div className="spinner-mini"></div> : <FaCamera />}
              <input 
                type="file" 
                accept="image/*" 
                hidden 
                onChange={handleAvatarUpload} 
                disabled={uploading}
              />
            </label>
          </div>
          
          <div className="user-meta">
            <h2>
              {profile?.full_name} 
              <FaEdit className="edit-name-icon" title="Tahrirlash" />
            </h2>
            <span className={`role-badge-new ${profile?.role}`}>
              {profile?.role === 'worker' ? 'Professional Usta' : 'Mijoz'}
            </span>
          </div>
        </div>

        <div className="dashboard-body">
          {profile?.role === 'worker' ? (
            <WorkerDashboard profile={profile} />
          ) : (
            <ClientDashboard profile={profile} />
          )}
        </div>
      </div>
    </div>
  );
}