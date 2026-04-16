import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../../../../services/supabaseClient';
import Modal from '../../../../shared/components/ui/modal/Modal';
import './Header.css';

const Header = () => {
  const [user, setUser] = useState(null);
  const [notificationsCount, setNotificationsCount] = useState(0);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const channelRef = useRef(null);

  const fetchUnreadCount = useCallback(async (userId) => {
    if (!userId) return;
    try {
      const { count, error } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('is_read', false);
      
      if (!error) setNotificationsCount(count || 0);
    } catch (err) {
      console.error("Xatolik:", err.message);
    }
  }, []);

  useEffect(() => {
    const initSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      
      if (currentUser) {
        fetchUnreadCount(currentUser.id);

        if (channelRef.current) {
          supabase.removeChannel(channelRef.current);
        }

        const channel = supabase
          .channel(`room_${currentUser.id}`)
          .on('postgres_changes', 
            { 
              event: '*', 
              schema: 'public', 
              table: 'notifications', 
              filter: `user_id=eq.${currentUser.id}` 
            }, 
            () => {
              fetchUnreadCount(currentUser.id);
            }
          );

        channel.subscribe();
        channelRef.current = channel;
      }
    };

    initSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        fetchUnreadCount(currentUser.id);
      } else {
        setNotificationsCount(0);
        if (channelRef.current) {
          supabase.removeChannel(channelRef.current);
          channelRef.current = null;
        }
      }
    });

    return () => {
      subscription.unsubscribe();
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [fetchUnreadCount]);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (!error) {
      setUser(null);
      setNotificationsCount(0);
      setIsLogoutModalOpen(false);
      navigate('/login');
    }
  };

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <header className="site-header">
      <div className="header-container">
        <div className="logo">
          <Link to="/">Fix<span>Uz</span></Link>
        </div>

        <nav className="nav-links">
          {!user ? (
            <>
              {location.pathname !== '/login' && <Link to="/login" className="login-link">Kirish</Link>}
              {location.pathname !== '/register' && <Link to="/register" className="register-btn">Ro'yxatdan o'tish</Link>}
            </>
          ) : (
            <>
              <div className="profile-nav-item">
                <Link to="/profile" className="profile-link">
                  Profil
                  {notificationsCount > 0 && (
                    <span className="header-badge">{notificationsCount}</span>
                  )}
                </Link>
              </div>
              <button className="logout-btn" onClick={() => setIsLogoutModalOpen(true)}>Chiqish</button>
            </>
          )}
          
          {!isAuthPage && (
            <Link to="/post-job" className="post-job-btn">+ E'lon berish</Link>
          )}
        </nav>
      </div>

      <Modal isOpen={isLogoutModalOpen} onClose={() => setIsLogoutModalOpen(false)}>
        <div className="logout-modal-content">
          <h3>Tizimdan chiqmoqchimisiz?</h3>
          <div className="modal-buttons">
            <button className="btn-cancel" onClick={() => setIsLogoutModalOpen(false)}>Bekor qilish</button>
            <button className="btn-confirm" onClick={handleLogout}>Ha, chiqish</button>
          </div>
        </div>
      </Modal>
    </header>
  );
};

export default Header;