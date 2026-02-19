import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";
import axios from "axios";


dotenv.config();



const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});


const app = express();

let chatHistory = []; // stores the conversation

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("StudyMate AI Backend is running ");
});


app.post("/chat", async (req, res) => {
  const userMessage = req.body.message;

  console.log("Received message:", userMessage);

  // Add user message to history
  chatHistory.push({ role: "user", content: userMessage });

  try {
    // Send full conversation history to Ollama
    const response = await axios.post("http://localhost:11434/api/generate", {
      model: "phi3",
      prompt: chatHistory.map(m => `${m.role}: ${m.content}`).join("\n"),
      stream: false
    });

    const botReply = response.data.response;

    // Add AI reply to history
    chatHistory.push({ role: "bot", content: botReply });

    console.log("Ollama response:", botReply);

    res.json({ reply: botReply });

  } catch (error) {
    console.error("Error talking to Ollama:", error.response?.data || error.message);
    res.json({ reply: "Error connecting to AI model." });
  }
});

// Optional: reset conversation
app.post("/reset", (req, res) => {
  chatHistory = [];
  res.json({ reply: "Chat history cleared!" });
});

  

app.listen(5000, () => {
  console.log("Server is running on port 5000");
});



