import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FiEdit2, 
  FiTrash2, 
  FiUserPlus, 
  FiCheckCircle, 
  FiClock, 
  FiAlertCircle,
  FiUsers,
  FiUserCheck,
  FiEye,
  FiMail,
  FiPhone,
  FiCalendar,
  FiTrendingUp,
  FiFile,
  FiImage,
  FiVideo,
  FiMusic,
  FiDownload,
  FiFolder
} from 'react-icons/fi';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [filter, setFilter] = useState('all');
  const [userTasks, setUserTasks] = useState({});
  const [showUserTasks, setShowUserTasks] = useState(false);
  const [selectedUserTasks, setSelectedUserTasks] = useState([]);
  const [selectedUserName, setSelectedUserName] = useState('');
  
  // File upload states
  const [userFiles, setUserFiles] = useState([]);
  const [showFiles, setShowFiles] = useState(false);

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    full_name: '',
    phone: '',
    role: 'creator'
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axios.get('http://localhost:8000/users/');
      setUsers(response.data);
      // Fetch tasks for each user
      response.data.forEach(user => {
        if (user.role === 'creator') {
          fetchUserTasks(user.id);
        }
      });
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserTasks = async (userId) => {
    try {
      const response = await axios.get(`http://localhost:8000/tasks/?assigned_to=${userId}`);
      setUserTasks(prev => ({
        ...prev,
        [userId]: response.data
      }));
    } catch (error) {
      console.error(`Failed to fetch tasks for user ${userId}:`, error);
    }
  };

  const fetchUserFiles = async (userId, userName) => {
    try {
      const response = await axios.get(`http://localhost:8000/upload/admin/all-files?skip=0&limit=100`);
      // Filter files by user (this might need adjustment based on your API)
      const userUploadedFiles = response.data.filter(f => 
        f.uploaded_by_name?.includes(userName) || 
        f.uploaded_by_name === userName
      );
      setUserFiles(userUploadedFiles);
      setSelectedUserName(userName);
      setShowFiles(true);
    } catch (error) {
      toast.error('Failed to fetch user files');
    }
  };

  const handleViewTasks = (user) => {
    setSelectedUserName(user.full_name || user.username);
    setSelectedUserTasks(userTasks[user.id] || []);
    setShowUserTasks(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedUser) {
        await axios.put(`http://localhost:8000/users/${selectedUser.id}`, formData);
        toast.success('User updated successfully');
      } else {
        await axios.post('http://localhost:8000/users/', formData);
        toast.success('User created successfully');
      }
      setShowModal(false);
      resetForm();
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Operation failed');
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`http://localhost:8000/users/${selectedUser.id}`);
      toast.success('User deleted successfully');
      setShowDeleteDialog(false);
      fetchUsers();
    } catch (error) {
      toast.error('Failed to delete user');
    }
  };

  const resetForm = () => {
    setFormData({
      username: '',
      email: '',
      password: '',
      full_name: '',
      phone: '',
      role: 'creator'
    });
    setSelectedUser(null);
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      password: '',
      full_name: user.full_name || '',
      phone: user.phone || '',
      role: user.role
    });
    setShowModal(true);
  };

  const getFilteredUsers = () => {
    if (filter === 'all') return users;
    return users.filter(user => user.role === filter);
  };

  const getRoleBadgeColor = (role) => {
    return role === 'admin' 
      ? 'bg-purple-100 text-purple-800' 
      : 'bg-blue-100 text-blue-800';
  };

  const getStatusColor = (status) => {
    const colors = {
      completed: 'bg-green-100 text-green-800',
      in_progress: 'bg-blue-100 text-blue-800',
      pending: 'bg-yellow-100 text-yellow-800',
      overdue: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const calculateUserStats = (userId) => {
    const tasks = userTasks[userId] || [];
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const inProgress = tasks.filter(t => t.status === 'in_progress').length;
    const overdue = tasks.filter(t => 
      t.status !== 'completed' && new Date(t.due_date) < new Date()
    ).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    return { total, completed, inProgress, overdue, completionRate };
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg'].includes(ext)) {
      return <FiImage className="text-blue-500" />;
    } else if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(ext)) {
      return <FiVideo className="text-purple-500" />;
    } else if (['mp3', 'wav', 'ogg', 'm4a'].includes(ext)) {
      return <FiMusic className="text-green-500" />;
    }
    return <FiFile className="text-gray-500" />;
  };

  const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className={`text-2xl font-bold ${color}`}>{value}</p>
        </div>
        <Icon className={`text-2xl ${color}`} />
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  const admins = users.filter(u => u.role === 'admin').length;
  const creators = users.filter(u => u.role === 'creator').length;
  const activeUsers = users.filter(u => u.is_active).length;
  const filteredUsers = getFilteredUsers();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">User Management</h1>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <FiUserPlus />
          Add User
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          icon={FiUsers}
          label="Total Users"
          value={users.length}
          color="text-blue-600"
        />
        <StatCard
          icon={FiUserCheck}
          label="Admins"
          value={admins}
          color="text-purple-600"
        />
        <StatCard
          icon={FiUsers}
          label="Creators"
          value={creators}
          color="text-green-600"
        />
        <StatCard
          icon={FiCheckCircle}
          label="Active"
          value={activeUsers}
          color="text-teal-600"
        />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg transition ${
              filter === 'all' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 hover:bg-gray-200'
            }`}
          >
            All Users ({users.length})
          </button>
          <button
            onClick={() => setFilter('admin')}
            className={`px-4 py-2 rounded-lg transition ${
              filter === 'admin' 
                ? 'bg-purple-600 text-white' 
                : 'bg-gray-100 hover:bg-gray-200'
            }`}
          >
            Admins ({admins})
          </button>
          <button
            onClick={() => setFilter('creator')}
            className={`px-4 py-2 rounded-lg transition ${
              filter === 'creator' 
                ? 'bg-green-600 text-white' 
                : 'bg-gray-100 hover:bg-gray-200'
            }`}
          >
            Creators ({creators})
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tasks</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Progress</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredUsers.map((user) => {
                const stats = calculateUserStats(user.id);
                
                return (
                  <tr key={user.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                          {user.full_name?.charAt(0) || user.username.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium">{user.full_name || user.username}</p>
                          <p className="text-sm text-gray-500">@{user.username}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-sm">
                          <FiMail className="text-gray-400" size={14} />
                          <span>{user.email}</span>
                        </div>
                        {user.phone && (
                          <div className="flex items-center gap-1 text-sm text-gray-500">
                            <FiPhone className="text-gray-400" size={14} />
                            <span>{user.phone}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${getRoleBadgeColor(user.role)}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        user.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FiCheckCircle className="text-green-500" />
                        <span>{stats.completed}/{stats.total}</span>
                        {stats.overdue > 0 && (
                          <span className="text-xs text-red-600">({stats.overdue} overdue)</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${stats.completionRate}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-gray-600">{stats.completionRate}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {user.role === 'creator' && (
                          <>
                            <button
                              onClick={() => handleViewTasks(user)}
                              className="text-green-600 hover:text-green-900 p-2 hover:bg-green-50 rounded-lg transition"
                              title="View user tasks"
                            >
                              <FiEye size={18} />
                            </button>
                            <button
                              onClick={() => fetchUserFiles(user.id, user.full_name || user.username)}
                              className="text-purple-600 hover:text-purple-900 p-2 hover:bg-purple-50 rounded-lg transition"
                              title="View uploaded files"
                            >
                              <FiFolder size={18} />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => openEditModal(user)}
                          className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded-lg transition"
                          title="Edit user"
                        >
                          <FiEdit2 size={18} />
                        </button>
                        {user.role !== 'admin' && (
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setShowDeleteDialog(true);
                            }}
                            className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded-lg transition"
                            title="Delete user"
                          >
                            <FiTrash2 size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Tasks Modal */}
      <Modal 
        isOpen={showUserTasks} 
        onClose={() => setShowUserTasks(false)} 
        title={`${selectedUserName}'s Tasks`}
        size="lg"
      >
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {selectedUserTasks.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No tasks assigned to this user</p>
          ) : (
            selectedUserTasks.map((task) => (
              <div key={task.id} className="border rounded-lg p-4 hover:shadow-md transition">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold">{task.lesson_name}</h3>
                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                      <FiCalendar size={14} />
                      Due: {new Date(task.due_date).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(task.status)}`}>
                    {task.status}
                  </span>
                </div>
                
                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span>Progress</span>
                    <span>{task.progress || 0}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${task.progress || 0}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex gap-2">
                    <span className="text-xs px-2 py-1 bg-gray-100 rounded">
                      Priority: {task.priority}
                    </span>
                    <span className="text-xs px-2 py-1 bg-gray-100 rounded">
                      Stages: {task.completed_stages || 0}/6
                    </span>
                  </div>
                  <Link
                    to={`/tasks/${task.id}`}
                    className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                    onClick={() => setShowUserTasks(false)}
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </Modal>

      {/* User Files Modal */}
      <Modal 
        isOpen={showFiles} 
        onClose={() => setShowFiles(false)} 
        title={`${selectedUserName}'s Uploaded Files`}
        size="lg"
      >
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {userFiles.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No files uploaded yet</p>
          ) : (
            userFiles.map((file) => (
              <div key={file.id} className="border rounded-lg p-4 hover:shadow-md transition">
                <div className="flex items-start gap-3">
                  <div className="mt-1">
                    {getFileIcon(file.file_name)}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium">{file.file_name}</h3>
                        <p className="text-sm text-gray-500 mt-1">
                          Stage: {file.stage_name}
                        </p>
                        <div className="flex gap-4 mt-2 text-xs text-gray-500">
                          <span>Size: {formatFileSize(file.file_size)}</span>
                          <span>Uploaded: {new Date(file.uploaded_at).toLocaleString()}</span>
                        </div>
                      </div>
                      <a
                        href={`http://localhost:8000${file.file_url}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg transition"
                        title="Download file"
                      >
                        <FiDownload size={18} />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </Modal>

      {/* User Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={selectedUser ? 'Edit User' : 'Add User'}>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Username *</label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                required
                disabled={selectedUser}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {selectedUser ? 'Password (leave blank to keep unchanged)' : 'Password *'}
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                required={!selectedUser}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                placeholder="+1234567890"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              >
                <option value="creator">Creator</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          
          <div className="flex justify-end gap-2 mt-6">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="px-4 py-2 border rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              {selectedUser ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete User"
        message={`Are you sure you want to delete user "${selectedUser?.username}"? This action cannot be undone.`}
        type="danger"
      />
    </div>
  );
};

export default AdminUsers;