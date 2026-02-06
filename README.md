🧠 AI Expense Tracker

An expense tracker for people who hate filling forms.

Instead of asking users to enter amount, category, merchant, date, math, duniya bhar ke dropdowns, this app lets them type a single natural sentence like:

“I sent $100 for a coffee with a client”

The system uses AI to extract structured expense data in real time.

No bakchodi. Just type and move on.

Built by: [YOUR NAME]
GitHub: [YOUR GITHUB]
Time to build: [X hours] (with AI assistance, obviously)

🎥 Demo

📹 Screen Recording:
[Link to demo video]

🧠 Why This Exists

Most expense apps feel like tax-filing software from 2009.

This app flips the model:

Humans → speak/write naturally

Machines → do the boring work

The goal is zero friction expense logging using AI + backend validation.

🛠️ Tech Stack

Mobile

React Native

Expo

TypeScript

Backend

Node.js

Express

TypeScript

Database

SQLite (simple, local, no drama)

AI

Gemini / OpenAI / Groq (pluggable)

🚀 Setup Instructions
Prerequisites

Node.js 18+

npm or yarn

Expo CLI

AI service API key (Gemini / OpenAI / Groq)

Backend Setup
cd backend
npm install
cp .env.example .env
# Add your AI API key in .env
npm run dev


Backend runs on http://localhost:3000

Mobile App Setup
cd mobile
npm install
npm start


Scan the QR using Expo Go on your phone.

📁 Project Structure
ai-expense-tracker/
├── backend/
│   ├── src/
│   │   ├── routes/        # API routes
│   │   ├── services/      # AI + business logic
│   │   ├── validators/   # Schema & sanity checks
│   │   └── index.ts
│   └── prisma/sqlite.db
│
├── mobile/
│   ├── screens/           # App screens
│   ├── components/        # Reusable UI
│   ├── services/          # API calls
│   └── App.tsx


Clean separation:
AI is dumb, backend is smart.

🤖 AI Prompt Design
System Prompt Used
You are an expense parsing engine.

Given a short natural language sentence describing an expense,
extract structured data and return ONLY valid JSON.

Rules:
- Do not explain anything
- Do not guess unknown values
- Use null if unsure
- Use only predefined categories
- Include a confidence_score between 0 and 1

Return format:
{
  "amount": number | null,
  "currency": string | null,
  "category": string | null,
  "merchant": string | null,
  "is_client_expense": boolean | null,
  "confidence_score": number
}

Why This Approach

The prompt forces deterministic output, prevents AI hallucination, and keeps validation on the backend instead of trusting the model blindly.

AI suggests. Backend decides.

⏱️ Time Breakdown
Task	Time
Project setup	X min
Backend APIs	X min
AI integration	X min
Mobile app	X min
Testing & polish	X min
Total	X hours
🔮 What I’d Add With More Time

 Receipt image upload + OCR

 Multi-expense parsing in one sentence

 Offline-first support

 Expense confidence review UI

 Export to CSV / accounting tools

🧰 AI Tools Used

ChatGPT – architecture, prompt design, edge cases

Gemini / OpenAI / Groq – real-time expense parsing

Most useful prompt:

“Return ONLY valid JSON. No explanations. No guessing.”

📜 License

MIT

Do whatever you want with it.
Break it. Fork it. Ship it. Just don’t make users fill 12 fields for a coffee.