# Stock Sense AI – Liquid Glass Edition 🧊

A premium AI-powered Stock Price Prediction Web Application featuring a futuristic Liquid Glass / Frosted Glass UI inspired by Apple Vision Pro and TradingView.

## 🚀 Features
- **Liquid Glass UI**: Strictly monochrome (Black, White, Greys) with deep black gradients, frosted glass morphism, blurred backdrops, and soft lighting.
- **Stock Prediction Dashboard**: Centralized chart displaying historical data and AI predictions using Recharts.
- **AI Insight Panel**: Displays AI Analysis Score, Sentiment Analysis, and Volatility Risk.
- **AI Trading Assistant**: Interactive Chatbot for asking stock-related questions and receiving data-driven insights.

## 📦 Tech Stack
- **Frontend**: React.js, Vite, Recharts, Lucide React
- **Backend**: Python, FastAPI
- **ML & NLP Models**: Random Forest / LSTM (mocked for demo purposes), VADER Sentiment (mocked)

## ⚙️ Setup Instructions

### Prerequisites
- Node.js (v18+)
- Python 3.9+

### 1. Start the Frontend
Open a terminal and navigate to the `frontend` folder:
```bash
cd frontend
npm install
npm run dev
```
The frontend will start at `http://localhost:5173`.

### 2. Start the Backend
Open a new terminal and navigate to the `backend` folder:
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```
The backend will start at `http://localhost:8000`.

## 🎨 Design Philosophy
- **Theme**: Pure monochrome styling, avoiding saturated colors.
- **Micro-interactions**: Subtle hover effects intensifying the background blur and increasing border brightness.
- **Fluid Layout**: Fully responsive CSS layout using Flexbox, perfectly dividing the Sidebar, Main Chart, and Insight Panel.
