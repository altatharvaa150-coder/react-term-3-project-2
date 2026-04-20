# AI Study Companion - Interview Preparation Guide

Based on the code files and the architecture of the AI Study Companion app, an interviewer will likely focus on how you manage complex state, your use of custom and built-in hooks, performance optimizations, and backend integrations (specifically the generative AI part).

Here is a comprehensive list of interview questions you can expect, categorized by topic, along with hints on how you should answer them:

## 1. Project Overview & Use Cases

**Q1: Can you walk me through the main use cases of your AI Study Companion application?**
* **Expected Answer:** Explain that it allows students to track subjects and topics, monitor their syllabus completion, persist their study data, and interact with the Gemini AI to generate topic summaries, practice questions, and flashcards.

**Q2: What problem does this application solve for students?**
* **Expected Answer:** It creates an organized, centralized location to plan studies, breaks down large subjects into manageable topics, tracks progress, and uses AI to instantly generate study materials—reducing the time students spend preparing to study rather than actually studying.

## 2. React Hooks & Custom Hooks

**Q3: I see you created a custom `useDebounce` hook. Can you explain what debouncing is, why you needed it here, and how you implemented it?**
* **Expected Answer:** Debouncing ensures a function isn't called too frequently. You used it in `Subjects.jsx` for the search bar. Instead of filtering the subject list (or potentially making API calls) on every single keystroke, `useDebounce` waits for the user to stop typing for 300ms before returning the new value. It works by setting a `setTimeout` inside a `useEffect` and running a cleanup function `clearTimeout` every time the value changes.

**Q4: You're using `useReducer` inside `StudyContext.jsx`. Why did you choose `useReducer` over multiple `useState` hooks?**
* **Expected Answer:** `useReducer` is much better for managing complex state objects (like subjects, topics, tasks, and revisions combined). When actions involve multiple sub-values or when the next state depends on the previous one (like deleting a subject, which also cascades down and deletes related topics and tasks), `useReducer` keeps the logic centralized and clean.

**Q5: Can you explain how you are using `useEffect` in `StudyContext.jsx` and what dependency array you provided?**
* **Expected Answer:** `useEffect` is used to trigger the `saveState` function, saving the current state to `localStorage` every time the state changes. The dependency array is `[state]`, ensuring data persists between page reloads immediately. 

**Q6: What is `useContext` and how are you utilizing it in this project?**
* **Expected Answer:** Instead of "prop drilling" (passing props down multiple layers of components), `createContext` and `useContext` allow deeply nested child components to access global application state directly. You encapsulated this in a custom helper hook, `useStudy()`, which ensures it throws a clear error if used outside of the `StudyProvider`.

## 3. State Management & Libraries

**Q7: How are you managing form validations and submissions in the subjects and topics modals?**
* **Expected Answer:** By using `react-hook-form` paired with `yup` for schema validation. This allows for clean, uncontrolled form inputs which are much more performant than standard controlled components updating on every keystroke, and neatly handles requirement validations (like name required, notes optional).

**Q8: I noticed you are using `framer-motion`. How does it improve the user experience, and what is `AnimatePresence` used for?**
* **Expected Answer:** It adds premium layout animations and staggered list renders. `AnimatePresence` specifically handles the "exit" animations when an element is removed from the DOM (like when deleting a subject or closing a modal), which standard React cannot animate elegantly on its own.

## 4. Advanced Concepts & AI Integration

**Q9: Walk me through your `aiService.js`. How do you handle errors and rate-limiting from the Gemini API?**
* **Expected Answer:** Explain your fallback mechanism. You maintain an array of `MODELS` (`gemini-2.5-flash`, `gemini-2.0-flash`). If an API call fails with a `429` (Rate Limited) or `404`, the `catch` block catches it, uses the `continue` statement inside a `for...of` loop to switch to the backup model, and retries the request seamlessly without breaking the user experience.

**Q10: Your AI service uses a hardcoded prompt structure. What challenges did you face trying to get Gemini to return consistent data (like exactly 8 questions, or 10 flashcards)?**
* **Expected Answer:** Talk about prompt engineering. Mention that you clearly defined the role ("You are an expert tutor"), the required output structure ("Format each flashcard as ### Card N"), and explicitly asked for Markdown format so you can reliably parse and render it in your React frontend.

**Q11: When the user first visits the site, how do you prevent the app from crashing if their `localStorage` is empty or corrupted?**
* **Expected Answer:** Inside `loadState` in the context, you wrapped the `localStorage.getItem` parsing in a `try...catch` block. If it fails, or if there is no stored data, you safely fall back and return a default state configuration (`DEFAULT_SUBJECTS`, etc.) to ensure the app continues to function.
