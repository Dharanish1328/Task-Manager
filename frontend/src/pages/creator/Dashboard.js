import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { 
  FiCheckCircle, 
  FiClock, 
  FiAlertCircle,
  FiTrendingUp,
  FiArrowRight,
  FiCalendar,
  FiBarChart2
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const CreatorDashboard = () => {
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    pendingTasks: 0,
    overdueTasks: 0,
    completionRate: 0
  });
  
  const [recentTasks, setRecentTasks] = useState([]);
  const [stageProgress, setStageProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch creator stats
      const statsRes = await axios.get('http://localhost:8000/reports/creator-stats');
      setStats(statsRes.data);
      
      // Fetch my tasks
      const tasksRes = await axios.get('http://localhost:8000/tasks/my-tasks');
      setRecentTasks(tasksRes.data.slice(0, 5)); // Get only 5 most recent
      
      // Fetch stage progress
      const stagesRes = await axios.get('http://localhost:8000/reports/stage-progress');
      setStageProgress(stagesRes.data);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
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

  const StatCard = ({ title, value, icon: Icon, color, bgColor, subtitle }) => (
    <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold mt-2">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-4 rounded-full ${bgColor}`}>
          <Icon className={`text-2xl ${color}`} />
        </div>
      </div>
    </div>
  );

  const ProgressBar = ({ label, value, color = 'blue' }) => (
    <div className="mb-4">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium">{value}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div 
          className={`bg-${color}-600 h-2.5 rounded-full transition-all duration-300`}
          style={{ width: `${value}%` }}
        ></div>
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">My Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back! Here's your task overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Tasks"
          value={stats.totalTasks}
          icon={FiTrendingUp}
          color="text-blue-600"
          bgColor="bg-blue-100"
          subtitle="All assigned tasks"
        />
        <StatCard
          title="Completed"
          value={stats.completedTasks}
          icon={FiCheckCircle}
          color="text-green-600"
          bgColor="bg-green-100"
          subtitle={`${stats.completionRate}% completion rate`}
        />
        <StatCard
          title="In Progress"
          value={stats.inProgressTasks}
          icon={FiClock}
          color="text-yellow-600"
          bgColor="bg-yellow-100"
          subtitle="Active tasks"
        />
        <StatCard
          title="Overdue"
          value={stats.overdueTasks}
          icon={FiAlertCircle}
          color="text-red-600"
          bgColor="bg-red-100"
          subtitle="Need attention"
        />
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Progress Card */}
        <div className="bg-white rounded-lg shadow p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <FiBarChart2 className="text-blue-600" />
            My Progress Overview
          </h2>
          
          <div className="space-y-6">
            {/* Overall Progress */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium">Overall Completion</span>
                <span className="text-2xl font-bold text-blue-600">
                  {stats.totalTasks > 0 
                    ? Math.round((stats.completedTasks / stats.totalTasks) * 100) 
                    : 0}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div 
                  className="bg-blue-600 h-4 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${stats.totalTasks > 0 
                      ? (stats.completedTasks / stats.totalTasks) * 100 
                      : 0}%` 
                  }}
                ></div>
              </div>
            </div>

            {/* Stage Progress */}
            {stageProgress.length > 0 && (
              <div>
                <h3 className="font-medium mb-3">Stage-wise Progress</h3>
                <div className="space-y-3">
                  {stageProgress.map((stage, index) => (
                    <div key={index}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">{stage.stage_name}</span>
                        <span className="font-medium">{stage.completion_rate}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full"
                          style={{ width: `${stage.completion_rate}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats Card */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Task Summary</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="text-blue-700">Pending</span>
              <span className="text-2xl font-bold text-blue-700">{stats.pendingTasks}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
              <span className="text-yellow-700">In Progress</span>
              <span className="text-2xl font-bold text-yellow-700">{stats.inProgressTasks}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-green-700">Completed</span>
              <span className="text-2xl font-bold text-green-700">{stats.completedTasks}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
              <span className="text-red-700">Overdue</span>
              <span className="text-2xl font-bold text-red-700">{stats.overdueTasks}</span>
            </div>
          </div>
          
          {/* Quick Actions */}
          <div className="mt-6">
            <Link 
              to="/tasks" 
              className="block w-full text-center bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-medium"
            >
              View All Tasks
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Tasks */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <FiCalendar className="text-blue-600" />
            Recent Tasks
          </h2>
          <Link to="/tasks" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
            View All
          </Link>
        </div>
        
        <div className="divide-y">
          {recentTasks.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-gray-500 mb-2">No tasks assigned yet</p>
              <p className="text-sm text-gray-400">Tasks will appear here once assigned by admin</p>
            </div>
          ) : (
            recentTasks.map((task) => {
              const isOverdue = task.status !== 'completed' && new Date(task.due_date) < new Date();
              
              return (
                <div key={task.id} className="p-6 hover:bg-gray-50 transition">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{task.lesson_name}</h3>
                      <div className="flex items-center gap-4 mt-2">
                        <p className="text-sm text-gray-500 flex items-center gap-1">
                          <FiCalendar size={14} />
                          Due: {new Date(task.due_date).toLocaleDateString()}
                        </p>
                        <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(isOverdue ? 'overdue' : task.status)}`}>
                          {isOverdue ? 'overdue' : task.status}
                        </span>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          task.priority === 'high' ? 'bg-red-100 text-red-800' :
                          task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {task.priority}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="mt-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span>Progress</span>
                      <span>{task.progress || 0}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all"
                        style={{ width: `${task.progress || 0}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {task.completed_stages || 0}/{task.total_stages || 6} stages completed
                    </p>
                  </div>
                  
                  <Link 
                    to={`/tasks/${task.id}`}
                    className="mt-3 inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-medium"
                  >
                    View Details
                    <FiArrowRight size={14} />
                  </Link>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Empty State when no tasks */}
      {recentTasks.length === 0 && (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <div className="max-w-md mx-auto">
            <div className="bg-blue-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiTrendingUp className="text-3xl text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Tasks Yet</h3>
            <p className="text-gray-500 mb-6">
              You don't have any tasks assigned at the moment. Tasks will appear here once the admin assigns them to you.
            </p>
            <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
              <p className="font-medium mb-2">What to expect:</p>
              <ul className="space-y-2 text-left">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                  Each task has 6 workflow stages
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                  Update stage status as you complete them
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                  Upload files for each stage
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                  Track your progress in real-time
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreatorDashboard;