import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { FiDownload } from 'react-icons/fi';
import * as XLSX from 'xlsx';
import toast from 'react-hot-toast';

const AdminReports = () => {
  const [userPerformance, setUserPerformance] = useState([]);
  const [stageProgress, setStageProgress] = useState([]);
  const [delayedTasks, setDelayedTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  useEffect(() => {
    fetchReportData();
  }, [dateRange]);

  const fetchReportData = async () => {
    try {
      const [perfRes, stagesRes, delayedRes] = await Promise.all([
        axios.get('http://localhost:8000/reports/user-performance', { params: dateRange }),
        axios.get('http://localhost:8000/reports/stage-progress'),
        axios.get('http://localhost:8000/reports/delayed-tasks')
      ]);
      
      setUserPerformance(perfRes.data);
      setStageProgress(stagesRes.data);
      setDelayedTasks(delayedRes.data);
    } catch (error) {
      toast.error('Failed to fetch report data');
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();
    
    // Performance Sheet
    const perfSheet = XLSX.utils.json_to_sheet(userPerformance);
    XLSX.utils.book_append_sheet(wb, perfSheet, 'User Performance');
    
    // Delayed Tasks Sheet
    const delayedSheet = XLSX.utils.json_to_sheet(delayedTasks);
    XLSX.utils.book_append_sheet(wb, delayedSheet, 'Delayed Tasks');
    
    XLSX.writeFile(wb, `admin-report-${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Analytics & Reports</h1>
        <button
          onClick={exportToExcel}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          <FiDownload />
          Export to Excel
        </button>
      </div>

      {/* Date Range Filter */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Date Range</h2>
        <div className="flex gap-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Start Date</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
              className="border rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">End Date</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
              className="border rounded-lg px-3 py-2"
            />
          </div>
        </div>
      </div>

      {/* User Performance Chart */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">User Performance</h2>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={userPerformance}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="user_name" />
            <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
            <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
            <Tooltip />
            <Legend />
            <Bar yAxisId="left" dataKey="completion_rate" fill="#8884d8" name="Completion Rate %" />
            <Bar yAxisId="right" dataKey="avg_completion_days" fill="#82ca9d" name="Avg Days" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Stage Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Stage Progress</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={stageProgress}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ stage_name, percent }) => `${stage_name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="completion_rate"
                nameKey="stage_name"
              >
                {stageProgress.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Summary Stats */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Summary</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="text-gray-600">Total Users</span>
              <span className="font-bold text-xl">{userPerformance.length}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="text-gray-600">Delayed Tasks</span>
              <span className="font-bold text-xl text-red-600">{delayedTasks.length}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
              <span className="text-gray-600">Average Completion Rate</span>
              <span className="font-bold text-xl text-green-600">
                {userPerformance.length > 0 
                  ? (userPerformance.reduce((acc, curr) => acc + curr.completion_rate, 0) / userPerformance.length).toFixed(1)
                  : 0}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Delayed Tasks Table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold">Delayed Tasks</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Lesson</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Creator</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Days Delayed</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Current Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {delayedTasks.map((task) => (
                <tr key={task.task_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">{task.lesson_name}</td>
                  <td className="px-6 py-4">{task.creator_name}</td>
                  <td className="px-6 py-4">{new Date(task.due_date).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">
                      {task.days_delayed} days
                    </span>
                  </td>
                  <td className="px-6 py-4">{task.current_stage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;