import { supabase } from '../../../services/supabaseClient';

// Ro'yxatdan o'tish (Register)
export const signUp = async (email, password, fullName, role, phone) => {
  // 1. Supabase Auth-ga foydalanuvchi qo'shish
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) throw error;

  // 2. Foydalanuvchi profil ma'lumotlarini 'profiles' jadvaliga saqlash
  if (data.user) {
    const { error: profileError } = await supabase
      .from('profiles')
      .insert([
        { 
          id: data.user.id, 
          full_name: fullName, 
          role: role, 
          phone: phone 
        }
      ]);
    
    if (profileError) throw profileError;
  }
  return data;
};

// Tizimga kirish (Login)
export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
};