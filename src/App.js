import React, { useState, useEffect } from 'react';
import { Home, CheckSquare, BarChart3, User, FileText, Clock } from 'lucide-react';
import { supabase } from './config/supabaseClient';
import Auth from './components/Auth';
import TaskManager from './components/TaskManager';
import ProfileManager from './components/ProfileManager';
import DetailInsights from './components/DetailInsights';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [currentUser, setCurrentUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    checkUser();

    const { data: authListener } = supabase.auth. onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN') {
        setCurrentUser(session?.user || null);
      } else if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        setTasks([]);
      }
    });

    return () => {
      authListener?. subscription?. unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchTasks();
      
      const interval = setInterval(() => {
        if (currentPage === 'home' || currentPage === 'statistics') {
          fetchTasks();
        }
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [currentUser, currentPage]);

  const checkUser = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUser(user);
    } catch (error) {
      console. error('Error checking user:', error);
    } finally {
      setAuthLoading(false);
    }
  };

  const fetchTasks = async () => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('tasks')
          .select('*')
          .eq('user_id', currentUser.id)
          .order('date', { ascending: false });

        if (error) throw error;
        setTasks(data || []);
      } catch (error) {
        console.error('Error fetching tasks:', error);
        setTasks([]);
      }
    }
    setLoading(false);
  };

  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    setCurrentPage('home');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setTasks([]);
    setCurrentPage('home');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white mx-auto mb-4"></div>
          <p className="text-white text-xl font-semibold">Loading MeneJingApp...</p>
        </div>
      </div>
    );
  }

  if (! currentUser) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  const renderHome = () => {
    const stats = {
      total: tasks. length,
      inProgress: tasks.filter(t => t.status === 'in-progress').length,
      completed: tasks.filter(t => t. status === 'completed').length,
      pending: tasks.filter(t => t.status === 'pending').length
    };

    return (
      <div className="p-6 space-y-6">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white shadow-lg">
          <h1 className="text-3xl font-bold mb-2">
            ✨ Selamat Datang, {currentUser.user_metadata?. full_name || 'User'}!
          </h1>
          <p className="text-blue-100">Kelola tugas dan proyek Anda dengan mudah dan efisien</p>
        </div>

        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg shadow-sm">
          <p className="text-green-800 text-sm font-medium">
            ✅ Tersambung ke database cloud - Data Anda aman dan dapat diakses dari mana saja
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500 hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 font-medium">Total Tugas</h3>
              <CheckSquare className="text-blue-500" size={24} />
            </div>
            <p className="text-3xl font-bold text-gray-800">{stats.total}</p>
            <p className="text-xs text-gray-500 mt-1">Semua tugas</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-gray-500 hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 font-medium">Pending</h3>
              <Clock className="text-gray-500" size={24} />
            </div>
            <p className="text-3xl font-bold text-gray-800">{stats. pending}</p>
            <p className="text-xs text-gray-500 mt-1">Menunggu dikerjakan</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-yellow-500 hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 font-medium">Sedang Dikerjakan</h3>
              <Clock className="text-yellow-500" size={24} />
            </div>
            <p className="text-3xl font-bold text-gray-800">{stats. inProgress}</p>
            <p className="text-xs text-gray-500 mt-1">Dalam progress</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500 hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-600 font-medium">Selesai</h3>
              <CheckSquare className="text-green-500" size={24} />
            </div>
            <p className="text-3xl font-bold text-gray-800">{stats.completed}</p>
            <p className="text-xs text-gray-500 mt-1">Tugas completed</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800">📋 Tugas Terbaru</h2>
            <button
              onClick={() => setCurrentPage('tasks')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Lihat Semua →
            </button>
          </div>
          
          {loading ? (
            <p className="text-gray-500 text-center py-8">⏳ Loading... </p>
          ) : tasks.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">📝 Belum ada tugas.  Mulai tambahkan tugas pertama Anda!</p>
              <button
                onClick={() => setCurrentPage('tasks')}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition inline-flex items-center space-x-2"
              >
                <CheckSquare size={18} />
                <span>Tambah Tugas</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.slice(0, 5).map(task => (
                <div key={task.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition border border-gray-200">
                  <div className="flex items-center space-x-4 flex-1">
                    <div className={`w-3 h-3 rounded-full flex-shrink-0 ${
                      task.priority === 'high' ? 'bg-red-500' :
                      task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-800 truncate">{task.title}</p>
                      <p className="text-sm text-gray-500">📅 {task.date}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ml-2 ${
                    task.status === 'completed' ? 'bg-green-100 text-green-700' :
                    task.status === 'in-progress' ?  'bg-yellow-100 text-yellow-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {task.status === 'completed' ? '✅ Selesai' :
                     task.status === 'in-progress' ? '🔄 Dikerjakan' : '⏳ Pending'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderStatistics = () => {
    const stats = {
      total: tasks.length,
      pending: tasks.filter(t => t.status === 'pending').length,
      inProgress: tasks. filter(t => t.status === 'in-progress').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      highPriority: tasks.filter(t => t.priority === 'high').length,
      mediumPriority: tasks.filter(t => t.priority === 'medium').length,
      lowPriority: tasks.filter(t => t.priority === 'low').length
    };

    const getPercentage = (value) => {
      return stats.total === 0 ? 0 : Math.round((value / stats.total) * 100);
    };

    return (
      <div className="p-6 space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">📊 Statistik</h1>

        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg shadow-sm">
          <p className="text-green-800 text-sm font-medium">
            ✅ Statistik real-time dari database cloud
          </p>
        </div>

        {loading ? (
          <p className="text-gray-500 text-center py-8">⏳ Loading statistik...</p>
        ) : tasks.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <p className="text-gray-500 text-lg mb-4">📊 Belum ada data untuk ditampilkan</p>
            <button
              onClick={() => setCurrentPage('tasks')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition inline-flex items-center space-x-2"
            >
              <CheckSquare size={18} />
              <span>Tambah Tugas Pertama</span>
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">📈 Status Tugas</h2>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">⏳ Pending</span>
                      <span className="font-bold text-gray-800">{stats.pending} ({getPercentage(stats.pending)}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-gray-500 h-3 rounded-full transition-all duration-500"
                        style={{ width: `${getPercentage(stats.pending)}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">🔄 Sedang Dikerjakan</span>
                      <span className="font-bold text-gray-800">{stats.inProgress} ({getPercentage(stats.inProgress)}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-yellow-500 h-3 rounded-full transition-all duration-500"
                        style={{ width: `${getPercentage(stats.inProgress)}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">✅ Selesai</span>
                      <span className="font-bold text-gray-800">{stats.completed} ({getPercentage(stats.completed)}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-green-500 h-3 rounded-full transition-all duration-500"
                        style={{ width: `${getPercentage(stats.completed)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">🎯 Prioritas Tugas</h2>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">🔴 Prioritas Tinggi</span>
                      <span className="font-bold text-gray-800">{stats.highPriority} ({getPercentage(stats.highPriority)}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-red-500 h-3 rounded-full transition-all duration-500"
                        style={{ width: `${getPercentage(stats.highPriority)}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">🟡 Prioritas Sedang</span>
                      <span className="font-bold text-gray-800">{stats.mediumPriority} ({getPercentage(stats.mediumPriority)}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-yellow-500 h-3 rounded-full transition-all duration-500"
                        style={{ width: `${getPercentage(stats. mediumPriority)}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">🟢 Prioritas Rendah</span>
                      <span className="font-bold text-gray-800">{stats.lowPriority} ({getPercentage(stats.lowPriority)}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-green-500 h-3 rounded-full transition-all duration-500"
                        style={{ width: `${getPercentage(stats.lowPriority)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl shadow-md p-8 text-white">
              <h2 className="text-2xl font-bold mb-2">🎉 Produktivitas Anda</h2>
              <p className="text-purple-100 mb-4 text-lg">
                Anda telah menyelesaikan <span className="font-bold text-white">{stats.completed}</span> dari <span className="font-bold text-white">{stats.total}</span> tugas
              </p>
              <div className="w-full bg-white/20 rounded-full h-6">
                <div
                  className="bg-white h-6 rounded-full flex items-center justify-end pr-3 transition-all duration-500"
                  style={{ width: `${getPercentage(stats.completed)}%` }}
                >
                  <span className="text-sm font-bold text-purple-600">
                    {getPercentage(stats.completed)}%
                  </span>
                </div>
              </div>
              <p className="text-purple-100 text-sm mt-4">
                {getPercentage(stats.completed) === 100 
                  ? '🎊 Luar biasa! Semua tugas sudah selesai!'
                  : getPercentage(stats.completed) >= 75
                  ? '🌟 Hampir selesai! Tetap semangat!'
                  : getPercentage(stats.completed) >= 50
                  ? '💪 Setengah jalan! Terus lanjutkan!'
                  : stats.total > 0
                  ? '🚀 Ayo mulai menyelesaikan tugas-tugasmu!'
                  : '📝 Tambahkan tugas untuk mulai! '}
              </p>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
              <CheckSquare className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">MeneJingApp</h1>
              <p className="text-xs text-gray-500 hidden sm:block">PWA Task Manager v2.1</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium hidden sm:block">
              ✅ Authenticated
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto pb-20">
        {currentPage === 'home' && renderHome()}
        {currentPage === 'tasks' && <TaskManager currentUser={currentUser} />}
        {currentPage === 'statistics' && renderStatistics()}
        {currentPage === 'detail' && <DetailInsights currentUser={currentUser} />}
        {currentPage === 'profile' && <ProfileManager currentUser={currentUser} onLogout={handleLogout} />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-around py-3">
            <button
              onClick={() => setCurrentPage('home')}
              className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition ${
                currentPage === 'home' ?  'text-blue-600 bg-blue-50' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Home size={22} />
              <span className="text-xs font-medium">Beranda</span>
            </button>

            <button
              onClick={() => setCurrentPage('tasks')}
              className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition ${
                currentPage === 'tasks' ?  'text-blue-600 bg-blue-50' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <CheckSquare size={22} />
              <span className="text-xs font-medium">Tugas</span>
            </button>

            <button
              onClick={() => setCurrentPage('statistics')}
              className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition ${
                currentPage === 'statistics' ?  'text-blue-600 bg-blue-50' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <BarChart3 size={22} />
              <span className="text-xs font-medium">Statistik</span>
            </button>

            <button
              onClick={() => setCurrentPage('detail')}
              className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition ${
                currentPage === 'detail' ? 'text-blue-600 bg-blue-50' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <FileText size={22} />
              <span className="text-xs font-medium">Detail</span>
            </button>

            <button
              onClick={() => setCurrentPage('profile')}
              className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition ${
                currentPage === 'profile' ? 'text-blue-600 bg-blue-50' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <User size={22} />
              <span className="text-xs font-medium">Profil</span>
            </button>
          </div>
        </div>
      </nav>
    </div>
  );
}