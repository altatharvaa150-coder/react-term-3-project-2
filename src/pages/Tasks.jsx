import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import {
  HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineX,
  HiOutlineClipboardList, HiOutlineFilter,
} from 'react-icons/hi';
import { useTasks } from '../hooks/useTasks';
import { useSubjects } from '../hooks/useSubjects';
import { useDebounce } from '../hooks/useDebounce';
import { formatDate, getDaysUntilDeadline, getPriorityColor, isOverdue } from '../utils/helpers';
import SearchBar from '../components/SearchBar';
import './Tasks.css';

const taskSchema = yup.object({
  title: yup.string().required('Title is required'),
  subject: yup.string(),
  topic: yup.string(),
  deadline: yup.string().required('Deadline is required'),
  priority: yup.string().required(),
  status: yup.string().required(),
});

const TABS = ['All', 'Pending', 'Completed', 'Overdue', 'Revision'];

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } };

const Tasks = () => {
  const { tasks, addTask, updateTask, deleteTask, getTasksByTab, getFilteredTasks } = useTasks();
  const { subjects, topics, getTopicsBySubject } = useSubjects();

  const [activeTab, setActiveTab] = useState('All');
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ subject: '', priority: '', status: '', sort: 'deadline' });
  const [taskModal, setTaskModal] = useState(null);
  const debouncedSearch = useDebounce(search);

  const { register, handleSubmit, reset, formState: { errors }, watch } = useForm({ resolver: yupResolver(taskSchema) });
  const selectedSubject = watch('subject');

  const openAddTask = () => {
    reset({ priority: 'Medium', status: 'Pending', deadline: new Date().toISOString().split('T')[0] });
    setTaskModal('add');
  };
  const openEditTask = (task) => {
    reset({ ...task, deadline: task.deadline?.split('T')[0] });
    setTaskModal(task);
  };

  const onSubmit = (data) => {
    const payload = { ...data, deadline: new Date(data.deadline).toISOString() };
    if (taskModal === 'add') {
      addTask(payload);
      toast.success('Task created!');
    } else {
      updateTask({ ...taskModal, ...payload });
      toast.success('Task updated!');
    }
    setTaskModal(null);
  };

  const toggleStatus = (task) => {
    const newStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    updateTask({ ...task, status: newStatus });
    toast.success(newStatus === 'Completed' ? 'Task completed! 🎉' : 'Task reopened');
  };

  const tabTasks = getTasksByTab(activeTab);
  const displayTasks = getFilteredTasks(tabTasks, { ...filters, search: debouncedSearch });

  return (
    <motion.div className="tasks-page" variants={container} initial="hidden" animate="show">
      <motion.div className="page-header" variants={item}>
        <div>
          <h1><HiOutlineClipboardList /> Tasks</h1>
          <p className="page-subtitle">Manage your study tasks</p>
        </div>
        <button className="btn-primary" onClick={openAddTask}><HiOutlinePlus /> Add Task</button>
      </motion.div>

      {/* Tabs */}
      <motion.div className="tabs" variants={item}>
        {TABS.map(tab => (
          <button key={tab} className={`tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
            {tab}
            {tab !== 'All' && (
              <span className="tab-count">{getTasksByTab(tab).length}</span>
            )}
          </button>
        ))}
      </motion.div>

      {/* Search & Filters */}
      <motion.div className="controls-row" variants={item}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search tasks..." />
        <button className={`btn-filter ${showFilters ? 'active' : ''}`} onClick={() => setShowFilters(!showFilters)}>
          <HiOutlineFilter /> Filters
        </button>
        <select className="sort-select" value={filters.sort} onChange={e => setFilters(f => ({ ...f, sort: e.target.value }))}>
          <option value="deadline">Sort: Due Date</option>
          <option value="priority">Sort: Priority</option>
          <option value="subject">Sort: Subject</option>
        </select>
      </motion.div>

      <AnimatePresence>
        {showFilters && (
          <motion.div className="filter-row" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
            <select value={filters.subject} onChange={e => setFilters(f => ({ ...f, subject: e.target.value }))}>
              <option value="">All Subjects</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select value={filters.priority} onChange={e => setFilters(f => ({ ...f, priority: e.target.value }))}>
              <option value="">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
              <option value="Revision">Revision</option>
            </select>
            <button className="btn-sm" onClick={() => setFilters({ subject: '', priority: '', status: '', sort: 'deadline' })}>Clear</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Task List */}
      <motion.div className="task-list" variants={container}>
        {displayTasks.map(task => {
          const sub = subjects.find(s => s.id === task.subject);
          const top = topics.find(t => t.id === task.topic);
          const daysLeft = getDaysUntilDeadline(task.deadline);
          const overdue = task.status !== 'Completed' && isOverdue(task.deadline);

          return (
            <motion.div
              key={task.id}
              className={`task-card ${task.status === 'Completed' ? 'completed' : ''} ${overdue ? 'overdue' : ''}`}
              variants={item}
              layout
            >
              <button className={`check-btn ${task.status === 'Completed' ? 'checked' : ''}`} onClick={() => toggleStatus(task)}>
                {task.status === 'Completed' && '✓'}
              </button>
              <div className="task-body">
                <div className="task-top-row">
                  <span className={`task-title ${task.status === 'Completed' ? 'done' : ''}`}>{task.title}</span>
                  <div className="task-actions">
                    <button className="icon-btn sm" onClick={() => openEditTask(task)}><HiOutlinePencil /></button>
                    <button className="icon-btn sm danger" onClick={() => { deleteTask(task.id); toast.success('Task deleted'); }}><HiOutlineTrash /></button>
                  </div>
                </div>
                <div className="task-meta-row">
                  {sub && <span className="task-badge subject" style={{ borderColor: sub.color, color: sub.color }}>{sub.name}</span>}
                  {top && <span className="task-badge topic">{top.name}</span>}
                  <span className="task-badge priority" style={{ background: getPriorityColor(task.priority), color: '#fff' }}>{task.priority}</span>
                  <span className={`task-deadline ${overdue ? 'overdue' : daysLeft <= 2 ? 'soon' : ''}`}>
                    {overdue ? 'Overdue' : daysLeft === 0 ? 'Today' : daysLeft === 1 ? 'Tomorrow' : formatDate(task.deadline)}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {displayTasks.length === 0 && (
        <motion.div className="empty-state" variants={item}>
          <HiOutlineClipboardList className="empty-icon" />
          <h3>No tasks found</h3>
          <p>Create a task or adjust your filters.</p>
        </motion.div>
      )}

      {/* Task Modal */}
      <AnimatePresence>
        {taskModal && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setTaskModal(null)}>
            <motion.div className="modal" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{taskModal === 'add' ? 'Create Task' : 'Edit Task'}</h2>
                <button className="icon-btn" onClick={() => setTaskModal(null)}><HiOutlineX /></button>
              </div>
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="form-group">
                  <label>Title *</label>
                  <input {...register('title')} placeholder="e.g. Solve 10 binary tree problems" />
                  {errors.title && <span className="form-error">{errors.title.message}</span>}
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Subject</label>
                    <select {...register('subject')}>
                      <option value="">Select subject</option>
                      {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Topic</label>
                    <select {...register('topic')}>
                      <option value="">Select topic</option>
                      {(selectedSubject ? getTopicsBySubject(selectedSubject) : topics).map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Deadline *</label>
                    <input type="date" {...register('deadline')} />
                    {errors.deadline && <span className="form-error">{errors.deadline.message}</span>}
                  </div>
                  <div className="form-group">
                    <label>Priority</label>
                    <select {...register('priority')}>
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select {...register('status')}>
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                    <option value="Revision">Revision</option>
                  </select>
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn-ghost" onClick={() => setTaskModal(null)}>Cancel</button>
                  <button type="submit" className="btn-primary">{taskModal === 'add' ? 'Create Task' : 'Save Changes'}</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Tasks;
