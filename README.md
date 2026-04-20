# AI Study Companion

A modern, intelligent study management application built with React. It helps students track their subjects, organize topics, and utilizes the advanced Gemini AI model to instantly generate study materials like summaries, practice questions, and flashcards.

## 🌟 Features

- **Subject & Topic Management**: Create, update, and organize your study materials by subjects and specific topics.
- **Progress Tracking**: Monitor your completion rate across different subjects.
- **AI-Powered Study Aids (Gemini API)**:
  - **Auto-Summarization**: Generate concise, structured summaries for any topic.
  - **Practice Questions**: Create customized practice questions (conceptual, application, and challenging) along with an answer key.
  - **Flashcards**: Instantly generate question/answer flashcards for quick revision.
- **Interactive & Responsive UI**: Beautiful, staggered animations and fluid layout transitions powered by Framer Motion.
- **Local Data Persistence**: Your subjects, topics, and tasks are automatically saved securely in your browser's local storage—no database required.
- **Motivation Boosts**: Get random motivational quotes to keep you going during intense study sessions.

## 🛠️ Built With

- **Frontend Framework**: React (Hooks, Context API)
- **State Management**: `useReducer` and `useContext`
- **Form Handling**: `react-hook-form` + `yup` (validation)
- **Animations**: `framer-motion`
- **Styling**: Vanilla CSS
- **AI Integration**: Google Gemini API (`gemini-2.5-flash` / `gemini-2.0-flash`) via `axios`
- **Deployment**: Firebase Hosting

## 🚀 Getting Started

### Prerequisites
Make sure you have Node.js and npm installed on your machine.
You will also need a free **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/).

### Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repository-url>
   cd "react project 2"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   # or npm start, depending on your setup
   ```

4. **Set Up the AI Features:**
   - Open the application in your browser.
   - Navigate to the **AI Tools** settings (or when prompted).
   - Enter your Gemini API Key. It will be securely stored in your browser's local storage.

## 📁 Project Architecture Details

- **Global State (`StudyContext.jsx`)**: Handles the core data model (Subjects, Topics, Tasks, Revisions) using `useReducer` and persists it via `localStorage`.
- **AI Service (`aiService.js`)**: Manages the connection to the Gemini API, featuring automatic rate-limit handling and model fallbacks (e.g., if one model is overloaded, it seamlessly switches to a backup model).
- **Custom Hooks**: Includes utilities like `useDebounce` to optimize performance when searching/filtering the subject list.

## 🚢 Deployment

This project comes pre-configured for deployment via **Firebase Hosting**. 
To deploy your own version:
```bash
npm run build
firebase deploy
```

## 📄 License
This project is open-source and available for educational use.
