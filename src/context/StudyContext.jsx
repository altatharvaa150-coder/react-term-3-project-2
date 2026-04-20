import { createContext, useContext, useReducer, useEffect } from 'react';
import {
  DEFAULT_SUBJECTS, DEFAULT_TOPICS, DEFAULT_TASKS, DEFAULT_REVISIONS,
} from '../utils/helpers';

const StudyContext = createContext();

const STORAGE_KEY = 'study_companion_data';

const loadState = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch (e) { console.error('Failed to load state', e); }
  return {
    subjects: DEFAULT_SUBJECTS,
    topics: DEFAULT_TOPICS,
    tasks: DEFAULT_TASKS,
    revisions: DEFAULT_REVISIONS,
  };
};

const saveState = (state) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch (e) { console.error('Failed to save state', e); }
};

const reducer = (state, action) => {
  switch (action.type) {
    // Subjects
    case 'ADD_SUBJECT':
      return { ...state, subjects: [...state.subjects, action.payload] };
    case 'UPDATE_SUBJECT':
      return { ...state, subjects: state.subjects.map(s => s.id === action.payload.id ? action.payload : s) };
    case 'DELETE_SUBJECT':
      return {
        ...state,
        subjects: state.subjects.filter(s => s.id !== action.payload),
        topics: state.topics.filter(t => t.subjectId !== action.payload),
        tasks: state.tasks.filter(t => t.subject !== action.payload),
      };
    // Topics
    case 'ADD_TOPIC':
      return { ...state, topics: [...state.topics, action.payload] };
    case 'UPDATE_TOPIC':
      return { ...state, topics: state.topics.map(t => t.id === action.payload.id ? action.payload : t) };
    case 'DELETE_TOPIC':
      return { ...state, topics: state.topics.filter(t => t.id !== action.payload) };
    // Tasks
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };
    case 'UPDATE_TASK':
      return { ...state, tasks: state.tasks.map(t => t.id === action.payload.id ? action.payload : t) };
    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter(t => t.id !== action.payload) };
    // Revisions
    case 'ADD_REVISION':
      return { ...state, revisions: [...state.revisions, action.payload] };
    case 'UPDATE_REVISION':
      return { ...state, revisions: state.revisions.map(r => r.id === action.payload.id ? action.payload : r) };
    case 'DELETE_REVISION':
      return { ...state, revisions: state.revisions.filter(r => r.id !== action.payload) };
    default:
      return state;
  }
};

export const StudyProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, null, loadState);

  useEffect(() => { saveState(state); }, [state]);

  return (
    <StudyContext.Provider value={{ state, dispatch }}>
      {children}
    </StudyContext.Provider>
  );
};

export const useStudy = () => {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used inside StudyProvider');
  return ctx;
};
