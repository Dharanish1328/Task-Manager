import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FiArrowLeft, FiCheckCircle, FiClock, FiUpload } from 'react-icons/fi';
import toast from 'react-hot-toast';

const TaskDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [task, setTask] = useState(null);
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchTaskDetails();
  }, [id]);

  const fetchTaskDetails = async () => {
    try {
      const [taskRes, stagesRes] = await Promise.all([
        axios.get(`http://localhost:8000/tasks/${id}`),
        axios.get(`http://localhost:8000/tasks/${id}/stages`)
      ]);
      setTask(taskRes.data);
      setStages(stagesRes.data);
    } catch (error) {
      console.error('Error fetching task details:', error);
      toast.error('Failed to fetch task details');
    } finally {
      setLoading(false);
    }
  };

  const updateStageStatus = async (stageId, newStatus) => {
    setUpdating(true);
    try {
      await axios.put(`http://localhost:8000/tasks/stages/${stageId}`, {
        stage_status: newStatus
      });
      toast.success('Stage updated successfully');
      fetchTaskDetails();
    } catch (error) {
      toast.error('Failed to update stage');
    } finally {
      setUpdating(false);
    }
  };

  const getStageIcon = (status) => {
    switch(status) {
      case 'completed':
        return <FiCheckCircle className="text-green-500" />;
      case 'in_progress':
        return <FiClock className="text-blue-500" />;
      default:
        return <div className="w-5 h-5 rounded-full border-2 border-gray-300" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="p-6">
        <div className="bg-red-50 text-red-800 p-4 rounded-lg">
          Task not found
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <FiArrowLeft />
        Back
      </button>
      
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="p-6 border-b">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">
                {task.lesson_name || `Lesson #${task.lesson_id}`}
              </h1>
              <p className="text-gray-600">
                Assigned to: {task.assignee_name || `User #${task.assigned_to}`}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Due Date</p>
              <p className={`text-lg font-semibold ${
                new Date(task.due_date) < new Date() && task.status !== 'completed'
                  ? 'text-red-600'
                  : 'text-gray-800'
              }`}>
                {task.due_date}
              </p>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Workflow Stages</h2>
          <div className="space-y-4">
            {stages.map((stage, index) => (
              <div key={stage.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    {getStageIcon(stage.stage_status)}
                    <span className="font-medium">{stage.stage_name}</span>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    stage.stage_status === 'completed' ? 'bg-green-100 text-green-800' :
                    stage.stage_status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {stage.stage_status.replace('_', ' ')}
                  </span>
                </div>
                
                {stage.notes && (
                  <p className="text-gray-600 text-sm ml-8 mb-2">{stage.notes}</p>
                )}
                
                <div className="flex items-center justify-between ml-8 mt-3">
                  <div className="text-xs text-gray-500">
                    Last updated: {new Date(stage.last_updated).toLocaleString()}
                  </div>
                  
                  {user?.role === 'creator' && task.assigned_to === user.id && (
                    <div className="flex gap-2">
                      {stage.stage_status !== 'completed' && (
                        <>
                          {stage.stage_status === 'pending' && (
                            <button
                              onClick={() => updateStageStatus(stage.id, 'in_progress')}
                              disabled={updating}
                              className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 disabled:opacity-50"
                            >
                              Start
                            </button>
                          )}
                          {stage.stage_status === 'in_progress' && (
                            <button
                              onClick={() => updateStageStatus(stage.id, 'completed')}
                              disabled={updating}
                              className="text-sm bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 disabled:opacity-50"
                            >
                              Complete
                            </button>
                          )}
                          <button className="text-sm border px-3 py-1 rounded hover:bg-gray-50 flex items-center gap-1">
                            <FiUpload />
                            Upload
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetail;