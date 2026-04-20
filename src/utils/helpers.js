import { format, formatDistanceToNow, isPast, isToday, addDays } from 'date-fns';

export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
};

export const formatDate = (date) => {
  if (!date) return '';
  return format(new Date(date), 'MMM dd, yyyy');
};

export const formatDateShort = (date) => {
  if (!date) return '';
  return format(new Date(date), 'MMM dd');
};

export const getRelativeTime = (date) => {
  if (!date) return '';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const getDaysUntilDeadline = (deadline) => {
  if (!deadline) return null;
  const now = new Date();
  const target = new Date(deadline);
  const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
  return diff;
};

export const isOverdue = (deadline) => {
  if (!deadline) return false;
  return isPast(new Date(deadline)) && !isToday(new Date(deadline));
};

export const getRevisionDate = (completionDate, daysAfter = 3) => {
  return addDays(new Date(completionDate), daysAfter);
};

export const getPriorityColor = (priority) => {
  switch (priority?.toLowerCase()) {
    case 'high': return 'var(--accent-danger)';
    case 'medium': return 'var(--accent-warning)';
    case 'low': return 'var(--accent-info)';
    default: return 'var(--text-secondary)';
  }
};

export const getStatusColor = (status) => {
  switch (status?.toLowerCase()) {
    case 'completed': return 'var(--accent-success)';
    case 'in progress': return 'var(--accent-warning)';
    case 'needs revision': return 'var(--accent-danger)';
    case 'not started': return 'var(--text-secondary)';
    default: return 'var(--text-secondary)';
  }
};

export const getDifficultyColor = (difficulty) => {
  switch (difficulty?.toLowerCase()) {
    case 'hard': return 'var(--accent-danger)';
    case 'medium': return 'var(--accent-warning)';
    case 'easy': return 'var(--accent-success)';
    default: return 'var(--text-secondary)';
  }
};

export const SUBJECT_COLORS = [
  '#6c5ce7', '#00cec9', '#e17055', '#00b894',
  '#fdcb6e', '#e84393', '#0984e3', '#d63031',
  '#6ab04c', '#f0932b', '#eb4d4b', '#7ed6df',
];

export const DEFAULT_SUBJECTS = [
  {
    id: 'sub_1',
    name: 'Data Structures',
    description: 'Fundamental data structures and their implementations',
    color: '#6c5ce7',
  },
  {
    id: 'sub_2',
    name: 'Algorithms',
    description: 'Algorithm design, analysis, and problem solving',
    color: '#00cec9',
  },
  {
    id: 'sub_3',
    name: 'Mathematics',
    description: 'Calculus, Linear Algebra, Probability & Statistics',
    color: '#e17055',
  },
];

export const DEFAULT_TOPICS = [
  { id: 'top_1', subjectId: 'sub_1', name: 'Binary Trees', difficulty: 'Medium', status: 'In Progress', notes: 'Focus on traversal algorithms and BST operations' },
  { id: 'top_2', subjectId: 'sub_1', name: 'Graphs', difficulty: 'Hard', status: 'Not Started', notes: 'BFS, DFS, shortest path algorithms' },
  { id: 'top_3', subjectId: 'sub_1', name: 'Hash Tables', difficulty: 'Easy', status: 'Completed', notes: 'Collision handling, open addressing' },
  { id: 'top_4', subjectId: 'sub_2', name: 'Dynamic Programming', difficulty: 'Hard', status: 'Not Started', notes: 'Memoization vs tabulation approaches' },
  { id: 'top_5', subjectId: 'sub_2', name: 'Sorting Algorithms', difficulty: 'Medium', status: 'Completed', notes: 'Quick sort, merge sort, heap sort' },
  { id: 'top_6', subjectId: 'sub_3', name: 'Linear Algebra', difficulty: 'Medium', status: 'In Progress', notes: 'Vectors, matrices, eigenvalues' },
  { id: 'top_7', subjectId: 'sub_3', name: 'Probability', difficulty: 'Easy', status: 'Needs Revision', notes: 'Bayes theorem, distributions' },
];

export const DEFAULT_TASKS = [
  { id: 'task_1', title: 'Solve 10 binary tree problems', subject: 'sub_1', topic: 'top_1', deadline: addDays(new Date(), 2).toISOString(), priority: 'High', status: 'Pending' },
  { id: 'task_2', title: 'Revise Graph algorithms', subject: 'sub_1', topic: 'top_2', deadline: addDays(new Date(), 5).toISOString(), priority: 'Medium', status: 'Pending' },
  { id: 'task_3', title: 'Complete DP practice set', subject: 'sub_2', topic: 'top_4', deadline: addDays(new Date(), 7).toISOString(), priority: 'High', status: 'Pending' },
  { id: 'task_4', title: 'Review sorting implementations', subject: 'sub_2', topic: 'top_5', deadline: addDays(new Date(), -1).toISOString(), priority: 'Low', status: 'Completed' },
  { id: 'task_5', title: 'Practice probability problems', subject: 'sub_3', topic: 'top_7', deadline: addDays(new Date(), 3).toISOString(), priority: 'Medium', status: 'Revision' },
  { id: 'task_6', title: 'Linear Algebra worksheet', subject: 'sub_3', topic: 'top_6', deadline: addDays(new Date(), 4).toISOString(), priority: 'Medium', status: 'Pending' },
];

export const DEFAULT_REVISIONS = [
  { id: 'rev_1', topicId: 'top_3', subjectId: 'sub_1', revisionDate: addDays(new Date(), 1).toISOString(), status: 'Pending', notes: 'Review hash collision strategies' },
  { id: 'rev_2', topicId: 'top_5', subjectId: 'sub_2', revisionDate: addDays(new Date(), 2).toISOString(), status: 'Pending', notes: 'Re-implement merge sort from scratch' },
  { id: 'rev_3', topicId: 'top_7', subjectId: 'sub_3', revisionDate: addDays(new Date(), -1).toISOString(), status: 'Overdue', notes: 'Bayes theorem applications' },
];
