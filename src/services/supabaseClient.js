import { createClient } from '@supabase/supabase-js';

// O'zgaruvchilarni vaqtincha to'g'ridan-to'g'ri yozamiz
const supabaseUrl = "https://rkvfogiqocrarsrocfow.supabase.co"; 
const supabaseAnonKey = "sb_publishable_r7yTVX7rsLt3e_vn-csyPA_Qc8ZcYBp"; // O'zingni kalitingni qo'y

export const supabase = createClient(supabaseUrl, supabaseAnonKey);