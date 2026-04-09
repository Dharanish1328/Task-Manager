import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FiHome,
  FiCheckSquare,
  FiBarChart2,
  FiUsers,
  FiBookOpen,
  FiLogOut
} from 'react-icons/fi';

const Sidebar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/', icon: FiHome, label: 'Dashboard' },
    { path: '/tasks', icon: FiCheckSquare, label: 'Tasks' },
    { path: '/reports', icon: FiBarChart2, label: 'Reports' },
    { path: '/subjects', icon: FiBookOpen, label: 'Subjects' },
    ...(isAdmin ? [{ path: '/users', icon: FiUsers, label: 'Users' }] : [])
  ];

  return (
    <div className="bg-gray-900 text-white w-64 min-h-screen flex flex-col shadow-xl">
      <div className="p-5 border-b border-gray-800">
        <h1 className="text-xl font-bold text-white">AI Video Tasks</h1>
        <p className="text-sm text-gray-400 mt-2 truncate">
          {user?.full_name || user?.username}
        </p>
      </div>
      
      <nav className="flex-1 py-6 px-3">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition duration-200 ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800'
              }`
            }
          >
            <item.icon className="text-lg" />
            <span className="text-sm font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 border-t border-gray-800">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:bg-gray-800 rounded-lg w-full transition duration-200"
        >
          <FiLogOut className="text-lg" />
          <span className="text-sm font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;