import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiPlus, FiEdit2, FiTrash2, FiChevronRight } from 'react-icons/fi';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import toast from 'react-hot-toast';

const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [showChapterModal, setShowChapterModal] = useState(false);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  
  // Delete states
  const [deleteType, setDeleteType] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  
  // Form states
  const [subjectForm, setSubjectForm] = useState({ subject_name: '', description: '' });
  const [chapterForm, setChapterForm] = useState({ 
    chapter_name: '', 
    description: '', 
    order_index: 1,
    subject_id: null 
  });
  const [lessonForm, setLessonForm] = useState({ 
    lesson_name: '', 
    description: '', 
    duration_minutes: 15, 
    order_index: 1,
    chapter_id: null 
  });

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const response = await axios.get('http://localhost:8000/subjects/');
      setSubjects(response.data);
    } catch (error) {
      toast.error('Failed to fetch subjects');
    } finally {
      setLoading(false);
    }
  };

  const fetchChapters = async (subjectId) => {
    try {
      const response = await axios.get(`http://localhost:8000/subjects/${subjectId}/chapters`);
      setChapters(response.data);
      setLessons([]); // Clear lessons when subject changes
      setSelectedChapter(null); // Clear selected chapter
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

  const handleSubjectSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedSubject) {
        await axios.put(`http://localhost:8000/subjects/${selectedSubject.id}`, subjectForm);
        toast.success('Subject updated successfully');
      } else {
        await axios.post('http://localhost:8000/subjects/', subjectForm);
        toast.success('Subject created successfully');
      }
      setShowSubjectModal(false);
      resetForms();
      fetchSubjects();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Operation failed');
    }
  };

  const handleChapterSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { 
        ...chapterForm, 
        subject_id: selectedSubject.id 
      };
      await axios.post('http://localhost:8000/chapters/', data);
      toast.success('Chapter created successfully');
      setShowChapterModal(false);
      setChapterForm({ chapter_name: '', description: '', order_index: 1, subject_id: null });
      fetchChapters(selectedSubject.id);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create chapter');
    }
  };

  const handleLessonSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!selectedChapter) {
        toast.error('Please select a chapter first');
        return;
      }
      
      const data = { 
        ...lessonForm, 
        chapter_id: selectedChapter.id 
      };
      await axios.post('http://localhost:8000/lessons/', data);
      toast.success('Lesson created successfully');
      setShowLessonModal(false);
      setLessonForm({ 
        lesson_name: '', 
        description: '', 
        duration_minutes: 15, 
        order_index: 1,
        chapter_id: null 
      });
      fetchLessons(selectedChapter.id);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create lesson');
    }
  };

  const handleDelete = async () => {
    try {
      if (deleteType === 'subject') {
        await axios.delete(`http://localhost:8000/subjects/${deleteItem.id}`);
        toast.success('Subject deleted successfully');
        setSelectedSubject(null);
        setChapters([]);
        setLessons([]);
        fetchSubjects();
      } else if (deleteType === 'chapter') {
        await axios.delete(`http://localhost:8000/chapters/${deleteItem.id}`);
        toast.success('Chapter deleted successfully');
        if (selectedSubject) {
          fetchChapters(selectedSubject.id);
        }
        setSelectedChapter(null);
        setLessons([]);
      } else if (deleteType === 'lesson') {
        await axios.delete(`http://localhost:8000/lessons/${deleteItem.id}`);
        toast.success('Lesson deleted successfully');
        if (selectedChapter) {
          fetchLessons(selectedChapter.id);
        }
      }
      setShowDeleteDialog(false);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to delete');
    }
  };

  const resetForms = () => {
    setSubjectForm({ subject_name: '', description: '' });
    setChapterForm({ chapter_name: '', description: '', order_index: 1, subject_id: null });
    setLessonForm({ 
      lesson_name: '', 
      description: '', 
      duration_minutes: 15, 
      order_index: 1,
      chapter_id: null 
    });
    setSelectedSubject(null);
    setSelectedChapter(null);
  };

  const handleSubjectClick = (subject) => {
    setSelectedSubject(subject);
    setSelectedChapter(null);
    fetchChapters(subject.id);
  };

  const handleChapterClick = (chapter) => {
    setSelectedChapter(chapter);
    fetchLessons(chapter.id);
  };

  const openEditSubject = (subject, e) => {
    e.stopPropagation();
    setSubjectForm({ 
      subject_name: subject.subject_name, 
      description: subject.description || '' 
    });
    setSelectedSubject(subject);
    setShowSubjectModal(true);
  };

  const openDeleteSubject = (subject, e) => {
    e.stopPropagation();
    setDeleteType('subject');
    setDeleteItem(subject);
    setShowDeleteDialog(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Course Structure</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Subjects Column */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Subjects</h2>
            <button
              onClick={() => {
                resetForms();
                setShowSubjectModal(true);
              }}
              className="text-blue-600 hover:text-blue-800"
            >
              <FiPlus />
            </button>
          </div>
          <div className="p-4 max-h-[500px] overflow-y-auto">
            {subjects.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No subjects yet</p>
            ) : (
              subjects.map((subject) => (
                <div
                  key={subject.id}
                  className={`p-3 rounded-lg cursor-pointer mb-2 flex justify-between items-center ${
                    selectedSubject?.id === subject.id 
                      ? 'bg-blue-50 border border-blue-200' 
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => handleSubjectClick(subject)}
                >
                  <span className="font-medium">{subject.subject_name}</span>
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => openEditSubject(subject, e)}
                      className="text-gray-400 hover:text-blue-600"
                    >
                      <FiEdit2 size={14} />
                    </button>
                    <button
                      onClick={(e) => openDeleteSubject(subject, e)}
                      className="text-gray-400 hover:text-red-600"
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chapters Column */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Chapters</h2>
            {selectedSubject && (
              <button
                onClick={() => {
                  setChapterForm({ ...chapterForm, subject_id: selectedSubject.id });
                  setShowChapterModal(true);
                }}
                className="text-blue-600 hover:text-blue-800"
              >
                <FiPlus />
              </button>
            )}
          </div>
          <div className="p-4 max-h-[500px] overflow-y-auto">
            {!selectedSubject ? (
              <p className="text-gray-500 text-center py-4">Select a subject</p>
            ) : chapters.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No chapters yet</p>
            ) : (
              chapters.map((chapter) => (
                <div
                  key={chapter.id}
                  className={`p-3 rounded-lg cursor-pointer mb-2 flex justify-between items-center ${
                    selectedChapter?.id === chapter.id 
                      ? 'bg-green-50 border border-green-200' 
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => handleChapterClick(chapter)}
                >
                  <div>
                    <span className="font-medium">{chapter.chapter_name}</span>
                    {chapter.order_index && (
                      <span className="ml-2 text-xs text-gray-500">#{chapter.order_index}</span>
                    )}
                  </div>
                  <FiChevronRight className="text-gray-400" />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Lessons Column */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Lessons</h2>
            {selectedChapter && (
              <button
                onClick={() => {
                  setLessonForm({ ...lessonForm, chapter_id: selectedChapter.id });
                  setShowLessonModal(true);
                }}
                className="text-blue-600 hover:text-blue-800"
              >
                <FiPlus />
              </button>
            )}
          </div>
          <div className="p-4 max-h-[500px] overflow-y-auto">
            {!selectedChapter ? (
              <p className="text-gray-500 text-center py-4">Select a chapter</p>
            ) : lessons.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No lessons yet</p>
            ) : (
              lessons.map((lesson) => (
                <div key={lesson.id} className="p-3 rounded-lg mb-2 bg-gray-50 hover:bg-gray-100">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium">{lesson.lesson_name}</div>
                      {lesson.duration_minutes && (
                        <div className="text-xs text-gray-500 mt-1">
                          Duration: {lesson.duration_minutes} min
                        </div>
                      )}
                      {lesson.order_index && (
                        <div className="text-xs text-gray-500">
                          Order: #{lesson.order_index}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        setDeleteType('lesson');
                        setDeleteItem(lesson);
                        setShowDeleteDialog(true);
                      }}
                      className="text-gray-400 hover:text-red-600"
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Subject Modal */}
      <Modal isOpen={showSubjectModal} onClose={() => setShowSubjectModal(false)} title={selectedSubject ? 'Edit Subject' : 'Add Subject'}>
        <form onSubmit={handleSubjectSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Subject Name *</label>
              <input
                type="text"
                value={subjectForm.subject_name}
                onChange={(e) => setSubjectForm({...subjectForm, subject_name: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={subjectForm.description}
                onChange={(e) => setSubjectForm({...subjectForm, description: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                rows="3"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <button type="button" onClick={() => setShowSubjectModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              {selectedSubject ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Chapter Modal */}
      <Modal isOpen={showChapterModal} onClose={() => setShowChapterModal(false)} title="Add Chapter">
        <form onSubmit={handleChapterSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Chapter Name *</label>
              <input
                type="text"
                value={chapterForm.chapter_name}
                onChange={(e) => setChapterForm({...chapterForm, chapter_name: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={chapterForm.description}
                onChange={(e) => setChapterForm({...chapterForm, description: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                rows="3"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Order Index</label>
              <input
                type="number"
                value={chapterForm.order_index}
                onChange={(e) => setChapterForm({...chapterForm, order_index: parseInt(e.target.value)})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                min="1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
              <input
                type="text"
                value={selectedSubject?.subject_name || ''}
                className="w-full border rounded-lg px-3 py-2 bg-gray-50"
                disabled
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <button type="button" onClick={() => setShowChapterModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Create Chapter
            </button>
          </div>
        </form>
      </Modal>

      {/* Lesson Modal */}
      <Modal isOpen={showLessonModal} onClose={() => setShowLessonModal(false)} title="Add Lesson">
        <form onSubmit={handleLessonSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Lesson Name *</label>
              <input
                type="text"
                value={lessonForm.lesson_name}
                onChange={(e) => setLessonForm({...lessonForm, lesson_name: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={lessonForm.description}
                onChange={(e) => setLessonForm({...lessonForm, description: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                rows="3"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
              <input
                type="number"
                value={lessonForm.duration_minutes}
                onChange={(e) => setLessonForm({...lessonForm, duration_minutes: parseInt(e.target.value)})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                min="1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Order Index</label>
              <input
                type="number"
                value={lessonForm.order_index}
                onChange={(e) => setLessonForm({...lessonForm, order_index: parseInt(e.target.value)})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                min="1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Chapter</label>
              <input
                type="text"
                value={selectedChapter?.chapter_name || ''}
                className="w-full border rounded-lg px-3 py-2 bg-gray-50"
                disabled
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <button type="button" onClick={() => setShowLessonModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Create Lesson
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title={`Delete ${deleteType}`}
        message={`Are you sure you want to delete this ${deleteType}? This action cannot be undone.`}
        type="danger"
      />
    </div>
  );
};

export default Subjects;