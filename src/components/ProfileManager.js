import React, { useState, useEffect } from 'react';
import { User, Edit2, Save, X, LogOut } from 'lucide-react';
import { supabase } from '../config/supabaseClient';

const ProfileManager = ({ currentUser, onLogout }) => {
  const [profile, setProfile] = useState({
    name: '',
    email: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ ... profile });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentUser) {
      loadProfile();
    }
  }, [currentUser]);

  const loadProfile = async () => {
    if (!supabase || !currentUser) return;

    try {
      const { data, error } = await supabase
        .from('profile')
        .select('*')
        .eq('user_id', currentUser.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      
      if (data) {
        setProfile(data);
        setEditData(data);
      } else {
        const defaultProfile = {
          name: currentUser.user_metadata?. full_name || 'User',
          email: currentUser. email
        };
        setProfile(defaultProfile);
        setEditData(defaultProfile);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const saveProfile = async () => {
    if (!editData.name.trim()) {
      alert('Nama tidak boleh kosong! ');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from('profile')
        . update({ name: editData.name })
        .eq('user_id', currentUser.id);

      if (error) throw error;
      
      setProfile(editData);
      setIsEditing(false);
      alert('✅ Profile berhasil disimpan!');
    } catch (error) {
      console. error('Error saving profile:', error);
      alert('❌ Gagal menyimpan profile: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (! window.confirm('Yakin ingin keluar?')) return;

    try {
      await supabase.auth.signOut();
      onLogout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const cancelEdit = () => {
    setEditData({ ...profile });
    setIsEditing(false);
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">👤 Profil</h1>

      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-md p-8 text-white">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-6">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center flex-shrink-0 shadow-lg">
              <User className="text-blue-600" size={48} />
            </div>
            <div>
              <h2 className="text-2xl font-bold mb-1">{profile.name || 'User'}</h2>
              <p className="text-blue-100">📧 {profile.email || currentUser?. email}</p>
            </div>
          </div>
          {! isEditing && (
            <div className="flex space-x-2">
              <button
                onClick={() => setIsEditing(true)}
                className="bg-white text-blue-600 px-6 py-3 rounded-lg hover:bg-blue-50 transition flex items-center space-x-2 font-medium shadow-md"
              >
                <Edit2 size={20} />
                <span>Edit</span>
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-600 transition flex items-center space-x-2 font-medium shadow-md"
              >
                <LogOut size={20} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {isEditing ?  (
        <div className="bg-white rounded-xl shadow-md p-6 border-2 border-blue-500">
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center space-x-2">
            <Edit2 size={24} className="text-blue-600" />
            <span>Edit Profil</span>
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nama Lengkap *</label>
              <input
                type="text"
                value={editData.name}
                onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Masukkan nama lengkap"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={currentUser?.email}
                disabled
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1">Email tidak dapat diubah</p>
            </div>
            <div className="flex space-x-3 pt-4">
              <button
                onClick={saveProfile}
                disabled={loading}
                className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition flex items-center justify-center space-x-2 disabled:bg-gray-400 font-medium shadow-md"
              >
                <Save size={20} />
                <span>{loading ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
              </button>
              <button
                onClick={cancelEdit}
                disabled={loading}
                className="flex-1 bg-gray-500 text-white px-4 py-3 rounded-lg hover:bg-gray-600 transition flex items-center justify-center space-x-2 font-medium"
              >
                <X size={20} />
                <span>Batal</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">📋 Informasi Personal</h3>
            <div className="space-y-3">
              <div className="flex justify-between py-3 border-b">
                <span className="text-gray-600 font-medium">Nama Lengkap</span>
                <span className="font-semibold text-gray-800 text-right">{profile.name || '-'}</span>
              </div>
              <div className="flex justify-between py-3 border-b">
                <span className="text-gray-600 font-medium">Email</span>
                <span className="font-semibold text-gray-800 text-right">{profile.email || currentUser?.email}</span>
              </div>
              <div className="flex justify-between py-3 border-b">
                <span className="text-gray-600 font-medium">User ID</span>
                <span className="font-mono text-xs text-gray-600">{currentUser?.id. substring(0, 8)}...</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">ℹ️ Tentang Aplikasi</h3>
            <div className="space-y-3">
              <div className="flex justify-between py-3 border-b">
                <span className="text-gray-600 font-medium">Nama Aplikasi</span>
                <span className="font-semibold text-gray-800">MeneJingApp</span>
              </div>
              <div className="flex justify-between py-3 border-b">
                <span className="text-gray-600 font-medium">Versi</span>
                <span className="font-semibold text-gray-800">2.1.0</span>
              </div>
              <div className="flex justify-between py-3 border-b">
                <span className="text-gray-600 font-medium">Teknologi</span>
                <span className="font-semibold text-gray-800 text-right">React + Supabase</span>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-gray-600 font-medium">Status</span>
                <span className="font-semibold text-green-600">✅ Authenticated</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileManager;