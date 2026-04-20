import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import {
  HiOutlineCalendar, HiOutlinePlus, HiOutlineX, HiOutlineTrash,
  HiOutlineCheck, HiOutlineExclamation,
} from 'react-icons/hi';
import { useStudy } from '../context/StudyContext';
import { useSubjects } from '../hooks/useSubjects';
import { formatDate, isOverdue, generateId } from '../utils/helpers';
import { format, isSameDay } from 'date-fns';
import './Revision.css';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

const Revision = () => {
  const { state, dispatch } = useStudy();
  const { subjects, topics } = useSubjects();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  const openAdd = () => {
    reset({ revisionDate: format(selectedDate, 'yyyy-MM-dd'), notes: '' });
    setShowModal(true);
  };

  const onSubmit = (data) => {
    dispatch({
      type: 'ADD_REVISION',
      payload: {
        id: generateId(),
        topicId: data.topicId,
        subjectId: topics.find(t => t.id === data.topicId)?.subjectId || '',
        revisionDate: new Date(data.revisionDate).toISOString(),
        status: 'Pending',
        notes: data.notes,
      },
    });
    toast.success('Revision scheduled!');
    setShowModal(false);
  };

  const completeRevision = (rev) => {
    dispatch({ type: 'UPDATE_REVISION', payload: { ...rev, status: 'Completed' } });
    toast.success('Revision completed! ✅');
  };

  const deleteRevision = (id) => {
    dispatch({ type: 'DELETE_REVISION', payload: id });
    toast.success('Revision removed');
  };

  const tileClassName = ({ date }) => {
    const hasRevision = state.revisions.some(r => isSameDay(new Date(r.revisionDate), date));
    const hasOverdue = state.revisions.some(r => isSameDay(new Date(r.revisionDate), date) && r.status !== 'Completed' && isOverdue(r.revisionDate));
    if (hasOverdue) return 'has-overdue';
    if (hasRevision) return 'has-revision';
    return null;
  };

  const revisionsForDate = state.revisions.filter(r => isSameDay(new Date(r.revisionDate), selectedDate));

  const upcoming = state.revisions
    .filter(r => r.status !== 'Completed' && new Date(r.revisionDate) >= new Date())
    .sort((a, b) => new Date(a.revisionDate) - new Date(b.revisionDate));

  const overdue = state.revisions
    .filter(r => r.status !== 'Completed' && isOverdue(r.revisionDate));

  return (
    <motion.div className="revision-page" variants={container} initial="hidden" animate="show">
      <motion.div className="page-header" variants={item}>
        <div>
          <h1><HiOutlineCalendar /> Revision Planner</h1>
          <p className="page-subtitle">Schedule and track your revision sessions</p>
        </div>
        <button className="btn-primary" onClick={openAdd}><HiOutlinePlus /> Schedule Revision</button>
      </motion.div>

      <div className="revision-layout">
        <motion.div className="calendar-panel" variants={item}>
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
            tileClassName={tileClassName}
            className="dark-calendar"
          />
          <div className="selected-date-section">
            <h3>{format(selectedDate, 'MMMM dd, yyyy')}</h3>
            {revisionsForDate.length === 0 ? (
              <p className="empty-text">No revisions scheduled for this date.</p>
            ) : (
              revisionsForDate.map(rev => {
                const topic = topics.find(t => t.id === rev.topicId);
                const sub = subjects.find(s => s.id === rev.subjectId);
                return (
                  <div key={rev.id} className={`revision-card ${rev.status === 'Completed' ? 'done' : ''}`}>
                    <div className="rev-card-color" style={{ background: sub?.color || '#6c5ce7' }} />
                    <div className="rev-card-body">
                      <span className="rev-card-topic">{topic?.name || 'Unknown'}</span>
                      <span className="rev-card-subject">{sub?.name || 'Unknown'}</span>
                      {rev.notes && <p className="rev-card-notes">{rev.notes}</p>}
                    </div>
                    <div className="rev-card-actions">
                      {rev.status !== 'Completed' && (
                        <button className="icon-btn sm" onClick={() => completeRevision(rev)} title="Mark complete"><HiOutlineCheck /></button>
                      )}
                      <button className="icon-btn sm danger" onClick={() => deleteRevision(rev.id)}><HiOutlineTrash /></button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>

        <div className="revision-lists">
          {overdue.length > 0 && (
            <motion.div className="rev-section overdue-section" variants={item}>
              <h3><HiOutlineExclamation /> Overdue ({overdue.length})</h3>
              {overdue.map(rev => {
                const topic = topics.find(t => t.id === rev.topicId);
                const sub = subjects.find(s => s.id === rev.subjectId);
                return (
                  <div key={rev.id} className="revision-card overdue">
                    <div className="rev-card-color" style={{ background: sub?.color || '#6c5ce7' }} />
                    <div className="rev-card-body">
                      <span className="rev-card-topic">{topic?.name || 'Unknown'}</span>
                      <span className="rev-card-date">{formatDate(rev.revisionDate)}</span>
                    </div>
                    <div className="rev-card-actions">
                      <button className="icon-btn sm" onClick={() => completeRevision(rev)}><HiOutlineCheck /></button>
                      <button className="icon-btn sm danger" onClick={() => deleteRevision(rev.id)}><HiOutlineTrash /></button>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}

          <motion.div className="rev-section" variants={item}>
            <h3>Upcoming ({upcoming.length})</h3>
            {upcoming.length === 0 ? (
              <p className="empty-text">No upcoming revisions. Stay ahead!</p>
            ) : (
              upcoming.map(rev => {
                const topic = topics.find(t => t.id === rev.topicId);
                const sub = subjects.find(s => s.id === rev.subjectId);
                return (
                  <div key={rev.id} className="revision-card">
                    <div className="rev-card-color" style={{ background: sub?.color || '#6c5ce7' }} />
                    <div className="rev-card-body">
                      <span className="rev-card-topic">{topic?.name || 'Unknown'}</span>
                      <span className="rev-card-date">{formatDate(rev.revisionDate)}</span>
                    </div>
                    <div className="rev-card-actions">
                      <button className="icon-btn sm" onClick={() => completeRevision(rev)}><HiOutlineCheck /></button>
                      <button className="icon-btn sm danger" onClick={() => deleteRevision(rev.id)}><HiOutlineTrash /></button>
                    </div>
                  </div>
                );
              })
            )}
          </motion.div>
        </div>
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)}>
            <motion.div className="modal" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Schedule Revision</h2>
                <button className="icon-btn" onClick={() => setShowModal(false)}><HiOutlineX /></button>
              </div>
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="form-group">
                  <label>Topic</label>
                  <select {...register('topicId', { required: true })}>
                    <option value="">Select topic</option>
                    {topics.map(t => {
                      const sub = subjects.find(s => s.id === t.subjectId);
                      return <option key={t.id} value={t.id}>{t.name} ({sub?.name})</option>;
                    })}
                  </select>
                </div>
                <div className="form-group">
                  <label>Revision Date</label>
                  <input type="date" {...register('revisionDate', { required: true })} />
                </div>
                <div className="form-group">
                  <label>Notes</label>
                  <textarea {...register('notes')} placeholder="What to focus on..." rows={3} />
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn-primary">Schedule</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Revision;
