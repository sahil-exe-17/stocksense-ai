# Stock Sense AI - Application Workflow & Architecture

## Core Concept
Stock Sense AI is a high-fidelity, liquid-glass themed financial intelligence platform designed for the Bombay Stock Exchange (BSE). It uses a multi-model Machine Learning approach to forecast stock prices, analyze market sentiment, and provide risk metrics.

## Step-by-Step Workflow

### 1. User Interaction (Frontend)
- The user launches the React application (Vite + React).
- The user inputs a stock ticker (e.g., `TCS`) in the top search bar.
- The UI instantly displays a glassmorphism dashboard and sets the app into a "Loading" state.

### 2. Data Retrieval (Backend)
- The React app makes an HTTP GET request to the FastAPI backend: `/api/predict/TCS`.
- The FastAPI backend intercepts the request and automatically appends the BSE suffix (`.BO`) to make it `TCS.BO`.
- The backend uses the `yfinance` library to download the last 1 year of daily historical stock data directly from Yahoo Finance servers.

### 3. Feature Engineering & AI Preparation
- Once the data is downloaded into a Pandas DataFrame, the system calculates technical indicators:
  - **10-day Simple Moving Average (SMA_10)**
  - **30-day Simple Moving Average (SMA_30)**
  - **Daily Returns & Volatility**

### 4. Machine Learning Processing (The Ensemble Engine)
The backend does not rely on a single algorithm; it uses an **Ensemble approach** to guarantee stability and accuracy:
1.  **Linear Regression**: Acts as the baseline trend identifier.
2.  **MLP Regressor (Neural Network)**: Acts as a lightweight proxy for an LSTM model, finding complex, non-linear patterns in the historical data without requiring massive GPU power.
3.  **XGBoost Regressor**: Uses gradient boosting to correct the errors of the other models and provide an accuracy boost.
- **Weighted Output**: The final predicted price for the next 7 days is a weighted average: (30% Linear + 30% Neural Net + 40% XGBoost).

### 5. Advanced Intelligence Modules
Simultaneously, the backend runs secondary AI modules:
-   **Risk Analysis AI**: Calculates the Standard Deviation of the stock's returns and the Maximum Drawdown over the last 30 days to assign a Risk Score (Low, Medium, or High).
-   **Pattern Recognition AI**: Scans the price history to flag mathematical "Support Zones" and "Breakouts".
-   **Sentiment Analysis (VADER NLP)**: Fetches the latest news headlines for the stock and mathematically scores them (Positive, Negative, Neutral) to generate a Fear/Greed "Market Mood Index".

### 6. Data Delivery & Rendering (Frontend)
- The backend bundles the historical data, the 7-day predicted data, the sentiment scores, and the risk analysis into a single JSON object.
- The frontend receives this JSON and maps it to the **Recharts LineChart**.
- The UI dynamically generates the "7-Day Exact AI Price Forecast" cards, updates the Circular Gauge for Market Mood, and sets the Smart Alerts based on the probability confidence returned by the AI.

## Technology Stack
- **Frontend**: React, Vite, Lucide-React (Icons), Recharts (Graphing), Vanilla CSS (Liquid Glass UI).
- **Backend**: Python 3, FastAPI, Uvicorn, Pandas, NumPy, Scikit-learn, XGBoost, yfinance, vaderSentiment.
