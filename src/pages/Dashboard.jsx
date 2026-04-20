import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area,
} from 'recharts';
import {
  HiOutlineClipboardCheck, HiOutlineClock, HiOutlineBookOpen,
  HiOutlineRefresh, HiOutlineExclamation, HiOutlineLightningBolt,
} from 'react-icons/hi';
import { useProgress } from '../hooks/useProgress';
import { useStudy } from '../context/StudyContext';
import { fetchMotivationalQuote } from '../services/aiService';
import { formatDate, isOverdue } from '../utils/helpers';
import './Dashboard.css';

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

const CountUp = ({ end, duration = 1000 }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = Math.max(1, Math.ceil(end / (duration / 16)));
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(start);
    }, 16);
    return () => clearInterval(timer);
  }, [end, duration]);
  return <span>{count}</span>;
};

const Dashboard = () => {
  const { stats, subjectProgress, weeklyProductivity, topicStats } = useProgress();
  const { state } = useStudy();
  const [quote, setQuote] = useState(null);

  useEffect(() => {
    fetchMotivationalQuote().then(setQuote);
  }, []);

  const upcomingRevisions = state.revisions
    .filter(r => r.status !== 'Completed')
    .sort((a, b) => new Date(a.revisionDate) - new Date(b.revisionDate))
    .slice(0, 5);

  const pieData = [
    { name: 'Completed', value: topicStats.completed, color: 'var(--accent-success)' },
    { name: 'In Progress', value: topicStats.inProgress, color: 'var(--accent-warning)' },
    { name: 'Revision', value: topicStats.needsRevision, color: 'var(--accent-danger)' },
    { name: 'Not Started', value: topicStats.notStarted, color: 'var(--text-secondary)' },
  ].filter(d => d.value > 0);

  const PIE_COLORS = ['#0f9960', '#d9822b', '#e03e3e', '#9b9a97'];

  return (
    <motion.div className="dashboard" variants={container} initial="hidden" animate="show">
      <motion.div className="page-header" variants={item}>
        <div>
          <h1>Dashboard</h1>
          <p className="page-subtitle">Track your study progress</p>
        </div>
      </motion.div>

      {quote && (
        <motion.div className="quote-card" variants={item}>
          <HiOutlineLightningBolt className="quote-icon" />
          <div>
            <p className="quote-text">"{quote.text}"</p>
            <p className="quote-author">— {quote.author}</p>
          </div>
        </motion.div>
      )}

      <motion.div className="stat-grid" variants={container}>
        <motion.div className="stat-card" variants={item}>
          <div className="stat-icon-wrap" style={{ background: 'rgba(108,92,231,0.15)' }}>
            <HiOutlineClipboardCheck style={{ color: 'var(--accent-primary-light)' }} />
          </div>
          <div className="stat-info">
            <span className="stat-number"><CountUp end={stats.total} /></span>
            <span className="stat-label">Total Tasks</span>
          </div>
        </motion.div>
        <motion.div className="stat-card" variants={item}>
          <div className="stat-icon-wrap" style={{ background: 'rgba(16,185,129,0.15)' }}>
            <HiOutlineClipboardCheck style={{ color: 'var(--accent-success)' }} />
          </div>
          <div className="stat-info">
            <span className="stat-number"><CountUp end={stats.completed} /></span>
            <span className="stat-label">Completed</span>
          </div>
        </motion.div>
        <motion.div className="stat-card" variants={item}>
          <div className="stat-icon-wrap" style={{ background: 'rgba(245,158,11,0.15)' }}>
            <HiOutlineClock style={{ color: 'var(--accent-warning)' }} />
          </div>
          <div className="stat-info">
            <span className="stat-number"><CountUp end={stats.pending} /></span>
            <span className="stat-label">Pending</span>
          </div>
        </motion.div>
        <motion.div className="stat-card" variants={item}>
          <div className="stat-icon-wrap" style={{ background: 'rgba(239,68,68,0.15)' }}>
            <HiOutlineRefresh style={{ color: 'var(--accent-danger)' }} />
          </div>
          <div className="stat-info">
            <span className="stat-number"><CountUp end={stats.revision} /></span>
            <span className="stat-label">Revision</span>
          </div>
        </motion.div>
      </motion.div>

      <div className="charts-grid">
        <motion.div className="chart-card" variants={item}>
          <h3>Subject Progress</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={subjectProgress} layout="vertical" margin={{ left: 20 }}>
              <XAxis type="number" domain={[0, 100]} tick={{ fill: '#787672', fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#37352f', fontSize: 11 }} width={100} />
              <Tooltip
                contentStyle={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.1)', borderRadius: 6, color: '#37352f', fontSize: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                formatter={(val) => [`${val}%`, 'Completion']}
              />
              <Bar dataKey="percent" radius={[0, 6, 6, 0]} barSize={20}>
                {subjectProgress.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div className="chart-card" variants={item}>
          <h3>Topic Status</h3>
          <div className="pie-container">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.1)', borderRadius: 6, color: '#37352f', fontSize: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pie-center">
              <span className="pie-percent"><CountUp end={stats.completionPercent} />%</span>
              <span className="pie-label">Done</span>
            </div>
          </div>
          <div className="pie-legend">
            {pieData.map((d, i) => (
              <span key={i} className="legend-item">
                <span className="legend-dot" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                {d.name} ({d.value})
              </span>
            ))}
          </div>
        </motion.div>

        <motion.div className="chart-card wide" variants={item}>
          <h3>Weekly Productivity</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={weeklyProductivity}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2383e2" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="#2383e2" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="week" tick={{ fill: '#787672', fontSize: 11 }} />
              <YAxis tick={{ fill: '#787672', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#ffffff', border: '1px solid rgba(0,0,0,0.1)', borderRadius: 6, color: '#37352f', fontSize: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Area type="monotone" dataKey="tasks" stroke="#2383e2" fill="url(#grad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {upcomingRevisions.length > 0 && (
        <motion.div className="revision-preview" variants={item}>
          <h3><HiOutlineExclamation /> Upcoming Revisions</h3>
          <div className="revision-list-mini">
            {upcomingRevisions.map(rev => {
              const topic = state.topics.find(t => t.id === rev.topicId);
              const subject = state.subjects.find(s => s.id === rev.subjectId);
              return (
                <div key={rev.id} className={`revision-item-mini ${isOverdue(rev.revisionDate) ? 'overdue' : ''}`}>
                  <span className="rev-color" style={{ background: subject?.color }} />
                  <div className="rev-info">
                    <span className="rev-topic">{topic?.name || 'Unknown Topic'}</span>
                    <span className="rev-subject">{subject?.name || 'Unknown'}</span>
                  </div>
                  <span className="rev-date">{formatDate(rev.revisionDate)}</span>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Dashboard;
