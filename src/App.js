import React, { useState } from 'react';
import { Home, CheckSquare, BarChart3, User, Plus, Trash2, Calendar, Clock } from 'lucide-react';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [tasks] = useState([
    { id: 1, title: 'Review proposal proyek', status: 'pending', priority: 'high', date: '2025-11-20' },
    { id: 2, title: 'Meeting dengan tim', status: 'in-progress', priority: 'medium', date: '2025-11-18' },
    { id: 3, title: 'Update dokumentasi', status: 'completed', priority: 'low', date: '2025-11-15' },
    { id: 4, title: 'Testing fitur baru', status: 'pending', priority: 'high', date: '2025-11-22' },
    { id: 5, title: 'Code review', status: 'in-progress', priority: 'medium', date: '2025-11-19' }
  ]);

  const renderHome = () => (
    <div className="p-6 space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">Selamat Datang di MeneJingApp</h1>
        <p className="text-blue-100">Kelola tugas dan proyek Anda dengan mudah</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-600 font-medium">Total Tugas</h3>
            <CheckSquare className="text-blue-500" size={24} />
          </div>
          <p className="text-3xl font-bold text-gray-800">{tasks.length}</p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-600 font-medium">Sedang Dikerjakan</h3>
            <Clock className="text-yellow-500" size={24} />
          </div>
          <p className="text-3xl font-bold text-gray-800">
            {tasks.filter(t => t.status === 'in-progress').length}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-600 font-medium">Selesai</h3>
            <CheckSquare className="text-green-500" size={24} />
          </div>
          <p className="text-3xl font-bold text-gray-800">
            {tasks.filter(t => t.status === 'completed').length}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Tugas Terbaru</h2>
        <div className="space-y-3">
          {tasks.slice(0, 3).map(task => (
            <div key={task.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
              <div className="flex items-center space-x-4">
                <div className={`w-3 h-3 rounded-full ${
                  task.priority === 'high' ? 'bg-red-500' :
                  task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                }`} />
                <div>
                  <p className="font-medium text-gray-800">{task.title}</p>
                  <p className="text-sm text-gray-500">{task.date}</p>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                task.status === 'completed' ? 'bg-green-100 text-green-700' :
                task.status === 'in-progress' ? 'bg-yellow-100 text-yellow-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {task.status === 'completed' ? 'Selesai' :
                 task.status === 'in-progress' ? 'Dikerjakan' : 'Pending'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderTasks = () => (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Daftar Tugas</h1>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-blue-700 transition">
          <Plus size={20} />
          <span>Tambah Tugas</span>
        </button>
      </div>

      <div className="flex space-x-2 overflow-x-auto">
        {['all', 'pending', 'in-progress', 'completed'].map(filter => (
          <button
            key={filter}
            className={`px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {filter === 'all' ? 'Semua' :
             filter === 'pending' ? 'Pending' :
             filter === 'in-progress' ? 'Dikerjakan' : 'Selesai'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4">
        {tasks.map(task => (
          <div key={task.id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2 flex-wrap">
                  <h3 className="text-lg font-bold text-gray-800">{task.title}</h3>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    task.priority === 'high' ? 'bg-red-100 text-red-700' :
                    task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {task.priority === 'high' ? 'Prioritas Tinggi' :
                     task.priority === 'medium' ? 'Prioritas Sedang' : 'Prioritas Rendah'}
                  </span>
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-500 flex-wrap">
                  <div className="flex items-center space-x-1">
                    <Calendar size={16} />
                    <span>{task.date}</span>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    task.status === 'completed' ? 'bg-green-100 text-green-700' :
                    task.status === 'in-progress' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {task.status === 'completed' ? 'Selesai' :
                     task.status === 'in-progress' ? 'Sedang Dikerjakan' : 'Pending'}
                  </span>
                </div>
              </div>
              <button className="text-red-500 hover:text-red-700 transition ml-4">
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderStatistics = () => {
    const stats = {
      total: tasks.length,
      pending: tasks.filter(t => t.status === 'pending').length,
      inProgress: tasks.filter(t => t.status === 'in-progress').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      highPriority: tasks.filter(t => t.priority === 'high').length,
      mediumPriority: tasks.filter(t => t.priority === 'medium').length,
      lowPriority: tasks.filter(t => t.priority === 'low').length
    };

    return (
      <div className="p-6 space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">Statistik</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Status Tugas</h2>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Pending</span>
                  <span className="font-bold text-gray-800">{stats.pending}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gray-500 h-3 rounded-full transition-all"
                    style={{ width: `${(stats.pending / stats.total) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Sedang Dikerjakan</span>
                  <span className="font-bold text-gray-800">{stats.inProgress}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-yellow-500 h-3 rounded-full transition-all"
                    style={{ width: `${(stats.inProgress / stats.total) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Selesai</span>
                  <span className="font-bold text-gray-800">{stats.completed}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-green-500 h-3 rounded-full transition-all"
                    style={{ width: `${(stats.completed / stats.total) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Prioritas Tugas</h2>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Prioritas Tinggi</span>
                  <span className="font-bold text-gray-800">{stats.highPriority}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-red-500 h-3 rounded-full transition-all"
                    style={{ width: `${(stats.highPriority / stats.total) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Prioritas Sedang</span>
                  <span className="font-bold text-gray-800">{stats.mediumPriority}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-yellow-500 h-3 rounded-full transition-all"
                    style={{ width: `${(stats.mediumPriority / stats.total) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Prioritas Rendah</span>
                  <span className="font-bold text-gray-800">{stats.lowPriority}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-green-500 h-3 rounded-full transition-all"
                    style={{ width: `${(stats.lowPriority / stats.total) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl shadow-md p-8 text-white">
          <h2 className="text-2xl font-bold mb-2">Produktivitas</h2>
          <p className="text-purple-100 mb-4">
            Anda telah menyelesaikan {stats.completed} dari {stats.total} tugas
          </p>
          <div className="w-full bg-white/20 rounded-full h-4">
            <div
              className="bg-white h-4 rounded-full flex items-center justify-end pr-2 transition-all"
              style={{ width: `${(stats.completed / stats.total) * 100}%` }}
            >
              <span className="text-xs font-bold text-purple-600">
                {Math.round((stats.completed / stats.total) * 100)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderProfile = () => (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Profil</h1>

      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-md p-8 text-white">
        <div className="flex items-center space-x-6">
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center flex-shrink-0">
            <User className="text-blue-600" size={48} />
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-1">Muhammad Ardan Fadli</h2>
            <p className="text-blue-100">NIM: 21120123140157</p>
            <p className="text-blue-100">Kelompok: 19</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Informasi Personal</h3>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Nama Lengkap</span>
              <span className="font-medium text-gray-800">Muhammad Ardan Fadli</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">NIM</span>
              <span className="font-medium text-gray-800">21120123140157</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Kelompok</span>
              <span className="font-medium text-gray-800">19</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Program Studi</span>
              <span className="font-medium text-gray-800">Teknik Komputer</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Tentang Aplikasi</h3>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Nama Aplikasi</span>
              <span className="font-medium text-gray-800">MeneJingApp</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Versi</span>
              <span className="font-medium text-gray-800">1.0.0</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Teknologi</span>
              <span className="font-medium text-gray-800">React PWA</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Tahun</span>
              <span className="font-medium text-gray-800">2025</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Fitur Aplikasi</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg">
            <CheckSquare className="text-blue-600 flex-shrink-0" size={24} />
            <div>
              <h4 className="font-medium text-gray-800">Manajemen Tugas</h4>
              <p className="text-sm text-gray-600">Kelola dan organisir tugas dengan mudah</p>
            </div>
          </div>
          <div className="flex items-start space-x-3 p-4 bg-purple-50 rounded-lg">
            <BarChart3 className="text-purple-600 flex-shrink-0" size={24} />
            <div>
              <h4 className="font-medium text-gray-800">Statistik</h4>
              <p className="text-sm text-gray-600">Visualisasi progres dan produktivitas</p>
            </div>
          </div>
          <div className="flex items-start space-x-3 p-4 bg-green-50 rounded-lg">
            <Clock className="text-green-600 flex-shrink-0" size={24} />
            <div>
              <h4 className="font-medium text-gray-800">Offline Mode</h4>
              <p className="text-sm text-gray-600">Bekerja tanpa koneksi internet</p>
            </div>
          </div>
          <div className="flex items-start space-x-3 p-4 bg-yellow-50 rounded-lg">
            <Home className="text-yellow-600 flex-shrink-0" size={24} />
            <div>
              <h4 className="font-medium text-gray-800">Dashboard</h4>
              <p className="text-sm text-gray-600">Ringkasan tugas dalam satu tempat</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <CheckSquare className="text-white" size={24} />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">MeneJingApp</h1>
          </div>
          <div className="text-sm text-gray-500 hidden sm:block">PWA Task Manager</div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto pb-20">
        {currentPage === 'home' && renderHome()}
        {currentPage === 'tasks' && renderTasks()}
        {currentPage === 'statistics' && renderStatistics()}
        {currentPage === 'profile' && renderProfile()}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-around py-3">
            <button
              onClick={() => setCurrentPage('home')}
              className={`flex flex-col items-center space-y-1 px-4 py-2 rounded-lg transition ${
                currentPage === 'home'
                  ? 'text-blue-600 bg-blue-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Home size={24} />
              <span className="text-xs font-medium">Beranda</span>
            </button>

            <button
              onClick={() => setCurrentPage('tasks')}
              className={`flex flex-col items-center space-y-1 px-4 py-2 rounded-lg transition ${
                currentPage === 'tasks'
                  ? 'text-blue-600 bg-blue-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <CheckSquare size={24} />
              <span className="text-xs font-medium">Tugas</span>
            </button>

            <button
              onClick={() => setCurrentPage('statistics')}
              className={`flex flex-col items-center space-y-1 px-4 py-2 rounded-lg transition ${
                currentPage === 'statistics'
                  ? 'text-blue-600 bg-blue-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <BarChart3 size={24} />
              <span className="text-xs font-medium">Statistik</span>
            </button>

            <button
              onClick={() => setCurrentPage('profile')}
              className={`flex flex-col items-center space-y-1 px-4 py-2 rounded-lg transition ${
                currentPage === 'profile'
                  ? 'text-blue-600 bg-blue-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <User size={24} />
              <span className="text-xs font-medium">Profil</span>
            </button>
          </div>
        </div>
      </nav>
    </div>
  );
}