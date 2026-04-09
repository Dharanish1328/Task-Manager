import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { 
  FiUsers, 
  FiCheckSquare, 
  FiClock, 
  FiAlertCircle,
  FiTrendingUp,
  FiDownload,
  FiUserCheck,
  FiUserX,
  FiCalendar,
  FiStar
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCreators: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    inProgressTasks: 0,
    overdueTasks: 0,
    activeCreators: 0
  });
  
  const [recentTasks, setRecentTasks] = useState([]);
  const [creators, setCreators] = useState([]);
  const [stageProgress, setStageProgress] = useState([]);
  const [weeklyActivity, setWeeklyActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#FF6B6B'];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, tasksRes, creatorsRes, stagesRes] = await Promise.all([
        axios.get('http://localhost:8000/reports/admin/stats'),
        axios.get('http://localhost:8000/tasks/?limit=10'),
        axios.get('http://localhost:8000/users/'),
        axios.get('http://localhost:8000/reports/stage-progress')
      ]);
      
      setStats(statsRes.data);
      setRecentTasks(tasksRes.data);
      setCreators(creatorsRes.data.filter(u => u.role === 'creator'));
      setStageProgress(stagesRes.data);
      
      // Generate weekly activity data
      const weekly = generateWeeklyData();
      setWeeklyActivity(weekly);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const generateWeeklyData = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map(day => ({
      day,
      completed: Math.floor(Math.random() * 8) + 2,
      created: Math.floor(Math.random() * 10) + 3,
      overdue: Math.floor(Math.random() * 3)
    }));
  };

  const StatCard = ({ title, value, icon: Icon, color, bgColor, subtitle }) => (
    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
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

  const CreatorCard = ({ creator }) => {
    const taskStats = {
      total: creator.total_tasks || 0,
      completed: creator.completed_tasks || 0,
      inProgress: creator.in_progress_tasks || 0
    };
    
    const completionRate = taskStats.total > 0 
      ? Math.round((taskStats.completed / taskStats.total) * 100) 
      : 0;

    return (
      <div className="bg-white rounded-lg shadow p-4 hover:shadow-lg transition">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
            {creator.full_name?.charAt(0) || creator.username?.charAt(0)}
          </div>
          <div>
            <h3 className="font-semibold">{creator.full_name || creator.username}</h3>
            <p className="text-xs text-gray-500">{creator.email}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-3 gap-2 text-center mb-3">
          <div>
            <p className="text-lg font-bold text-blue-600">{taskStats.total}</p>
            <p className="text-xs text-gray-500">Total</p>
          </div>
          <div>
            <p className="text-lg font-bold text-green-600">{taskStats.completed}</p>
            <p className="text-xs text-gray-500">Done</p>
          </div>
          <div>
            <p className="text-lg font-bold text-yellow-600">{taskStats.inProgress}</p>
            <p className="text-xs text-gray-500">In Prog</p>
          </div>
        </div>
        
        <div className="relative pt-1">
          <div className="flex mb-2 items-center justify-between">
            <div>
              <span className="text-xs font-semibold inline-block text-blue-600">
                Progress
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold inline-block text-blue-600">
                {completionRate}%
              </span>
            </div>
          </div>
          <div className="overflow-hidden h-2 text-xs flex rounded bg-blue-200">
            <div 
              style={{ width: `${completionRate}%` }}
              className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-600"
            ></div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  const pieData = [
    { name: 'Completed', value: stats.completedTasks, color: '#00C49F' },
    { name: 'In Progress', value: stats.inProgressTasks, color: '#FFBB28' },
    { name: 'Pending', value: stats.pendingTasks, color: '#0088FE' },
    { name: 'Overdue', value: stats.overdueTasks, color: '#FF8042' }
  ].filter(item => item.value > 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back, Admin! Here's your overview.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
          <FiDownload />
          Export Report
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          icon={FiUsers}
          color="text-blue-600"
          bgColor="bg-blue-100"
          subtitle={`${stats.totalCreators} creators`}
        />
        <StatCard
          title="Total Tasks"
          value={stats.totalTasks}
          icon={FiCheckSquare}
          color="text-green-600"
          bgColor="bg-green-100"
          subtitle={`${stats.completedTasks} completed`}
        />
        <StatCard
          title="In Progress"
          value={stats.inProgressTasks}
          icon={FiClock}
          color="text-yellow-600"
          bgColor="bg-yellow-100"
          subtitle={`${stats.pendingTasks} pending`}
        />
        <StatCard
          title="Overdue Tasks"
          value={stats.overdueTasks}
          icon={FiAlertCircle}
          color="text-red-600"
          bgColor="bg-red-100"
          subtitle="Need attention"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Distribution */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Task Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Stage Progress */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Stage Progress</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stageProgress}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="stage_name" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="completion_rate" fill="#8884d8" name="Completion Rate %" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Weekly Activity */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-lg font-semibold mb-4">Weekly Activity</h2>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={weeklyActivity}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey="completed" stackId="1" stroke="#00C49F" fill="#00C49F" />
            <Area type="monotone" dataKey="created" stackId="1" stroke="#0088FE" fill="#0088FE" />
            <Area type="monotone" dataKey="overdue" stackId="1" stroke="#FF8042" fill="#FF8042" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Creators Performance */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Creators Performance</h2>
          <span className="text-sm text-gray-500">{creators.length} active creators</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {creators.slice(0, 8).map(creator => (
            <CreatorCard key={creator.id} creator={creator} />
          ))}
        </div>
        
        {creators.length > 8 && (
          <div className="mt-4 text-center">
            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              View All {creators.length} Creators →
            </button>
          </div>
        )}
      </div>

      {/* Recent Tasks Table */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="p-6 border-b bg-gray-50">
          <h2 className="text-lg font-semibold">Recent Tasks</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Task</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Creator</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Due Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Progress</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Priority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {recentTasks.map((task) => {
                const isOverdue = new Date(task.due_date) < new Date() && task.status !== 'completed';
                
                return (
                  <tr key={task.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 font-medium">{task.lesson_name}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-xs">
                          {task.assignee_name?.charAt(0) || 'U'}
                        </div>
                        <span>{task.assignee_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <FiCalendar className="text-gray-400" />
                        <span className={isOverdue ? 'text-red-600 font-medium' : ''}>
                          {new Date(task.due_date).toLocaleDateString()}
                          {isOverdue && ' ⚠️'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        task.status === 'completed' ? 'bg-green-100 text-green-800' :
                        task.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                        task.status === 'overdue' || isOverdue ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {task.status === 'overdue' ? 'overdue' : 
                         isOverdue ? 'overdue' : task.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${task.progress || 0}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-gray-600">{task.progress || 0}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        task.priority === 'high' ? 'bg-red-100 text-red-800' :
                        task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {task.priority}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;