const Question = require("../models/Question");

const mapQuestionForClient = (questionDoc) => ({
    id: questionDoc._id.toString(),
    question: questionDoc.question,
    options: questionDoc.options
});

exports.getQuestions = async (req, res) => {
    try {
        const questions = await Question.find().sort({ createdAt: 1 });

        if (!questions.length) {
            return res.status(404).json({ message: "No questions found. Seed the database first." });
        }

        res.json({
            total: questions.length,
            questions: questions.map(mapQuestionForClient)
        });
    } catch (error) {
        console.error("Error fetching questions:", error);
        res.status(500).json({ message: "Unable to fetch questions." });
    }
};

exports.submitQuiz = async (req, res) => {
    const { responses } = req.body;

    if (!Array.isArray(responses)) {
        return res.status(400).json({ message: "Responses must be an array." });
    }

    try {
        const questionIds = responses.map((item) => item.questionId);
        const questions = await Question.find({ _id: { $in: questionIds } });
        const questionMap = new Map(questions.map((q) => [q._id.toString(), q]));

        const details = responses.map(({ questionId, selectedOption }) => {
            const question = questionMap.get(questionId);

            if (!question) {
                return {
                    questionId,
                    question: "Question not found",
                    status: "invalid",
                    explanation: "This question no longer exists in the database."
                };
            }

            const isCorrect = selectedOption === question.correctAnswer;

            return {
                questionId,
                question: question.question,
                selectedAnswerIndex: selectedOption,
                selectedAnswer: typeof selectedOption === "number" ? question.options[selectedOption] ?? null : null,
                correctAnswerIndex: question.correctAnswer,
                correctAnswer: question.options[question.correctAnswer],
                status: isCorrect ? "correct" : "wrong",
                explanation: isCorrect ? null : question.explanation
            };
        });

        const totalQuestions = questions.length;
        const correctAnswers = details.filter((item) => item.status === "correct").length;

        res.json({
            totalQuestions,
            score: correctAnswers,
            details
        });
    } catch (error) {
        console.error("Error grading quiz:", error);
        res.status(500).json({ message: "Unable to grade quiz responses." });
    }
};

