const express = require("express");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const cors = require("cors");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const questionRoutes = require("./Routes/questionRoutes");

// Connected to MongoDB
mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => console.log(`MongoDB Connected!`))
    .catch((error) => console.log(`Error`, error));

app.use("/api/questions", questionRoutes);

// Starting backend Server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`server started on ${PORT}`));