const express = require("express");
const { getQuestions, submitQuiz } = require("../controllers/questionController");

const router = express.Router();

router.get("/get", getQuestions);
router.post("/submit", submitQuiz);

module.exports = router;

