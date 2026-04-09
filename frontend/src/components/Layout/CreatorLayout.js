import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FiHome,
  FiCheckSquare,
  FiUser,
  FiLogOut,
  FiBell
} from 'react-icons/fi';

const CreatorLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/', icon: FiHome, label: 'Dashboard' },
    { path: '/tasks', icon: FiCheckSquare, label: 'My Tasks' },
    { path: '/profile', icon: FiUser, label: 'My Profile' },
  ];

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg flex flex-col">
        <div className="p-5 border-b">
          <h1 className="text-xl font-bold text-gray-800">Creator Portal</h1>
          <p className="text-sm text-gray-600 mt-2 flex items-center gap-2">
            <FiUser className="text-gray-500" />
            {user?.full_name || user?.username}
          </p>
        </div>
        
        <nav className="flex-1 py-6 px-3">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-blue-50 rounded-lg mb-1 transition"
            >
              <item.icon className="text-gray-500" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        
        <div className="p-4 border-t">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-red-50 rounded-lg w-full transition"
          >
            <FiLogOut className="text-gray-500" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {/* Top Bar */}
        <div className="bg-white shadow-sm p-4 flex justify-between items-center sticky top-0 z-10">
          <h2 className="text-lg font-semibold text-gray-800">
            Welcome back, {user?.full_name || user?.username}!
          </h2>
          <button className="p-2 hover:bg-gray-100 rounded-full relative">
            <FiBell className="text-gray-600 text-xl" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
        </div>
        
        {/* Page Content */}
        <div className="p-8">
          {children}
        </div>
      </div>
    </div>
  );
};

export default CreatorLayout;