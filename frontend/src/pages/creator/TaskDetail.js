import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  FiArrowLeft, 
  FiCheckCircle, 
  FiClock, 
  FiUpload,
  FiDownload,
  FiX,
  FiFile,
  FiImage,
  FiVideo,
  FiMusic,
  FiCheck
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const CreatorTaskDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [task, setTask] = useState(null);
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedStage, setSelectedStage] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const STAGES = [
    "AI Image Creation",
    "Image Voice-over",
    "Screen Recording",
    "Screen Voice-over",
    "AI Audio Track",
    "Video Editing"
  ];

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
      navigate('/tasks');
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
      toast.success(`Stage ${newStatus.replace('_', ' ')} successfully`);
      fetchTaskDetails();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update stage');
    } finally {
      setUpdating(false);
    }
  };

  const handleFileUpload = async () => {
    if (!uploadFile || !selectedStage) return;

    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('stage_name', selectedStage.stage_name);

    try {
      // Simulate upload progress
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(interval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const response = await axios.post(
        `http://localhost:8000/upload/task/${id}/stage/${selectedStage.id}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percentCompleted);
          },
        }
      );

      clearInterval(interval);
      setUploadProgress(100);
      
      setTimeout(() => {
        toast.success('File uploaded successfully');
        setShowUploadModal(false);
        setUploadFile(null);
        setUploadProgress(0);
        fetchTaskDetails(); // Refresh to show uploaded file
      }, 500);

    } catch (error) {
      toast.error(error.response?.data?.detail || 'Upload failed');
      setUploadProgress(0);
    } finally {
      setUploading(false);
    }
  };

  const getStageIcon = (status) => {
    switch(status) {
      case 'completed':
        return <FiCheckCircle className="text-green-500 text-xl" />;
      case 'in_progress':
        return <FiClock className="text-blue-500 text-xl" />;
      default:
        return <div className="w-5 h-5 rounded-full border-2 border-gray-300" />;
    }
  };

  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'bmp'].includes(ext)) {
      return <FiImage className="text-blue-500" />;
    } else if (['mp4', 'mov', 'avi', 'mkv'].includes(ext)) {
      return <FiVideo className="text-purple-500" />;
    } else if (['mp3', 'wav', 'ogg'].includes(ext)) {
      return <FiMusic className="text-green-500" />;
    }
    return <FiFile className="text-gray-500" />;
  };

  const calculateProgress = () => {
    if (!stages.length) return 0;
    const completed = stages.filter(s => s.stage_status === 'completed').length;
    const inProgress = stages.filter(s => s.stage_status === 'in_progress').length;
    return {
      completed,
      inProgress,
      pending: stages.length - completed - inProgress,
      percentage: Math.round((completed / stages.length) * 100)
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Task not found</p>
      </div>
    );
  }

  const progress = calculateProgress();
  const isOverdue = new Date(task.due_date) < new Date() && task.status !== 'completed';

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition"
      >
        <FiArrowLeft />
        Back to Tasks
      </button>

      {/* Task Header */}
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              {task.lesson_name}
            </h1>
            <div className="flex gap-4 text-sm text-gray-600">
              <span>Task #{task.id}</span>
              <span>•</span>
              <span className={isOverdue ? 'text-red-600 font-medium' : ''}>
                Due: {new Date(task.due_date).toLocaleDateString()}
                {isOverdue && ' (Overdue)'}
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <span className={`px-3 py-1 text-sm rounded-full ${
              task.status === 'completed' ? 'bg-green-100 text-green-800' :
              task.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
              isOverdue ? 'bg-red-100 text-red-800' :
              'bg-yellow-100 text-yellow-800'
            }`}>
              {task.status === 'overdue' ? 'overdue' : 
               isOverdue ? 'overdue' : task.status}
            </span>
            <span className={`px-3 py-1 text-sm rounded-full ${
              task.priority === 'high' ? 'bg-red-100 text-red-800' :
              task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
              'bg-green-100 text-green-800'
            }`}>
              {task.priority} priority
            </span>
          </div>
        </div>

        {/* Progress Overview */}
        <div className="grid grid-cols-4 gap-4 mt-6">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <p className="text-2xl font-bold text-blue-600">{progress.completed}</p>
            <p className="text-xs text-gray-600">Completed</p>
          </div>
          <div className="text-center p-3 bg-yellow-50 rounded-lg">
            <p className="text-2xl font-bold text-yellow-600">{progress.inProgress}</p>
            <p className="text-xs text-gray-600">In Progress</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-gray-600">{progress.pending}</p>
            <p className="text-xs text-gray-600">Pending</p>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <p className="text-2xl font-bold text-green-600">{progress.percentage}%</p>
            <p className="text-xs text-gray-600">Complete</p>
          </div>
        </div>

        {/* Main Progress Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-sm mb-1">
            <span className="font-medium">Overall Progress</span>
            <span className="font-medium">{progress.percentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-blue-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${progress.percentage}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Stages */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-lg font-semibold mb-6">Workflow Stages</h2>
        <div className="space-y-4">
          {stages.map((stage, index) => {
            const isCurrentStage = stage.stage_status === 'in_progress';
            const isCompleted = stage.stage_status === 'completed';
            const isPending = stage.stage_status === 'pending';
            const canStart = index === 0 || stages[index - 1]?.stage_status === 'completed';
            
            return (
              <div 
                key={stage.id} 
                className={`border rounded-lg p-4 transition ${
                  isCurrentStage ? 'border-blue-300 bg-blue-50' :
                  isCompleted ? 'border-green-300 bg-green-50' :
                  'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium ${
                      isCompleted ? 'bg-green-500 text-white' :
                      isCurrentStage ? 'bg-blue-500 text-white' :
                      'bg-gray-200 text-gray-600'
                    }`}>
                      {index + 1}
                    </span>
                    {getStageIcon(stage.stage_status)}
                    <span className={`font-medium ${
                      isCompleted ? 'text-green-700' :
                      isCurrentStage ? 'text-blue-700' :
                      'text-gray-700'
                    }`}>
                      {stage.stage_name}
                    </span>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    isCompleted ? 'bg-green-100 text-green-800' :
                    isCurrentStage ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {stage.stage_status.replace('_', ' ')}
                  </span>
                </div>
                
                {/* Uploaded File Display */}
                {stage.file_url && (
                  <div className="ml-11 mb-3 p-2 bg-gray-50 rounded-lg flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getFileIcon(stage.file_url)}
                      <span className="text-sm text-gray-600">
                        {stage.file_url.split('/').pop()}
                      </span>
                    </div>
                    <a 
                      href={`http://localhost:8000${stage.file_url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <FiDownload />
                    </a>
                  </div>
                )}
                
                {stage.notes && (
                  <p className="text-gray-600 text-sm ml-11 mb-3 bg-gray-50 p-2 rounded">
                    📝 {stage.notes}
                  </p>
                )}
                
                <div className="flex items-center justify-between ml-11">
                  <div className="text-xs text-gray-500">
                    Last updated: {new Date(stage.last_updated).toLocaleString()}
                  </div>
                  
                  <div className="flex gap-2">
                    {/* Start button - only if pending and can start */}
                    {isPending && canStart && (
                      <button
                        onClick={() => updateStageStatus(stage.id, 'in_progress')}
                        disabled={updating}
                        className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 flex items-center gap-1"
                      >
                        <FiClock />
                        Start Stage
                      </button>
                    )}
                    
                    {/* Complete button - only if in progress */}
                    {isCurrentStage && (
                      <button
                        onClick={() => updateStageStatus(stage.id, 'completed')}
                        disabled={updating}
                        className="text-sm bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-50 flex items-center gap-1"
                      >
                        <FiCheck />
                        Mark Complete
                      </button>
                    )}
                    
                    {/* Upload button - only if stage is active (in progress or next in line) */}
                    {(isCurrentStage || (isPending && canStart)) && (
                      <button
                        onClick={() => {
                          setSelectedStage(stage);
                          setShowUploadModal(true);
                        }}
                        className="text-sm border border-blue-300 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition flex items-center gap-1"
                      >
                        <FiUpload />
                        Upload
                      </button>
                    )}
                    
                    {/* Completed badge */}
                    {isCompleted && (
                      <div className="text-sm text-green-600 font-medium flex items-center gap-1">
                        <FiCheckCircle />
                        Completed
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && selectedStage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Upload File</h3>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setUploadFile(null);
                  setUploadProgress(0);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <FiX size={20} />
              </button>
            </div>
            
            <p className="text-sm text-gray-600 mb-4">
              Stage: <span className="font-medium">{selectedStage.stage_name}</span>
            </p>
            
            <div className="space-y-4">
              {/* File Input */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition">
                <input
                  type="file"
                  id="file-upload"
                  className="hidden"
                  onChange={(e) => setUploadFile(e.target.files[0])}
                  accept=".jpg,.jpeg,.png,.gif,.mp4,.mov,.avi,.mp3,.wav,.pdf,.doc,.docx"
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer flex flex-col items-center gap-2"
                >
                  <FiUpload className="text-3xl text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {uploadFile ? uploadFile.name : 'Click to upload or drag and drop'}
                  </span>
                  <span className="text-xs text-gray-400">
                    Supported: Images, Videos, Audio, Documents (Max 100MB)
                  </span>
                </label>
              </div>

              {/* Upload Progress */}
              {uploadProgress > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Uploading...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => {
                    setShowUploadModal(false);
                    setUploadFile(null);
                    setUploadProgress(0);
                  }}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50 transition"
                  disabled={uploading}
                >
                  Cancel
                </button>
                <button
                  onClick={handleFileUpload}
                  disabled={!uploadFile || uploading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 flex items-center gap-2"
                >
                  {uploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      Uploading...
                    </>
                  ) : (
                    <>
                      <FiUpload />
                      Upload
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreatorTaskDetail;