import { useEffect, useState } from 'react';
import { supabase } from '../../../services/supabaseClient';

export const useCategories = () => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      const { data, error } = await supabase.from('categories').select('*');
      if (!error) setCategories(data);
    };  
    fetchCategories();
  }, []);

  return { categories };
};