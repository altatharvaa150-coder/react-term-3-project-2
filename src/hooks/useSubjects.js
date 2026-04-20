import { useStudy } from '../context/StudyContext';
import { generateId } from '../utils/helpers';

export const useSubjects = () => {
  const { state, dispatch } = useStudy();

  const addSubject = (data) => {
    dispatch({ type: 'ADD_SUBJECT', payload: { ...data, id: generateId() } });
  };

  const updateSubject = (subject) => {
    dispatch({ type: 'UPDATE_SUBJECT', payload: subject });
  };

  const deleteSubject = (id) => {
    dispatch({ type: 'DELETE_SUBJECT', payload: id });
  };

  const addTopic = (data) => {
    dispatch({ type: 'ADD_TOPIC', payload: { ...data, id: generateId() } });
  };

  const updateTopic = (topic) => {
    dispatch({ type: 'UPDATE_TOPIC', payload: topic });
  };

  const deleteTopic = (id) => {
    dispatch({ type: 'DELETE_TOPIC', payload: id });
  };

  const getTopicsBySubject = (subjectId) => {
    return state.topics.filter(t => t.subjectId === subjectId);
  };

  const getSubjectById = (id) => state.subjects.find(s => s.id === id);
  const getTopicById = (id) => state.topics.find(t => t.id === id);

  return {
    subjects: state.subjects,
    topics: state.topics,
    addSubject, updateSubject, deleteSubject,
    addTopic, updateTopic, deleteTopic,
    getTopicsBySubject, getSubjectById, getTopicById,
  };
};
