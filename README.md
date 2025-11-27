# MCQ Quiz Application (MERN)

A full-stack MCQ quiz built with the MERN stack. The backend exposes question and submission APIs backed by MongoDB, while the React frontend displays a timed quiz, auto-submits when the timer expires, and shows detailed results including explanations from the database.

## Backend Setup (`/backend`)

1. Install dependencies:
   npm install
2. Create a `.env` file and provide mongodb connection string
3. Seed the database with the sample questions
4. Start the server:
   npm start

## Frontend Setup (`/frontend`)

1. Install dependencies:
   npm install
2. (Optional) Create `.env` and override the backend URL
3. Run the dev server:
   npm run dev

The React app fetches questions from the backend, displays a 10-minute timer, auto-submits when the timer ends, and renders a comprehensive review page with the user’s answer, the correct answer, and the stored explanation for any mistakes.