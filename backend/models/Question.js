const mongoose = require("mongoose");

const schema = new mongoose.Schema(
    {
        question: { type: String, required: true },
        options: {
            type: [String],
            required: true,
            validate: {
                validator: (arr) => Array.isArray(arr) && arr.length === 4,
                message: "Each question must have exactly four options"
            }
        },
        correctAnswer: {
            type: Number,
            min: 0,
            max: 3,
            required: true
        },
        explanation: { type: String, required: true }
    },
    { timestamps: true }
);

const Question = mongoose.model("Question", schema);
module.exports = Question;