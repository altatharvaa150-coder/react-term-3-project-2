import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import {
  HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineChevronDown,
  HiOutlineChevronUp, HiOutlineX, HiOutlineBookOpen,
} from 'react-icons/hi';
import { useSubjects } from '../hooks/useSubjects';
import { SUBJECT_COLORS, getStatusColor, getDifficultyColor } from '../utils/helpers';
import SearchBar from '../components/SearchBar';
import { useDebounce } from '../hooks/useDebounce';
import './Subjects.css';

const subjectSchema = yup.object({ name: yup.string().required('Name is required'), description: yup.string() });
const topicSchema = yup.object({ name: yup.string().required('Name is required'), difficulty: yup.string().required(), status: yup.string().required(), notes: yup.string() });

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

const Subjects = () => {
  const {
    subjects, addSubject, updateSubject, deleteSubject,
    addTopic, updateTopic, deleteTopic, getTopicsBySubject,
  } = useSubjects();

  const [expandedSubject, setExpandedSubject] = useState(null);
  const [subjectModal, setSubjectModal] = useState(null); // null | 'add' | subject obj
  const [topicModal, setTopicModal] = useState(null); // null | { subjectId, topic? }
  const [selectedColor, setSelectedColor] = useState(SUBJECT_COLORS[0]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);

  const { register: regSub, handleSubmit: handleSubSub, reset: resetSub, formState: { errors: errSub } } = useForm({ resolver: yupResolver(subjectSchema) });
  const { register: regTop, handleSubmit: handleSubTop, reset: resetTop, formState: { errors: errTop }, setValue: setTopVal } = useForm({ resolver: yupResolver(topicSchema) });

  const openAddSubject = () => { resetSub(); setSelectedColor(SUBJECT_COLORS[0]); setSubjectModal('add'); };
  const openEditSubject = (sub) => { resetSub({ name: sub.name, description: sub.description }); setSelectedColor(sub.color); setSubjectModal(sub); };
  const openAddTopic = (subjectId) => { resetTop({ difficulty: 'Medium', status: 'Not Started', notes: '' }); setTopicModal({ subjectId }); };
  const openEditTopic = (subjectId, topic) => { resetTop(topic); setTopicModal({ subjectId, topic }); };

  const onSubmitSubject = (data) => {
    if (subjectModal === 'add') {
      addSubject({ ...data, color: selectedColor });
      toast.success('Subject added!');
    } else {
      updateSubject({ ...subjectModal, ...data, color: selectedColor });
      toast.success('Subject updated!');
    }
    setSubjectModal(null);
  };

  const onSubmitTopic = (data) => {
    if (topicModal.topic) {
      updateTopic({ ...topicModal.topic, ...data });
      toast.success('Topic updated!');
    } else {
      addTopic({ ...data, subjectId: topicModal.subjectId });
      toast.success('Topic added!');
    }
    setTopicModal(null);
  };

  const filteredSubjects = subjects.filter(s =>
    s.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
    s.description?.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  return (
    <motion.div className="subjects-page" variants={container} initial="hidden" animate="show">
      <motion.div className="page-header" variants={item}>
        <div>
          <h1><HiOutlineBookOpen /> Subjects</h1>
          <p className="page-subtitle">Manage your subjects and topics</p>
        </div>
        <button className="btn-primary" onClick={openAddSubject}><HiOutlinePlus /> Add Subject</button>
      </motion.div>

      <motion.div variants={item} style={{ marginBottom: 20 }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search subjects..." />
      </motion.div>

      <motion.div className="subjects-grid" variants={container}>
        {filteredSubjects.map(sub => {
          const topics = getTopicsBySubject(sub.id);
          const completed = topics.filter(t => t.status === 'Completed').length;
          const isExpanded = expandedSubject === sub.id;

          return (
            <motion.div key={sub.id} className="subject-card" variants={item} layout>
              <div className="subject-accent" style={{ background: sub.color }} />
              <div className="subject-header">
                <div className="subject-title-row">
                  <h3>{sub.name}</h3>
                  <div className="subject-actions">
                    <button className="icon-btn" onClick={() => openEditSubject(sub)}><HiOutlinePencil /></button>
                    <button className="icon-btn danger" onClick={() => { deleteSubject(sub.id); toast.success('Subject deleted'); }}><HiOutlineTrash /></button>
                  </div>
                </div>
                {sub.description && <p className="subject-desc">{sub.description}</p>}
                <div className="subject-meta">
                  <span className="topic-count">{topics.length} topics</span>
                  <div className="progress-mini">
                    <div className="progress-bar-mini">
                      <div className="progress-fill-mini" style={{ width: `${topics.length ? (completed / topics.length) * 100 : 0}%`, background: sub.color }} />
                    </div>
                    <span className="progress-text-mini">{topics.length ? Math.round((completed / topics.length) * 100) : 0}%</span>
                  </div>
                </div>

                <button className="expand-btn" onClick={() => setExpandedSubject(isExpanded ? null : sub.id)}>
                  {isExpanded ? <><HiOutlineChevronUp /> Hide Topics</> : <><HiOutlineChevronDown /> Show Topics</>}
                </button>
              </div>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    className="topics-section"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="topics-header">
                      <h4>Topics</h4>
                      <button className="btn-sm" onClick={() => openAddTopic(sub.id)}><HiOutlinePlus /> Add</button>
                    </div>
                    {topics.length === 0 ? (
                      <p className="empty-text">No topics yet. Add one!</p>
                    ) : (
                      topics.map(topic => (
                        <div key={topic.id} className="topic-item">
                          <div className="topic-info">
                            <span className="topic-name">{topic.name}</span>
                            <div className="topic-badges">
                              <span className="badge" style={{ background: getDifficultyColor(topic.difficulty), color: '#fff' }}>{topic.difficulty}</span>
                              <span className="badge" style={{ background: getStatusColor(topic.status), color: '#fff' }}>{topic.status}</span>
                            </div>
                            {topic.notes && <p className="topic-notes">{topic.notes}</p>}
                          </div>
                          <div className="topic-actions">
                            <button className="icon-btn sm" onClick={() => openEditTopic(sub.id, topic)}><HiOutlinePencil /></button>
                            <button className="icon-btn sm danger" onClick={() => { deleteTopic(topic.id); toast.success('Topic deleted'); }}><HiOutlineTrash /></button>
                          </div>
                        </div>
                      ))
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </motion.div>

      {filteredSubjects.length === 0 && (
        <motion.div className="empty-state" variants={item}>
          <HiOutlineBookOpen className="empty-icon" />
          <h3>No subjects found</h3>
          <p>Create your first subject to get started!</p>
        </motion.div>
      )}

      {/* Subject Modal */}
      <AnimatePresence>
        {subjectModal && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSubjectModal(null)}>
            <motion.div className="modal" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{subjectModal === 'add' ? 'Add Subject' : 'Edit Subject'}</h2>
                <button className="icon-btn" onClick={() => setSubjectModal(null)}><HiOutlineX /></button>
              </div>
              <form onSubmit={handleSubSub(onSubmitSubject)}>
                <div className="form-group">
                  <label>Name *</label>
                  <input {...regSub('name')} placeholder="e.g. Computer Science" />
                  {errSub.name && <span className="form-error">{errSub.name.message}</span>}
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea {...regSub('description')} placeholder="Brief description..." rows={3} />
                </div>
                <div className="form-group">
                  <label>Color</label>
                  <div className="color-picker">
                    {SUBJECT_COLORS.map(c => (
                      <button key={c} type="button" className={`color-dot ${selectedColor === c ? 'selected' : ''}`} style={{ background: c }} onClick={() => setSelectedColor(c)} />
                    ))}
                  </div>
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn-ghost" onClick={() => setSubjectModal(null)}>Cancel</button>
                  <button type="submit" className="btn-primary">{subjectModal === 'add' ? 'Add Subject' : 'Save Changes'}</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Topic Modal */}
      <AnimatePresence>
        {topicModal && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setTopicModal(null)}>
            <motion.div className="modal" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{topicModal.topic ? 'Edit Topic' : 'Add Topic'}</h2>
                <button className="icon-btn" onClick={() => setTopicModal(null)}><HiOutlineX /></button>
              </div>
              <form onSubmit={handleSubTop(onSubmitTopic)}>
                <div className="form-group">
                  <label>Name *</label>
                  <input {...regTop('name')} placeholder="e.g. Binary Trees" />
                  {errTop.name && <span className="form-error">{errTop.name.message}</span>}
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Difficulty *</label>
                    <select {...regTop('difficulty')}>
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Status *</label>
                    <select {...regTop('status')}>
                      <option value="Not Started">Not Started</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Needs Revision">Needs Revision</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Notes</label>
                  <textarea {...regTop('notes')} placeholder="Study notes..." rows={3} />
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn-ghost" onClick={() => setTopicModal(null)}>Cancel</button>
                  <button type="submit" className="btn-primary">{topicModal.topic ? 'Save Changes' : 'Add Topic'}</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Subjects;
