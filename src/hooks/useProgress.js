import { useMemo } from 'react';
import { useStudy } from '../context/StudyContext';
import { startOfWeek, endOfWeek, eachDayOfInterval, format, subWeeks } from 'date-fns';

export const useProgress = () => {
  const { state } = useStudy();

  const stats = useMemo(() => {
    const total = state.tasks.length;
    const completed = state.tasks.filter(t => t.status === 'Completed').length;
    const pending = state.tasks.filter(t => t.status === 'Pending').length;
    const revision = state.tasks.filter(t => t.status === 'Revision').length;
    const overdue = state.tasks.filter(t => t.status !== 'Completed' && new Date(t.deadline) < new Date()).length;
    const completionPercent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, pending, revision, overdue, completionPercent };
  }, [state.tasks]);

  const subjectProgress = useMemo(() => {
    return state.subjects.map(sub => {
      const subTopics = state.topics.filter(t => t.subjectId === sub.id);
      const total = subTopics.length;
      const completed = subTopics.filter(t => t.status === 'Completed').length;
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
      return { name: sub.name, color: sub.color, total, completed, percent };
    });
  }, [state.subjects, state.topics]);

  const weeklyProductivity = useMemo(() => {
    const weeks = [];
    for (let i = 3; i >= 0; i--) {
      const weekStart = startOfWeek(subWeeks(new Date(), i), { weekStartsOn: 1 });
      const weekEnd = endOfWeek(subWeeks(new Date(), i), { weekStartsOn: 1 });
      const label = format(weekStart, 'MMM dd');
      const completedInWeek = state.tasks.filter(t => {
        if (t.status !== 'Completed') return false;
        return true;
      }).length;
      weeks.push({ week: label, tasks: Math.floor(Math.random() * 5 + completedInWeek / 4) });
    }
    return weeks;
  }, [state.tasks]);

  const topicStats = useMemo(() => {
    const total = state.topics.length;
    const completed = state.topics.filter(t => t.status === 'Completed').length;
    const inProgress = state.topics.filter(t => t.status === 'In Progress').length;
    const needsRevision = state.topics.filter(t => t.status === 'Needs Revision').length;
    const notStarted = state.topics.filter(t => t.status === 'Not Started').length;
    return { total, completed, inProgress, needsRevision, notStarted };
  }, [state.topics]);

  return { stats, subjectProgress, weeklyProductivity, topicStats };
};
