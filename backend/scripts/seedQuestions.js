const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Question = require("../models/Question");

dotenv.config();

const dataPath = path.join(__dirname, "../db/db.json");

const normalizeQuestion = (question) => {
    const correctIndex = Number(question.correctAnswer) - 1;

    if (Number.isNaN(correctIndex) || correctIndex < 0 || correctIndex > 3) {
        throw new Error(`Invalid correctAnswer index for question "${question.question}"`);
    }

    return {
        ...question,
        correctAnswer: correctIndex
    };
};

const seed = async () => {
    try {
        const questionsRaw = fs.readFileSync(dataPath, "utf-8");
        const questions = JSON.parse(questionsRaw).map(normalizeQuestion);

        if (!questions.length) {
            throw new Error("No questions found in db.json");
        }

        await mongoose.connect(process.env.MONGODB_URI);
        await Question.deleteMany();
        await Question.insertMany(questions);

        console.log(`Seeded ${questions.length} questions.`);
    } catch (error) {
        console.error("Failed to seed questions:", error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seed();

