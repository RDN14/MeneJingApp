import React, { useState, useEffect } from 'react';
import { TrendingUp, Award, Activity, Zap, Download, Trash2, RefreshCw } from 'lucide-react';
import { supabase } from '../config/supabaseClient';

const DetailInsights = ({ currentUser }) => {
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [currentUser]);

  const loadData = async () => {
    if (supabase && currentUser) {
      try {
        const { data, error } = await supabase
          .from('tasks')
          .select('*')
          . eq('user_id', currentUser.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setTasks(data || []);
        generateActivities(data || []);
      } catch (error) {
        console.error('Error loading tasks:', error);
        setTasks([]);
        setActivities([]);
      }
    }
    setLoading(false);
  };

  const generateActivities = (taskList) => {
    const acts = taskList.slice(0, 10).map(task => ({
      id: task.id,
      type: task.status === 'completed' ? 'completed' : 'created',
      title: task.title,
      timestamp: task.created_at || new Date().toISOString(),
      status: task.status
    }));
    setActivities(acts);
  };

  const calculateStats = () => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed'). length;
    const inProgress = tasks.filter(t => t.status === 'in-progress').length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    const completedDates = tasks
      .filter(t => t. status === 'completed')
      .map(t => new Date(t.date).toDateString());
    const uniqueDates = [... new Set(completedDates)];
    const streak = uniqueDates.length;

    const dayCount = {};
    tasks.forEach(t => {
      if (t.status === 'completed') {
        const day = new Date(t.date). toLocaleDateString('id-ID', { weekday: 'long' });
        dayCount[day] = (dayCount[day] || 0) + 1;
      }
    });
    const mostProductiveDay = Object.keys(dayCount).length > 0 
      ? Object.keys(dayCount).reduce((a, b) => dayCount[a] > dayCount[b] ? a : b)
      : 'Belum ada data';

    return {
      total,
      completed,
      inProgress,
      completionRate,
      streak,
      mostProductiveDay
    };
  };

  const exportData = () => {
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `menejingapp-backup-${new Date().toISOString(). split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    alert('✅ Data berhasil di-export!');
  };

  const clearCompleted = async () => {
    if (! window.confirm('Yakin ingin menghapus semua task yang sudah selesai?')) return;

    const completedIds = tasks.filter(t => t.status === 'completed').map(t => t.id);
    
    if (supabase && currentUser) {
      try {
        const { error } = await supabase
          .from('tasks')
          .delete()
          .eq('user_id', currentUser. id)
          .in('id', completedIds);

        if (error) throw error;
        alert('✅ Task selesai berhasil dihapus!');
        loadData();
      } catch (error) {
        console.error('Error:', error);
        alert('❌ Gagal menghapus: ' + error.message);
      }
    }
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const past = new Date(timestamp);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Baru saja';
    if (diffMins < 60) return `${diffMins} menit lalu`;
    if (diffHours < 24) return `${diffHours} jam lalu`;
    if (diffDays < 7) return `${diffDays} hari lalu`;
    return new Date(timestamp).toLocaleDateString('id-ID');
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'completed': return '✅';
      case 'created': return '➕';
      case 'updated': return '✏️';
      default: return '📝';
    }
  };

  const getActivityText = (activity) => {
    switch (activity.type) {
      case 'completed': return `Menyelesaikan "${activity.title}"`;
      case 'created': return `Menambahkan "${activity.title}"`;
      case 'updated': return `Mengupdate "${activity.title}"`;
      default: return activity.title;
    }
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center h-96">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">📊 Detail & Insights</h1>
      </div>

      <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
        <p className="text-green-800 text-sm font-medium">
          ✅ Insights dari database cloud
        </p>
      </div>

      {tasks.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <p className="text-gray-500 text-lg">📊 Belum ada data untuk ditampilkan</p>
          <p className="text-gray-400 text-sm mt-2">Tambahkan beberapa tugas terlebih dahulu</p>
        </div>
      ) : (
        <>
          {/* Achievement & Streak */}
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl shadow-md p-6 text-white">
            <h2 className="text-xl font-bold mb-4 flex items-center space-x-2">
              <Award size={24} />
              <span>Achievement & Streak</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white/10 rounded-lg p-4 backdrop-blur">
                <div className="text-3xl mb-2">🔥</div>
                <div className="text-sm text-purple-100">Streak</div>
                <div className="text-2xl font-bold">{stats. streak} hari</div>
              </div>
              <div className="bg-white/10 rounded-lg p-4 backdrop-blur">
                <div className="text-3xl mb-2">⭐</div>
                <div className="text-sm text-purple-100">Total Selesai</div>
                <div className="text-2xl font-bold">{stats.completed} tasks</div>
              </div>
              <div className="bg-white/10 rounded-lg p-4 backdrop-blur">
                <div className="text-3xl mb-2">🏆</div>
                <div className="text-sm text-purple-100">Level</div>
                <div className="text-2xl font-bold">
                  {stats.completed >= 50 ? 'Master' : 
                   stats.completed >= 20 ? 'Expert' : 
                   stats.completed >= 10 ? 'Advanced' : 'Beginner'}
                </div>
              </div>
            </div>
          </div>

          {/* Insights & Activity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Insights Produktivitas */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center space-x-2">
                <TrendingUp size={20} className="text-blue-600" />
                <span>Insights Produktivitas</span>
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b">
                  <span className="text-gray-600">Completion Rate</span>
                  <span className="font-bold text-blue-600">{stats.completionRate}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-600 h-3 rounded-full transition-all"
                    style={{ width: `${stats.completionRate}%` }}
                  />
                </div>

                <div className="flex justify-between items-center py-3 border-b">
                  <span className="text-gray-600">Total Tugas</span>
                  <span className="font-bold text-gray-800">{stats.total}</span>
                </div>

                <div className="flex justify-between items-center py-3 border-b">
                  <span className="text-gray-600">Sedang Dikerjakan</span>
                  <span className="font-bold text-yellow-600">{stats.inProgress}</span>
                </div>

                <div className="flex justify-between items-center py-3">
                  <span className="text-gray-600">Hari Paling Produktif</span>
                  <span className="font-bold text-green-600">{stats.mostProductiveDay}</span>
                </div>
              </div>
            </div>

            {/* Activity Timeline */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center space-x-2">
                <Activity size={20} className="text-purple-600" />
                <span>Activity Timeline</span>
              </h3>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {activities.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-4">Belum ada aktivitas</p>
                ) : (
                  activities.map((activity, index) => (
                    <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                      <div className="text-2xl flex-shrink-0">{getActivityIcon(activity.type)}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-800 truncate">{getActivityText(activity)}</p>
                        <p className="text-xs text-gray-500">{formatTimeAgo(activity. timestamp)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center space-x-2">
              <Zap size={20} className="text-yellow-600" />
              <span>Quick Actions</span>
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <button
                onClick={exportData}
                className="flex flex-col items-center space-y-2 p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition border border-blue-200"
              >
                <Download size={24} className="text-blue-600" />
                <span className="text-sm font-medium text-blue-700">Export Data</span>
              </button>

              <button
                onClick={clearCompleted}
                className="flex flex-col items-center space-y-2 p-4 bg-red-50 rounded-lg hover:bg-red-100 transition border border-red-200"
              >
                <Trash2 size={24} className="text-red-600" />
                <span className="text-sm font-medium text-red-700">Clear Selesai</span>
              </button>

              <button
                onClick={loadData}
                className="flex flex-col items-center space-y-2 p-4 bg-green-50 rounded-lg hover:bg-green-100 transition border border-green-200"
              >
                <RefreshCw size={24} className="text-green-600" />
                <span className="text-sm font-medium text-green-700">Refresh</span>
              </button>

              <button
                onClick={() => alert(`📊 Total Tasks: ${stats.total}\n✅ Completed: ${stats. completed}\n🔥 Streak: ${stats.streak} hari\n📈 Rate: ${stats.completionRate}%`)}
                className="flex flex-col items-center space-y-2 p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition border border-purple-200"
              >
                <TrendingUp size={24} className="text-purple-600" />
                <span className="text-sm font-medium text-purple-700">Summary</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DetailInsights;