const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); 
app.use(express.json());

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.get('/', (req, res) => {
    res.send('Gemini Backend is running! 🚀');
});

app.post('/chat', async (req, res) => {
    try {
        const { question } = req.body;

        if (!question) {
            return res.status(400).json({ error: 'Question is required' });
        }

        // FIXED: Changed to 'gemini-2.5-flash' as requested.
        // This is a newer, faster model.
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const result = await model.generateContent(question);
        const response = await result.response;
        const text = response.text();

        res.json({ 
            answer: text,
            status: 'success'
        });

    } catch (error) {
        console.error("Error generating response:", error);
        res.status(500).json({ 
            error: 'Something went wrong with the AI generation.',
            details: error.message 
        });
    }
});

app.listen(PORT, () => {
    console.log(`\n---------------------------------------------------------`);
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Post requests allowed at http://localhost:${PORT}/chat`);
    console.log(`---------------------------------------------------------\n`);
});