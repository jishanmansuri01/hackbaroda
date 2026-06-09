# 🕵️ CompeteIQ - AI-Powered Competitive Intelligence Agent

> Built for HackBaroda Hackathon | Solo Project

## 🚀 Overview

CompeteIQ is an AI-powered platform that automatically monitors and analyzes competitors in real time. It collects data from competitor websites, detects changes, stores historical memory, and generates actionable business intelligence reports using AI.

## 🎯 Problem Statement

Organizations struggle to maintain awareness of competitor activities because information is scattered across websites, blogs, and news. Manual monitoring is time-consuming and incomplete. CompeteIQ solves this by automating the entire competitive intelligence pipeline.

## ✨ Features

- 🔍 **Automated Web Scraping** — Extracts content from competitor websites automatically
- 🔔 **Change Detection** — Detects pricing changes, new features, and strategic shifts
- 🧠 **Vector Memory (ChromaDB)** — Remembers 6+ months of competitor history semantically
- 🤖 **AI Chat Interface** — Ask natural language questions about competitor activities
- 📄 **Executive Reports** — Generates professional intelligence briefings instantly
- 📊 **Live Dashboard** — Visual overview of all tracked competitors

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js + Tailwind CSS + Vite |
| Backend | FastAPI (Python) |
| Database | SQLite |
| Vector Memory | ChromaDB |
| AI Model | Groq (Llama 4 Scout) |
| Web Scraping | BeautifulSoup + Requests |
| Task Scheduling | APScheduler |

## 🏗️ Architecture
Competitor Website → Web Scraper → Change Detector → SQLite DB
↓
ChromaDB Memory
↓
Groq AI (Llama 4 Scout)
↓
Dashboard + Chat + Reports
## ⚡ Quick Start

### Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate
python -m pip install -r requirements.txt
# Add your GROQ_API_KEY to .env file
python -m uvicorn main:app --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 📁 Project Structure
hackbaroda/
├── backend/
│   ├── main.py            # FastAPI routes
│   ├── database.py        # SQLite models
│   ├── scraper.py         # Web scraping
│   ├── change_detector.py # Change detection
│   ├── memory.py          # ChromaDB vector memory
│   ├── ai_agent.py        # Groq AI integration
│   └── .env               # API keys (not committed)
└── frontend/
└── src/
├── App.jsx
└── components/
├── Dashboard.jsx
├── AddCompetitor.jsx
├── Chat.jsx
└── Report.jsx

## 🎬 Demo Flow

1. Add a competitor (e.g. Supabase, Render)
2. Click **Scrape** to analyze their website
3. Ask the **AI Chat** — *"What is Supabase's strategy?"*
4. Generate an **Executive Report** in one click

## 👨‍💻 Built By

**Jishan Mansuri** — Solo Developer
Coders corner core team member
HackBaroda 2026