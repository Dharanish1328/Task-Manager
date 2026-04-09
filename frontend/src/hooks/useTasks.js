import { useState, useEffect, useCallback } from 'react';
import { tasksAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export const useTasks = (initialFilters = {}) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState(initialFilters);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  });

  const { user } = useAuth();

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters
      };
      
      const response = await tasksAPI.getAll(params);
      setTasks(response.data);
      setPagination({
        ...pagination,
        total: response.data.length,
        totalPages: Math.ceil(response.data.length / pagination.limit)
      });
      setError(null);
    } catch (err) {
      setError(err.message);
      toast.error('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = async (taskData) => {
    try {
      const response = await tasksAPI.create(taskData);
      setTasks(prev => [response.data, ...prev]);
      toast.success('Task created successfully');
      return response.data;
    } catch (err) {
      toast.error('Failed to create task');
      throw err;
    }
  };

  const updateTask = async (id, taskData) => {
    try {
      const response = await tasksAPI.update(id, taskData);
      setTasks(prev => prev.map(t => t.id === id ? response.data : t));
      toast.success('Task updated successfully');
      return response.data;
    } catch (err) {
      toast.error('Failed to update task');
      throw err;
    }
  };

  const deleteTask = async (id) => {
    try {
      await tasksAPI.delete(id);
      setTasks(prev => prev.filter(t => t.id !== id));
      toast.success('Task deleted successfully');
    } catch (err) {
      toast.error('Failed to delete task');
      throw err;
    }
  };

  const updateStage = async (stageId, stageData) => {
    try {
      const response = await tasksAPI.updateStage(stageId, stageData);
      
      // Update the task in state
      setTasks(prev => prev.map(task => {
        if (task.id === response.data.task_id) {
          return {
            ...task,
            stages: task.stages?.map(stage => 
              stage.id === stageId ? response.data : stage
            )
          };
        }
        return task;
      }));
      
      toast.success('Stage updated successfully');
      return response.data;
    } catch (err) {
      toast.error('Failed to update stage');
      throw err;
    }
  };

  const refreshTask = async (id) => {
    try {
      const response = await tasksAPI.getById(id);
      setTasks(prev => prev.map(t => t.id === id ? response.data : t));
    } catch (err) {
      console.error('Error refreshing task:', err);
    }
  };

  const setFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page
  };

  const clearFilters = () => {
    setFilters({});
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const goToPage = (page) => {
    setPagination(prev => ({ ...prev, page }));
  };

  const getTaskById = (id) => {
    return tasks.find(t => t.id === id);
  };

  const getTasksByStatus = (status) => {
    return tasks.filter(t => t.status === status);
  };

  const getOverdueTasks = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return tasks.filter(t => {
      if (t.status === 'completed') return false;
      const dueDate = new Date(t.due_date);
      dueDate.setHours(0, 0, 0, 0);
      return dueDate < today;
    });
  };

  const getTasksDueToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return tasks.filter(t => {
      const dueDate = new Date(t.due_date);
      dueDate.setHours(0, 0, 0, 0);
      return dueDate.getTime() === today.getTime();
    });
  };

  return {
    tasks,
    loading,
    error,
    filters,
    pagination,
    createTask,
    updateTask,
    deleteTask,
    updateStage,
    refreshTask,
    setFilter,
    clearFilters,
    goToPage,
    getTaskById,
    getTasksByStatus,
    getOverdueTasks,
    getTasksDueToday,
    fetchTasks
  };
};