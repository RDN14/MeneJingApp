import { createClient } from '@supabase/supabase-js';

// Ambil kredensial dari environment variables
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || '';
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || '';

// Buat Supabase client
let supabase = null;

if (supabaseUrl && supabaseAnonKey) {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
  console.log('✅ Supabase berhasil diinisialisasi');
} else {
  console.warn('⚠️ Kredensial Supabase tidak ditemukan.  Pastikan file .env sudah dikonfigurasi.');
}

export { supabase };