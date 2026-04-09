import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { 
  FiBookOpen, 
  FiChevronRight, 
  FiClock, 
  FiStar,
  FiPlayCircle,
  FiCheckCircle,
  FiLock,
  FiAward,
  FiTrendingUp
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const CreatorCourses = () => {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [enrolledCourses, setEnrolledCourses] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [subjectsRes, tasksRes] = await Promise.all([
        axios.get('http://localhost:8000/subjects/'),
        axios.get('http://localhost:8000/tasks/my-tasks')
      ]);
      
      setSubjects(subjectsRes.data);
      setMyTasks(tasksRes.data);
      
      // Get unique courses from tasks
      const courseIds = [...new Set(tasksRes.data.map(t => t.lesson_id))];
      setEnrolledCourses(courseIds);
      
    } catch (error) {
      toast.error('Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  };

  const fetchChapters = async (subjectId) => {
    try {
      const response = await axios.get(`http://localhost:8000/subjects/${subjectId}/chapters`);
      setChapters(response.data);
      setSelectedChapter(null);
      setLessons([]);
    } catch (error) {
      toast.error('Failed to fetch chapters');
    }
  };

  const fetchLessons = async (chapterId) => {
    try {
      const response = await axios.get(`http://localhost:8000/chapters/${chapterId}/lessons`);
      setLessons(response.data);
    } catch (error) {
      toast.error('Failed to fetch lessons');
    }
  };

  const handleSubjectClick = (subject) => {
    setSelectedSubject(subject);
    fetchChapters(subject.id);
  };

  const handleChapterClick = (chapter) => {
    setSelectedChapter(chapter);
    fetchLessons(chapter.id);
  };

  const isLessonCompleted = (lessonId) => {
    return myTasks.some(task => 
      task.lesson_id === lessonId && task.status === 'completed'
    );
  };

  const isLessonInProgress = (lessonId) => {
    return myTasks.some(task => 
      task.lesson_id === lessonId && task.status === 'in_progress'
    );
  };

  const getLessonStatus = (lessonId) => {
    if (isLessonCompleted(lessonId)) return 'completed';
    if (isLessonInProgress(lessonId)) return 'in_progress';
    return 'pending';
  };

  const getLessonIcon = (lessonId) => {
    const status = getLessonStatus(lessonId);
    switch(status) {
      case 'completed':
        return <FiCheckCircle className="text-green-500" />;
      case 'in_progress':
        return <FiPlayCircle className="text-blue-500" />;
      default:
        return <FiLock className="text-gray-400" />;
    }
  };

  const filteredSubjects = subjects.filter(subject =>
    subject.subject_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    subject.description?.toLowerCase().includes(searchTerm.toLowerCase())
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Learning Portal</h1>
          <p className="text-gray-600 mt-1">Browse courses and track your learning progress</p>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 w-64"
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-blue-100 text-sm">Total Courses</p>
              <p className="text-3xl font-bold mt-1">{subjects.length}</p>
            </div>
            <FiBookOpen className="text-4xl text-blue-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-green-100 text-sm">Enrolled</p>
              <p className="text-3xl font-bold mt-1">{enrolledCourses.length}</p>
            </div>
            <FiCheckCircle className="text-4xl text-green-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-purple-100 text-sm">Completed</p>
              <p className="text-3xl font-bold mt-1">
                {myTasks.filter(t => t.status === 'completed').length}
              </p>
            </div>
            <FiAward className="text-4xl text-purple-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-yellow-100 text-sm">In Progress</p>
              <p className="text-3xl font-bold mt-1">
                {myTasks.filter(t => t.status === 'in_progress').length}
              </p>
            </div>
            <FiTrendingUp className="text-4xl text-yellow-200" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Subjects Column */}
        <div className="bg-white rounded-lg shadow-lg">
          <div className="p-4 border-b bg-gray-50 rounded-t-lg">
            <h2 className="text-lg font-semibold">Available Courses</h2>
          </div>
          <div className="p-4 max-h-[500px] overflow-y-auto">
            {filteredSubjects.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No courses found</p>
            ) : (
              filteredSubjects.map((subject) => {
                const isEnrolled = enrolledCourses.includes(subject.id);
                
                return (
                  <div
                    key={subject.id}
                    className={`p-4 rounded-lg cursor-pointer mb-3 transition ${
                      selectedSubject?.id === subject.id 
                        ? 'bg-blue-50 border-2 border-blue-200' 
                        : 'hover:bg-gray-50 border border-gray-100'
                    }`}
                    onClick={() => handleSubjectClick(subject)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{subject.subject_name}</h3>
                          {isEnrolled && (
                            <span className="px-2 py-0.5 text-xs bg-green-100 text-green-800 rounded-full">
                              Enrolled
                            </span>
                          )}
                        </div>
                        {subject.description && (
                          <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                            {subject.description}
                          </p>
                        )}
                      </div>
                      <FiChevronRight className={`text-gray-400 ${
                        selectedSubject?.id === subject.id ? 'text-blue-500' : ''
                      }`} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Chapters Column */}
        <div className="bg-white rounded-lg shadow-lg">
          <div className="p-4 border-b bg-gray-50 rounded-t-lg">
            <h2 className="text-lg font-semibold">Chapters</h2>
            {selectedSubject && (
              <p className="text-sm text-gray-500 mt-1">{selectedSubject.subject_name}</p>
            )}
          </div>
          <div className="p-4 max-h-[500px] overflow-y-auto">
            {!selectedSubject ? (
              <div className="text-center py-12">
                <FiBookOpen className="mx-auto text-4xl text-gray-300 mb-3" />
                <p className="text-gray-500">Select a course to view chapters</p>
              </div>
            ) : chapters.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No chapters available</p>
            ) : (
              chapters.map((chapter) => (
                <div
                  key={chapter.id}
                  className={`p-4 rounded-lg cursor-pointer mb-3 transition ${
                    selectedChapter?.id === chapter.id 
                      ? 'bg-green-50 border-2 border-green-200' 
                      : 'hover:bg-gray-50 border border-gray-100'
                  }`}
                  onClick={() => handleChapterClick(chapter)}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">{chapter.chapter_name}</h3>
                      {chapter.order_index && (
                        <span className="text-xs text-gray-500 mt-1 block">
                          Chapter {chapter.order_index}
                        </span>
                      )}
                    </div>
                    <FiChevronRight className={`text-gray-400 ${
                      selectedChapter?.id === chapter.id ? 'text-green-500' : ''
                    }`} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Lessons Column */}
        <div className="bg-white rounded-lg shadow-lg">
          <div className="p-4 border-b bg-gray-50 rounded-t-lg">
            <h2 className="text-lg font-semibold">Lessons</h2>
            {selectedChapter && (
              <p className="text-sm text-gray-500 mt-1">{selectedChapter.chapter_name}</p>
            )}
          </div>
          <div className="p-4 max-h-[500px] overflow-y-auto">
            {!selectedChapter ? (
              <div className="text-center py-12">
                <FiPlayCircle className="mx-auto text-4xl text-gray-300 mb-3" />
                <p className="text-gray-500">Select a chapter to view lessons</p>
              </div>
            ) : lessons.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No lessons available</p>
            ) : (
              lessons.map((lesson) => {
                const status = getLessonStatus(lesson.id);
                const statusColors = {
                  completed: 'border-green-200 bg-green-50',
                  in_progress: 'border-blue-200 bg-blue-50',
                  pending: 'border-gray-200'
                };
                
                return (
                  <div
                    key={lesson.id}
                    className={`p-4 rounded-lg mb-3 border-2 transition ${statusColors[status]}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        {getLessonIcon(lesson.id)}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <h3 className="font-medium">{lesson.lesson_name}</h3>
                          {status === 'completed' && (
                            <span className="px-2 py-0.5 text-xs bg-green-100 text-green-800 rounded-full">
                              Completed
                            </span>
                          )}
                          {status === 'in_progress' && (
                            <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded-full">
                              In Progress
                            </span>
                          )}
                        </div>
                        
                        {lesson.description && (
                          <p className="text-sm text-gray-600 mt-1">{lesson.description}</p>
                        )}
                        
                        <div className="flex gap-3 mt-2 text-xs text-gray-500">
                          {lesson.duration_minutes && (
                            <span className="flex items-center gap-1">
                              <FiClock size={12} />
                              {lesson.duration_minutes} min
                            </span>
                          )}
                          {lesson.order_index && (
                            <span className="flex items-center gap-1">
                              <FiStar size={12} />
                              Lesson {lesson.order_index}
                            </span>
                          )}
                        </div>
                        
                        {status === 'pending' && (
                          <button className="mt-3 text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition">
                            Start Learning
                          </button>
                        )}
                        
                        {status === 'in_progress' && (
                          <Link
                            to="/tasks"
                            className="mt-3 text-sm bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition inline-block"
                          >
                            Continue Learning →
                          </Link>
                        )}
                        
                        {status === 'completed' && (
                          <button className="mt-3 text-sm bg-gray-100 text-gray-600 px-3 py-1 rounded cursor-default">
                            Completed ✓
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* My Progress Summary */}
      {selectedSubject && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Your Progress in {selectedSubject.subject_name}</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">{chapters.length}</p>
              <p className="text-sm text-gray-600">Total Chapters</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">
                {lessons.filter(l => isLessonCompleted(l.id)).length}
              </p>
              <p className="text-sm text-gray-600">Completed Lessons</p>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <p className="text-2xl font-bold text-yellow-600">
                {lessons.filter(l => isLessonInProgress(l.id)).length}
              </p>
              <p className="text-sm text-gray-600">In Progress</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-2xl font-bold text-purple-600">
                {lessons.length}
              </p>
              <p className="text-sm text-gray-600">Total Lessons</p>
            </div>
          </div>
          
          {/* Overall Progress Bar */}
          <div className="mt-6">
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Overall Progress</span>
              <span className="text-sm font-medium text-gray-700">
                {lessons.length > 0 
                  ? Math.round((lessons.filter(l => isLessonCompleted(l.id)).length / lessons.length) * 100)
                  : 0}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                style={{ 
                  width: `${lessons.length > 0 
                    ? (lessons.filter(l => isLessonCompleted(l.id)).length / lessons.length) * 100 
                    : 0}%` 
                }}
              ></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreatorCourses;