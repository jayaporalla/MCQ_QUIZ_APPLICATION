import { useCallback, useEffect, useMemo, useState } from "react";
import "./App.css";

const QUIZ_DURATION_SECONDS = 10 * 60; // 10 minutes
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

const formatTime = (seconds) => {
    const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
    const secs = String(seconds % 60).padStart(2, "0");
    return `${mins}:${secs}`;
};

function App() {
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});
    const [status, setStatus] = useState("loading");
    const [error, setError] = useState("");
    const [timeLeft, setTimeLeft] = useState(QUIZ_DURATION_SECONDS);
    const [result, setResult] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [submissionReason, setSubmissionReason] = useState("manual");

    const handleSubmit = useCallback(
    async (auto = false) => {
        if (submitted || submitting || !questions.length) return;
        if (!auto) {
            const unanswered = questions.filter(q => answers[q.id] === undefined);

            if (unanswered.length > 0) {
                const firstUnanswered = unanswered[0];
                alert(`Please answer Question ${questions.indexOf(firstUnanswered) + 1} before submitting.`);
                return;
            }
        }
        setSubmitting(true);
        setSubmitted(true);
        setSubmissionReason(auto ? "auto" : "manual");
        try {
            const payload = {
                responses: questions.map((item) => ({
                    questionId: item.id,
                    selectedOption: typeof answers[item.id] === "number" ? answers[item.id] : -1
                }))
            };
            const response = await fetch(`${API_BASE_URL}/api/questions/submit`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            if (!response.ok) {
                throw new Error("Unable to submit quiz right now.");
            }
            const data = await response.json();
            setResult(data);
            setError("");
        } catch (err) {
            setError(err.message || "Submission failed");
            setSubmitted(false);
            setSubmissionReason("manual");
            setStatus("ready");
        } finally {
            setSubmitting(false);
        }
    },
    [answers, questions, submitted, submitting]
  );

  useEffect(() => {
    if (result) {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
}, [result]);

    useEffect(() => {
        const fetchQuestions = async () => {
            setStatus("loading");
            try {
                const response = await fetch(`${API_BASE_URL}/api/questions/get`);
                if (!response.ok) {
                    throw new Error("Unable to load questions. Please seed the database.");
                }
                const data = await response.json();
                setQuestions(data.questions || []);
                setTimeLeft(QUIZ_DURATION_SECONDS);
                setStatus("ready");
                setError("");
            } catch (err) {
                setError(err.message || "Unexpected error");
                setStatus("error");
            }
        };

        fetchQuestions();
    }, []);

    useEffect(() => {
        if (status !== "ready" || submitted) return;

        if (timeLeft === 0) {
            handleSubmit(true);
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);

        return () => clearInterval(timer);
    }, [status, submitted, timeLeft, handleSubmit]);

    const answeredCount = useMemo(
        () => Object.values(answers).filter((value) => typeof value === "number" && value > -1).length,
        [answers]
    );

    const handleAnswerChange = (questionId, optionIndex) => {
        setAnswers((prev) => ({
            ...prev,
            [questionId]: optionIndex
        }));
    };

    const resetQuiz = () => {
        setAnswers({});
        setResult(null);
        setSubmitted(false);
        setSubmissionReason("manual");
        setTimeLeft(QUIZ_DURATION_SECONDS);
        setError("");
        setStatus("ready");
    };

    const renderContent = () => {
        if (status === "loading") {
            return <p className="info-text">Loading questions...</p>;
        }

        if (status === "error") {
            return <p className="error-text">{error}</p>;
        }

        if (result) {
            const { score, totalQuestions, details } = result;
            return (
                <section className="results-section">
                    <div className="score-card">
                        <h2>Quiz completed</h2>
                        <p className="score">
                            Score: <strong>{score}</strong> / {totalQuestions}
                        </p>
                        <p className="meta">
                            Submitted {submissionReason === "auto" ? "automatically (timer expired)" : "manually"}
                        </p>
                        <button className="primary" onClick={resetQuiz}>
                            Try again
                        </button>
                    </div>

                    <div className="result-list">
                        {details.map((item, index) => {
                            const isCorrect = item.status === "correct";
                            const answeredText = item.selectedAnswer ?? "Not answered";

                            return (
                                <article
                                    key={item.questionId || index}
                                    className={`result-card ${isCorrect ? "correct" : "wrong"}`}
                                >
                                    <header>
                                        <span>Question {index + 1}</span>
                                        <p>{item.question}</p>
                                    </header>
                                    <p>
                                        <strong>Your answer:</strong> {answeredText}
                                    </p>
                                    <p>
                                        <strong>Correct answer:</strong> {item.correctAnswer}
                                    </p>
                                    <p className="status">Status: {isCorrect ? "Correct" : "Wrong"}</p>
                                    {!isCorrect && item.explanation && (
                                        <p className="explanation">
                                            <strong>Explanation:</strong> {item.explanation}
                                        </p>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                </section>
            );
        }

        return (
            <div className="quiz-section">
                {error && <p className="error-text inline">{error}</p>}
                <div className="quiz-meta">
                    <p>
                        Answered {answeredCount} / {questions.length}
                    </p>
                    <p className={`timer ${timeLeft < 60 ? "danger" : ""}`}>{formatTime(timeLeft)}</p>
                </div>
                {questions.map((question, index) => (
                    <article key={question.id} className="question-card">
                        <header>
                            <span>Question {index + 1}</span>
                            <p>{question.question}</p>
                        </header>
                        <div className="options-grid">
                            {question.options.map((option, optionIdx) => {
                                const selected = answers[question.id] === optionIdx;
                                return (
                                    <label
                                        key={optionIdx}
                                        className={`option ${selected ? "selected" : ""}`}
                                    >
                                        <input
                                            type="radio"
                                            name={question.id}
                                            value={optionIdx}
                                            checked={selected}
                                            onChange={() => handleAnswerChange(question.id, optionIdx)}
                                        />
                                        <span>{option}</span>
                                    </label>
                                );
                            })}
                        </div>
                    </article>
                ))}
                <button className="primary" onClick={() => handleSubmit(false)} disabled={submitting}>
                    {submitting ? "Submitting..." : "Submit Quiz"}
                </button>
            </div>
        );
    };

    return (
        <main className="app-shell">
            <header className="app-header container">
                <div>
                    <h2 className="eyebrow">MCQ Quiz Application</h2>
                    <p className="subtitle">Test your knowledge with five quick questions.</p>
                </div>
            </header>
            {renderContent()}
        </main>
    );
}

export default App;
