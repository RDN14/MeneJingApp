import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Calendar, Edit2, X, Check } from 'lucide-react';
import { supabase } from '../config/supabaseClient';

const TaskManager = ({ currentUser }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    status: 'pending',
    priority: 'medium',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    loadTasks();
  }, [currentUser]);

  const loadTasks = async () => {
    if (supabase && currentUser) {
      try {
        const { data, error } = await supabase
          . from('tasks')
          .select('*')
          .eq('user_id', currentUser.id)
          .order('date', { ascending: false });

        if (error) throw error;
        setTasks(data || []);
      } catch (error) {
        console.error('Error loading tasks:', error);
        setTasks([]);
      }
    }
    setLoading(false);
  };

  const addTask = async () => {
    if (!formData.title.trim()) {
      alert('Judul tugas tidak boleh kosong! ');
      return;
    }

    if (supabase && currentUser) {
      try {
        const taskData = {
          ... formData,
          user_id: currentUser.id
        };

        const { data, error } = await supabase
          .from('tasks')
          .insert([taskData])
          .select();

        if (error) throw error;
        setTasks([data[0], ...tasks]);
        resetForm();
        alert('✅ Task berhasil ditambahkan! ');
      } catch (error) {
        console.error('Error adding task:', error);
        alert('❌ Gagal menambah task: ' + error.message);
      }
    }
  };

  const updateTask = async () => {
    if (!formData.title.trim()) {
      alert('Judul tugas tidak boleh kosong! ');
      return;
    }

    if (supabase && currentUser) {
      try {
        const { error } = await supabase
          .from('tasks')
          .update(formData)
          .eq('id', editingTask.id)
          .eq('user_id', currentUser. id);

        if (error) throw error;
        setTasks(tasks.map(t => t.id === editingTask.id ? { ...t, ...formData } : t));
        resetForm();
        alert('✅ Task berhasil diupdate!');
      } catch (error) {
        console.error('Error updating task:', error);
        alert('❌ Gagal update task: ' + error.message);
      }
    }
  };

  const deleteTask = async (id) => {
    if (! window.confirm('Yakin ingin menghapus task ini?')) return;

    if (supabase && currentUser) {
      try {
        const { error } = await supabase
          .from('tasks')
          .delete()
          .eq('id', id)
          . eq('user_id', currentUser.id);

        if (error) throw error;
        setTasks(tasks.filter(t => t.id !== id));
        alert('✅ Task berhasil dihapus!');
      } catch (error) {
        console.error('Error deleting task:', error);
        alert('❌ Gagal menghapus task: ' + error.message);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      status: 'pending',
      priority: 'medium',
      date: new Date().toISOString().split('T')[0]
    });
    setShowAddModal(false);
    setEditingTask(null);
  };

  const filteredTasks = filter === 'all' 
    ? tasks 
    : tasks.filter(t => t.status === filter);

  const getStatusLabel = (status) => {
    const labels = {
      'pending': 'Pending',
      'in-progress': 'Sedang Dikerjakan',
      'completed': 'Selesai'
    };
    return labels[status] || status;
  };

  const getPriorityLabel = (priority) => {
    const labels = {
      'high': 'Tinggi',
      'medium': 'Sedang',
      'low': 'Rendah'
    };
    return labels[priority] || priority;
  };

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center h-96">
        <div className="text-xl text-gray-600">Loading... </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Daftar Tugas</h1>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-blue-700 transition shadow-md"
        >
          <Plus size={20} />
          <span>Tambah Tugas</span>
        </button>
      </div>

      <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
        <p className="text-green-800 text-sm font-medium">
          ✅ Data tersimpan di cloud dan aman
        </p>
      </div>

      <div className="flex space-x-2 overflow-x-auto pb-2">
        {[
          { value: 'all', label: 'Semua' },
          { value: 'pending', label: 'Pending' },
          { value: 'in-progress', label: 'Dikerjakan' },
          { value: 'completed', label: 'Selesai' }
        ].map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f. value)}
            className={`px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
              filter === f.value
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {f.label} ({filter === f.value ? filteredTasks.length : tasks. filter(t => f.value === 'all' || t.status === f.value). length})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredTasks.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <p className="text-gray-500 text-lg mb-2">
              {filter === 'all' ?  'Belum ada tugas' : `Tidak ada tugas dengan status "${getStatusLabel(filter)}"`}
            </p>
            <p className="text-gray-400 text-sm mb-4">Mulai tambahkan tugas pertama Anda</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition inline-flex items-center space-x-2"
            >
              <Plus size={18} />
              <span>Tambah Tugas Pertama</span>
            </button>
          </div>
        ) : (
          filteredTasks.map(task => (
            <div key={task.id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition border-l-4 border-blue-500">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2 flex-wrap gap-2">
                    <h3 className="text-lg font-bold text-gray-800">{task.title}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      task.priority === 'high' ? 'bg-red-100 text-red-700' :
                      task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      🎯 {getPriorityLabel(task.priority)}
                    </span>
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-500 flex-wrap gap-2">
                    <div className="flex items-center space-x-1">
                      <Calendar size={16} />
                      <span>{task.date}</span>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      task.status === 'completed' ? 'bg-green-100 text-green-700' :
                      task.status === 'in-progress' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {task.status === 'completed' ? '✅' : task.status === 'in-progress' ? '🔄' : '⏳'} {getStatusLabel(task.status)}
                    </span>
                  </div>
                </div>
                <div className="flex space-x-2 ml-4">
                  <button
                    onClick={() => {
                      setEditingTask(task);
                      setFormData({
                        title: task. title,
                        status: task.status,
                        priority: task.priority,
                        date: task.date
                      });
                      setShowAddModal(true);
                    }}
                    className="text-blue-500 hover:text-blue-700 transition p-2 hover:bg-blue-50 rounded"
                    title="Edit"
                  >
                    <Edit2 size={20} />
                  </button>
                  <button
                    onClick={() => deleteTask(task. id)}
                    className="text-red-500 hover:text-red-700 transition p-2 hover:bg-red-50 rounded"
                    title="Hapus"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                {editingTask ? '✏️ Edit Tugas' : '➕ Tambah Tugas Baru'}
              </h2>
              <button onClick={resetForm} className="text-gray-500 hover:text-gray-700 p-2 hover:bg-gray-100 rounded">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Judul Tugas *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e. target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Contoh: Review proposal proyek"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="pending">⏳ Pending</option>
                  <option value="in-progress">🔄 Sedang Dikerjakan</option>
                  <option value="completed">✅ Selesai</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Prioritas</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="low">🟢 Rendah</option>
                  <option value="medium">🟡 Sedang</option>
                  <option value="high">🔴 Tinggi</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ... formData, date: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={editingTask ?  updateTask : addTask}
                  className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition flex items-center justify-center space-x-2 font-medium shadow-md"
                >
                  <Check size={20} />
                  <span>{editingTask ? 'Update' : 'Tambah'}</span>
                </button>
                <button
                  onClick={resetForm}
                  className="flex-1 bg-gray-500 text-white px-4 py-3 rounded-lg hover:bg-gray-600 transition font-medium"
                >
                  Batal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskManager;