import axios from 'axios';

const MODELS = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
];

const getApiKey = () => localStorage.getItem('gemini_api_key') || '';

const callGemini = async (prompt) => {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('Please set your Gemini API key in the AI Tools settings.');

  let lastError = null;

  for (const model of MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const res = await axios.post(
        url,
        { contents: [{ parts: [{ text: prompt }] }] },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 30000,
        }
      );

      const text = res.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('No response from Gemini API.');
      return text;
    } catch (err) {
      lastError = err;
      const status = err.response?.status;
      // If rate limited (429) or model not found (404), try next model
      if (status === 429 || status === 404) continue;
      // For other errors, throw immediately
      throw new Error(getErrorMessage(err));
    }
  }

  throw new Error(getErrorMessage(lastError));
};

const getErrorMessage = (err) => {
  const status = err.response?.status;
  const msg = err.response?.data?.error?.message || err.message;

  if (status === 429) return 'Rate limit reached. Please wait 1-2 minutes and try again.';
  if (status === 403) return 'API key does not have access. Check your key permissions at Google AI Studio.';
  if (status === 400) return `Bad request: ${msg}`;
  if (status === 401) return 'Invalid API key. Please check your key and try again.';
  return msg || 'An unknown error occurred.';
};

export const generateSummary = async (topicName, subjectName) => {
  const prompt = `You are an expert tutor. Generate a concise, well-structured study summary for the topic "${topicName}" in the subject "${subjectName}". 
Include:
- Key concepts and definitions
- Important formulas or rules (if applicable)
- Common examples
- Tips for remembering key points

Format the response in clear markdown with headings and bullet points.`;
  return callGemini(prompt);
};

export const generateQuestions = async (topicName, subjectName) => {
  const prompt = `You are an expert tutor. Generate 8 practice questions for the topic "${topicName}" in the subject "${subjectName}".
Include a mix of:
- 3 conceptual/theory questions
- 3 application/problem-solving questions
- 2 challenging/advanced questions

Number each question. After all questions, provide brief answers/hints under a separate "Answer Key" section.
Format in clean markdown.`;
  return callGemini(prompt);
};

export const generateFlashcards = async (topicName, subjectName) => {
  const prompt = `You are an expert tutor. Generate 10 flashcards for the topic "${topicName}" in the subject "${subjectName}".
Each flashcard should have:
- **Front**: A clear question or concept
- **Back**: A concise answer or explanation

Format each flashcard as:
### Card N
**Q:** [question]
**A:** [answer]

Make them useful for quick revision before an exam.`;
  return callGemini(prompt);
};

export const fetchMotivationalQuote = async () => {
  try {
    const res = await axios.get('https://api.quotable.io/random', { timeout: 3000 });
    return { text: res.data.content, author: res.data.author };
  } catch {
    const fallbackQuotes = [
      { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
      { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
      { text: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
      { text: "The expert in anything was once a beginner.", author: "Helen Hayes" },
      { text: "Learning never exhausts the mind.", author: "Leonardo da Vinci" },
    ];
    return fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
  }
};
