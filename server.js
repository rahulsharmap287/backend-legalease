const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Gemini setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ✅ Health route (Render ke liye important)
app.get('/', (req, res) => {
  res.send("Backend Running 🚀");
});

app.get('/api/quiz/:category', async (req, res) => {
  const { category } = req.params;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

    const prompt = `You are an Indian Law expert. Generate 5 multiple-choice questions about "${category}". 
    Return ONLY a raw JSON array. No markdown, no backticks.
    Format: [{"q": "Question Text", "options": ["A", "B", "C", "D"], "correct": 0}]`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text().trim();

    const cleanJson = text.replace(/```json|```/g, "").trim();
    const questions = JSON.parse(cleanJson);

    res.json(questions);

  } catch (error) {
    console.error("❌ GEMINI ERROR:", error.message);
    res.status(500).json({
      error: "AI error",
      details: error.message
    });
  }
});

// ✅ IMPORTANT: Render ke liye PORT fix
const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});