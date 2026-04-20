import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  HiOutlineSparkles, HiOutlineDocumentText, HiOutlineQuestionMarkCircle,
  HiOutlineCollection, HiOutlineKey, HiOutlineEye, HiOutlineEyeOff,
} from 'react-icons/hi';
import { useSubjects } from '../hooks/useSubjects';
import { generateSummary, generateQuestions, generateFlashcards } from '../services/aiService';
import './AITools.css';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

const TOOLS = [
  { id: 'summary', label: 'Topic Summary', icon: HiOutlineDocumentText, desc: 'Generate a concise study summary for any topic', color: '#6c5ce7' },
  { id: 'questions', label: 'Practice Questions', icon: HiOutlineQuestionMarkCircle, desc: 'Generate practice questions with answers', color: '#00cec9' },
  { id: 'flashcards', label: 'Flashcards', icon: HiOutlineCollection, desc: 'Generate flashcards for quick revision', color: '#e17055' },
];

const AITools = () => {
  const { subjects, topics, getTopicsBySubject } = useSubjects();
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  const [showKey, setShowKey] = useState(false);
  const [selectedTool, setSelectedTool] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');

  const saveApiKey = () => {
    localStorage.setItem('gemini_api_key', apiKey);
    toast.success('API key saved!');
  };

  const handleGenerate = async () => {
    if (!apiKey) { toast.error('Please set your Gemini API key first.'); return; }
    if (!selectedTopic) { toast.error('Please select a topic.'); return; }

    const topic = topics.find(t => t.id === selectedTopic);
    const subject = subjects.find(s => s.id === selectedSubject);
    if (!topic || !subject) return;

    setLoading(true);
    setResult('');
    try {
      let text;
      switch (selectedTool) {
        case 'summary': text = await generateSummary(topic.name, subject.name); break;
        case 'questions': text = await generateQuestions(topic.name, subject.name); break;
        case 'flashcards': text = await generateFlashcards(topic.name, subject.name); break;
        default: return;
      }
      setResult(text);
      toast.success('Generated successfully!');
    } catch (err) {
      toast.error(err.message || 'Generation failed. Check your API key.');
    } finally {
      setLoading(false);
    }
  };

  const availableTopics = selectedSubject ? getTopicsBySubject(selectedSubject) : topics;

  return (
    <motion.div className="ai-page" variants={container} initial="hidden" animate="show">
      <motion.div className="page-header" variants={item}>
        <div>
          <h1><HiOutlineSparkles /> AI Study Assistant</h1>
          <p className="page-subtitle">Generate study materials powered by Gemini AI</p>
        </div>
      </motion.div>

      {/* API Key */}
      <motion.div className="api-key-section" variants={item}>
        <div className="api-key-header">
          <HiOutlineKey className="key-icon" />
          <div>
            <h3>Gemini API Key</h3>
            <p>Get your free key from <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio</a></p>
          </div>
        </div>
        <div className="api-key-input-row">
          <div className="api-key-field">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your Gemini API key..."
            />
            <button className="icon-btn" onClick={() => setShowKey(!showKey)}>
              {showKey ? <HiOutlineEyeOff /> : <HiOutlineEye />}
            </button>
          </div>
          <button className="btn-primary" onClick={saveApiKey}>Save Key</button>
        </div>
      </motion.div>

      {/* Tool Cards */}
      <motion.div className="tools-grid" variants={container}>
        {TOOLS.map(tool => (
          <motion.div
            key={tool.id}
            className={`tool-card ${selectedTool === tool.id ? 'selected' : ''}`}
            style={{ '--tool-color': tool.color }}
            onClick={() => { setSelectedTool(tool.id); setResult(''); }}
            variants={item}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="tool-icon-wrap">
              <tool.icon />
            </div>
            <h3>{tool.label}</h3>
            <p>{tool.desc}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Generation Panel */}
      <AnimatePresence>
        {selectedTool && (
          <motion.div
            className="gen-panel"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <h3>Generate {TOOLS.find(t => t.id === selectedTool)?.label}</h3>
            <div className="gen-controls">
              <div className="form-group">
                <label>Subject</label>
                <select value={selectedSubject} onChange={e => { setSelectedSubject(e.target.value); setSelectedTopic(''); }}>
                  <option value="">All Subjects</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Topic *</label>
                <select value={selectedTopic} onChange={e => setSelectedTopic(e.target.value)}>
                  <option value="">Select a topic</option>
                  {availableTopics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <button className="btn-primary gen-btn" onClick={handleGenerate} disabled={loading}>
                {loading ? (
                  <><span className="spinner" /> Generating...</>
                ) : (
                  <><HiOutlineSparkles /> Generate</>
                )}
              </button>
            </div>

            {loading && (
              <div className="skeleton-block">
                <div className="skeleton-line w80" />
                <div className="skeleton-line w100" />
                <div className="skeleton-line w60" />
                <div className="skeleton-line w90" />
                <div className="skeleton-line w70" />
              </div>
            )}

            {result && (
              <motion.div
                className="result-card"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <pre className="result-text">{result}</pre>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AITools;
