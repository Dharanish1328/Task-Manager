// Date formatting
export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatDateTime = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatRelativeTime = (date) => {
  if (!date) return '';
  
  const now = new Date();
  const then = new Date(date);
  const diffInSeconds = Math.floor((now - then) / 1000);
  
  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
  
  return formatDate(date);
};

// Status helpers
export const getStatusColor = (status) => {
  const colors = {
    pending: 'bg-yellow-100 text-yellow-800',
    in_progress: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    overdue: 'bg-red-100 text-red-800',
    blocked: 'bg-gray-100 text-gray-800'
  };
  return colors[status] || colors.pending;
};

export const getStatusIcon = (status) => {
  const icons = {
    pending: '⏳',
    in_progress: '🔄',
    completed: '✅',
    overdue: '⚠️',
    blocked: '🚫'
  };
  return icons[status] || '📋';
};

export const getPriorityColor = (priority) => {
  const colors = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800'
  };
  return colors[priority] || colors.medium;
};

export const getPriorityIcon = (priority) => {
  const icons = {
    low: '🟢',
    medium: '🟡',
    high: '🔴'
  };
  return icons[priority] || '⚪';
};

// Validation helpers
export const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const isValidPhone = (phone) => {
  const re = /^\+?[1-9]\d{1,14}$/;
  return re.test(phone);
};

export const isOverdue = (dueDate) => {
  if (!dueDate) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  return due < today;
};

export const getDaysOverdue = (dueDate) => {
  if (!dueDate) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  
  if (due >= today) return 0;
  
  const diffTime = Math.abs(today - due);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

// File helpers
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const getFileIcon = (filename) => {
  const ext = filename.split('.').pop().toLowerCase();
  
  const icons = {
    // Images
    jpg: '🖼️', jpeg: '🖼️', png: '🖼️', gif: '🎨', svg: '🎨',
    // Videos
    mp4: '🎬', mov: '🎬', avi: '🎬', mkv: '🎬',
    // Audio
    mp3: '🎵', wav: '🎵', ogg: '🎵',
    // Documents
    pdf: '📄', doc: '📝', docx: '📝', txt: '📃',
    // Other
    zip: '🗜️', rar: '🗜️'
  };
  
  return icons[ext] || '📁';
};

// Truncate text
export const truncateText = (text, length = 50) => {
  if (!text) return '';
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
};

// Calculate progress
export const calculateProgress = (stages) => {
  if (!stages || stages.length === 0) return 0;
  
  const completed = stages.filter(s => s.stage_status === 'completed').length;
  return Math.round((completed / stages.length) * 100);
};

// Group tasks by status
export const groupTasksByStatus = (tasks) => {
  return tasks.reduce((acc, task) => {
    const status = task.status;
    if (!acc[status]) acc[status] = [];
    acc[status].push(task);
    return acc;
  }, {});
};

// Filter tasks
export const filterTasks = (tasks, filters) => {
  return tasks.filter(task => {
    let match = true;
    
    if (filters.status && task.status !== filters.status) match = false;
    if (filters.priority && task.priority !== filters.priority) match = false;
    if (filters.assigned_to && task.assigned_to !== filters.assigned_to) match = false;
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const taskName = (task.lesson_name || '').toLowerCase();
      const assignee = (task.assignee_name || '').toLowerCase();
      
      if (!taskName.includes(searchLower) && !assignee.includes(searchLower)) {
        match = false;
      }
    }
    
    return match;
  });
};

// Sort tasks
export const sortTasks = (tasks, sortBy = 'due_date', sortOrder = 'asc') => {
  return [...tasks].sort((a, b) => {
    let aVal = a[sortBy];
    let bVal = b[sortBy];
    
    if (sortBy === 'due_date') {
      aVal = new Date(aVal);
      bVal = new Date(bVal);
    }
    
    if (sortOrder === 'asc') {
      return aVal > bVal ? 1 : -1;
    } else {
      return aVal < bVal ? 1 : -1;
    }
  });
};