import { useMemo } from 'react';
import { useStudy } from '../context/StudyContext';
import { generateId, isOverdue } from '../utils/helpers';

export const useTasks = () => {
  const { state, dispatch } = useStudy();

  const addTask = (data) => {
    dispatch({ type: 'ADD_TASK', payload: { ...data, id: generateId() } });
  };

  const updateTask = (task) => {
    dispatch({ type: 'UPDATE_TASK', payload: task });
  };

  const deleteTask = (id) => {
    dispatch({ type: 'DELETE_TASK', payload: id });
  };

  const getTasksByTab = (tab) => {
    switch (tab) {
      case 'Pending': return state.tasks.filter(t => t.status === 'Pending');
      case 'Completed': return state.tasks.filter(t => t.status === 'Completed');
      case 'Overdue': return state.tasks.filter(t => t.status !== 'Completed' && isOverdue(t.deadline));
      case 'Revision': return state.tasks.filter(t => t.status === 'Revision');
      default: return state.tasks;
    }
  };

  const getFilteredTasks = (tasks, filters) => {
    let filtered = [...tasks];
    if (filters.subject) filtered = filtered.filter(t => t.subject === filters.subject);
    if (filters.priority) filtered = filtered.filter(t => t.priority === filters.priority);
    if (filters.status) filtered = filtered.filter(t => t.status === filters.status);
    if (filters.search) {
      const q = filters.search.toLowerCase();
      filtered = filtered.filter(t => t.title.toLowerCase().includes(q));
    }
    if (filters.sort) {
      filtered.sort((a, b) => {
        switch (filters.sort) {
          case 'deadline': return new Date(a.deadline) - new Date(b.deadline);
          case 'priority': {
            const order = { High: 0, Medium: 1, Low: 2 };
            return (order[a.priority] ?? 3) - (order[b.priority] ?? 3);
          }
          case 'subject': return (a.subject || '').localeCompare(b.subject || '');
          default: return 0;
        }
      });
    }
    return filtered;
  };

  return {
    tasks: state.tasks,
    addTask, updateTask, deleteTask,
    getTasksByTab, getFilteredTasks,
  };
};
