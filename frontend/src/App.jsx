import React, { useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea, ReferenceDot
} from 'recharts';
import { 
  TrendingUp, Activity, BarChart2, MessageSquare, Briefcase, 
  Search, Bell, Settings, Send, Zap, Loader, Star, AlertTriangle, ShieldAlert, ArrowUpRight, ArrowDownRight, Clock, Layers, AlertCircle, Lock, Mail, ArrowRight, User
} from 'lucide-react';
import './index.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="glass-panel" style={{ padding: '16px', border: '1px solid rgba(255,255,255,0.3)', zIndex: 100, background: 'rgba(10,10,10,0.9)' }}>
        <p style={{ margin: 0, marginBottom: '8px', color: '#aaa', fontWeight: 'bold' }}>{label}</p>
        {payload.map((entry, index) => {
          if (entry.value === null) return null;
          return (
            <p key={index} style={{ margin: '4px 0', color: entry.color, fontWeight: 'bold', fontSize: '1.1rem' }}>
              {entry.name}: ₹{entry.value.toFixed(2)}
            </p>
          );
        })}
        {data.pattern && (
          <p style={{ margin: '12px 0 0 0', color: '#000', fontWeight: 'bold', fontSize: '0.85rem', background: '#fff', padding: '4px 8px', borderRadius: '4px', display: 'inline-block' }}>
            AI Identified: {data.pattern}
          </p>
        )}
      </div>
    );
  }
  return null;
};

const StockLogo = ({ ticker, size = 40 }) => {
  const letter = ticker ? ticker.replace('.BO', '').charAt(0).toUpperCase() : 'S';
  return (
    <div style={{
      width: `${size}px`, height: `${size}px`, borderRadius: '8px', 
      background: 'linear-gradient(135deg, #444 0%, #111 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 'bold', fontSize: `${size * 0.5}px`, color: 'white',
      border: '1px solid rgba(255,255,255,0.2)', flexShrink: 0
    }}>
      {letter}
    </div>
  );
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [ticker, setTicker] = useState('RELIANCE');
  const [searchInput, setSearchInput] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [data, setData] = useState([]);
  const [marketInfo, setMarketInfo] = useState(null);
  const [sentimentInfo, setSentimentInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [topPicks, setTopPicks] = useState([]);
  const [todaysBuys, setTodaysBuys] = useState([]);
  const [marketSummary, setMarketSummary] = useState(null);

  const [isAppLoading, setIsAppLoading] = useState(true);
  const [splashFade, setSplashFade] = useState(false);

  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    { role: 'ai', content: 'Namaste! I am your BSE Stock Sense AI. Which Indian stock are you looking to buy today?' }
  ]);

  const allPossiblePeers = [
    { ticker: 'WIPRO.BO', name: 'Wipro Limited' },
    { ticker: 'RELIANCE.NS', name: 'Reliance Industries', domain: 'relianceindustries.com' },
    { ticker: 'TCS.NS', name: 'TCS', domain: 'tcs.com' },
    { ticker: 'HDFCBANK.NS', name: 'HDFC Bank', domain: 'hdfcbank.com' },
    { ticker: 'INFY.NS', name: 'Infosys', domain: 'infosys.com' },
    { ticker: 'SBIN.NS', name: 'State Bank of India', domain: 'sbi.co.in' },
    { ticker: 'TMCV.NS', name: 'Tata Motors (CV)', domain: 'tatamotors.com' },
    { ticker: 'TMPV.NS', name: 'Tata Motors (PV)', domain: 'tatamotors.com' },
    { ticker: 'ICICIBANK.BO', name: 'ICICI Bank' },
    { ticker: 'HINDUNILVR.BO', name: 'Hindustan Unilever' },
    { ticker: 'BHARTIARTL.BO', name: 'Bharti Airtel' },
    { ticker: 'ITC.BO', name: 'ITC Limited' },
    { ticker: 'MARUTI.BO', name: 'Maruti Suzuki' },
    { ticker: 'ASIANPAINT.BO', name: 'Asian Paints' },
  ];

  const bseStocksList = [
    "RELIANCE.NS", "RELIANCE", "TCS", "HDFCBANK", "INFY", "ICICIBANK", "HINDUNILVR", "SBIN", "BHARTIARTL",
    "ITC", "KOTAKBANK", "LT", "BAJFINANCE", "ASIANPAINT", "MARUTI", "AXISBANK", "HCLTECH",
    "TITAN", "SUNPHARMA", "BAJAJFINSV", "WIPRO", "NESTLEIND", "ULTRACEMCO", "M&M", "POWERGRID",
    "TATASTEEL", "NTPC", "TECHM", "INDUSINDBK", "GRASIM", "HINDALCO", "JSWSTEEL", "CIPLA",
    "TMCV", "TMPV", "ADANIPORTS", "DIVISLAB", "COALINDIA", "BRITANNIA", "BAJAJ-AUTO", "HEROMOTOCO",
    "EICHERMOT", "UPL", "DRREDDY", "TATACONSUM", "HDFCLIFE", "SBILIFE", "BPCL", "ONGC", "SHREECEM",
    "APOLLOHOSP", "ZOMATO", "PAYTM", "NYKAA", "JIOFIN", "IRCTC", "RVNL", "IREDA", "SUZLON",
    "ADANIENT", "ADANIPOWER", "AWL", "ATGL", "AMBUJACEM", "ACC", "BEL", "BHEL", "CANBK", "DLF",
    "FEDERALBNK", "GAIL", "GMRINFRA", "HAL", "HAVELLS", "IDFCFIRSTB", "IOC", "IRFC", "LTIM",
    "MANAPPURAM", "MAHABANK", "NHPC", "NMDC", "OIL", "PFC", "PNB", "RECLTD", "SAIL", "TATACOMM",
    "TATAELXSI", "TATAPOWER", "TRENT", "VBL", "YESBANK", "ZEEL", "MAZDOCK", "COCHINSHIP",
    "HUDCO", "NBCC", "SJVN", "NHPC", "LICI"
  ];
  
  const [similarStocks, setSimilarStocks] = useState([]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (loginEmail.trim() && loginPassword.trim()) {
      setIsLoggingIn(true);
      setLoginError(null);
      try {
        const res = await fetch(`${API_URL}/api/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: loginEmail, password: loginPassword })
        });
        const data = await res.json();
        
        if (data.error) {
          setLoginError(data.error);
        } else {
          setCurrentUser(loginEmail);
          setIsAuthenticated(true);
          localStorage.setItem('stockSenseUser', loginEmail);
          setTimeout(() => setSplashFade(true), 1500);
          setTimeout(() => setIsAppLoading(false), 2000);
        }
      } catch (err) {
        setLoginError("Could not connect to Database. Ensure Backend is running.");
      }
      setIsLoggingIn(false);
    }
  };

  const fetchData = async (symbol) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const emailQuery = currentUser ? `?email=${encodeURIComponent(currentUser)}` : '';
      const resPredict = await fetch(`${API_URL}/api/predict/${symbol}${emailQuery}`);
      const dataPredict = await resPredict.json();

      if (dataPredict.error) {
        setErrorMsg(dataPredict.error);
        setIsLoading(false);
        return; 
      }
      
      const resSentiment = await fetch(`${API_URL}/api/sentiment/${symbol}`);
      const dataSentiment = await resSentiment.json();

      setData(dataPredict.chart_data);
      setMarketInfo({
        ticker: dataPredict.ticker,
        price: dataPredict.current_price,
        change: dataPredict.change,
        confidence: dataPredict.confidence,
        trend: dataPredict.trend,
        recommendation: dataPredict.recommendation,
        risk: dataPredict.risk,
        alert: dataPredict.alert
      });
      
      if (!dataSentiment.error) {
        setSentimentInfo(dataSentiment);
      }
      
      const shuffled = [...allPossiblePeers].sort(() => 0.5 - Math.random());
      setSimilarStocks(shuffled.slice(0, 4));
      
    } catch (error) {
      console.error("Error fetching data:", error);
      setErrorMsg("Failed to connect to the Stock Sense AI backend.");
    }
    setIsLoading(false);
  };

  const fetchTopPicks = async () => {
    try {
      const res = await fetch(`${API_URL}/api/top-picks`);
      const data = await res.json();
      if (data.picks) {
        setTopPicks(data.picks);
      }
      
      const resBuys = await fetch(`${API_URL}/api/todays-buys`);
      const dataBuys = await resBuys.json();
      if (dataBuys.buys) {
        setTodaysBuys(dataBuys.buys);
      }

      const resSummary = await fetch(`${API_URL}/api/market-summary`);
      const dataSummary = await resSummary.json();
      if (dataSummary.sectors) {
        setMarketSummary(dataSummary);
      }
    } catch (e) {
      console.error("Error fetching supplemental data", e);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchTopPicks();
      fetchData(ticker);
    }
  }, [isAuthenticated, ticker]);

  useEffect(() => {
    const savedUser = localStorage.getItem('stockSenseUser');
    if (savedUser) {
      setCurrentUser(savedUser);
      setIsAuthenticated(true);
      setTimeout(() => setSplashFade(true), 500);
      setTimeout(() => setIsAppLoading(false), 1000);
    }
  }, []);

  const handleSearchSelect = (selectedTicker) => {
    setTicker(selectedTicker.toUpperCase().trim());
    setSearchInput('');
    setShowDropdown(false);
    setActiveTab('dashboard');
  };

  const handleSearchKeydown = (e) => {
    if (e.key === 'Enter' && searchInput.trim()) {
      handleSearchSelect(searchInput);
    }
  };

  const filteredStocks = searchInput.trim() 
    ? bseStocksList.filter(s => s.toLowerCase().includes(searchInput.toLowerCase())).slice(0, 8)
    : [];

  if (searchInput.trim() && !filteredStocks.some(s => s.toLowerCase() === searchInput.trim().toLowerCase())) {
    filteredStocks.push(searchInput.trim().toUpperCase());
  }

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setChatInput('');
    
    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, ticker: ticker })
      });
      const data = await res.json();
      
      setMessages(prev => [...prev, { 
        role: 'ai', 
        content: data.response
      }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: "Sorry, connection error." }]);
    }
  };

  if (!isAuthenticated) {
    return (
      <div style={{ height: '100vh', width: '100vw', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#050505', backgroundImage: 'radial-gradient(circle at 50% -20%, #222, #000)' }}>
        <div className="glass-panel" style={{ width: '400px', padding: '48px', display: 'flex', flexDirection: 'column', gap: '24px', border: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={32} color="black" />
            </div>
            <h1 style={{ fontSize: '1.8rem', color: 'white', letterSpacing: '1px', margin: 0 }}>Stock Sense AI</h1>
            <p style={{ color: '#888', margin: 0, fontSize: '0.9rem' }}>Enterprise Database Connected</p>
          </div>
          
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#666' }} />
              <input 
                type="email" 
                placeholder="Database Email ID" 
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
                style={{ width: '100%', padding: '16px 16px 16px 48px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: 'white', fontSize: '1rem', outline: 'none' }} 
              />
            </div>
            
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#666' }} />
              <input 
                type="password" 
                placeholder="Secure Password" 
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
                style={{ width: '100%', padding: '16px 16px 16px 48px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: 'white', fontSize: '1rem', outline: 'none' }} 
              />
            </div>

            {loginError && <div style={{ color: '#ff5555', fontSize: '0.9rem', textAlign: 'center' }}>{loginError}</div>}

            <button type="submit" disabled={isLoggingIn} style={{ width: '100%', padding: '16px', background: 'white', color: 'black', border: 'none', borderRadius: '12px', fontSize: '1rem', fontWeight: 'bold', cursor: isLoggingIn ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '8px', opacity: isLoggingIn ? 0.7 : 1 }}>
              {isLoggingIn ? <Loader className="animate-spin" size={18} /> : 'Access Platform'} <ArrowRight size={18} />
            </button>
          </form>
          
          <div style={{ textAlign: 'center', color: '#555', fontSize: '0.8rem', marginTop: '16px' }}>
            Powered by SQLite Local Storage System
          </div>
        </div>
      </div>
    );
  }

  const predictionStartIndex = data.findIndex(d => d.actual !== null && d.predicted !== null);
  const predictionEndIndex = data.length - 1;
  const patterns = data.filter(d => d.pattern);
  const futurePredictions = data.filter(d => d.predicted !== null && d.actual === null);

  let engineRecommendation = marketInfo?.recommendation?.verdict || "Analyzing...";
  let engineReason = marketInfo?.recommendation?.reason || "Fetching engine results...";

  const moodScore = sentimentInfo?.market_mood?.index || 50;
  const gaugeDasharray = `${(moodScore / 100) * 283} 283`;

  if (isAppLoading) {
    return (
      <div className={`splash-screen ${splashFade ? 'splash-fade-out' : ''}`}>
        <div className="splash-logo-container">
          <Zap size={64} color="white" />
          <div className="splash-logo-text">Stock Sense AI</div>
        </div>
        <div className="splash-loading-bar">
          <div className="splash-loading-fill"></div>
        </div>
      </div>
    );
  }

  const renderDashboard = () => {
    if (errorMsg) {
      return (
        <div className="glass-panel" style={{ padding: '48px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', border: '1px solid rgba(255,50,50,0.3)', background: 'rgba(255,0,0,0.05)' }}>
          <AlertCircle size={64} color="#ff5555" style={{ marginBottom: '16px' }} />
          <h2 style={{ fontSize: '2rem', color: 'white', marginBottom: '8px' }}>Stock Not Found</h2>
          <p style={{ color: '#aaa', fontSize: '1.2rem' }}>{errorMsg}</p>
          <button 
            onClick={() => {setTicker('RELIANCE'); setErrorMsg(null);}} 
            style={{ marginTop: '24px', padding: '12px 24px', background: 'white', color: 'black', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer' }}
          >
            Return to Dashboard
          </button>
        </div>
      );
    }

    return (
      <>
        {marketInfo?.alert && (
          <div className="glass-panel" style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)', marginBottom: '16px' }}>
            <AlertTriangle size={20} color="white" />
            <span style={{ fontSize: '1rem' }}><strong>AI ALERT:</strong> {marketInfo.alert}</span>
          </div>
        )}

        <section className="chart-container glass-panel" style={{ position: 'relative', border: '1px solid rgba(255,255,255,0.15)', background: '#0a0a0a' }}>
          {isLoading && (
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10, borderRadius: '16px' }}>
              <Loader className="animate-spin" size={48} color="white" />
            </div>
          )}

          <div className="chart-header" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '16px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <StockLogo ticker={marketInfo?.ticker || ticker} size={48} />
              <div>
                <h2 style={{ fontSize: '2rem', margin: 0, letterSpacing: '1px' }}>{marketInfo?.ticker || ticker} <span style={{fontSize: '1rem', color: '#888', fontWeight: 'normal'}}>Past Trend & AI Prediction</span></h2>
                <p style={{ color: '#aaa', margin: '4px 0 0 0' }}>Displaying Past 120 Days Trend + 7 Day Ensemble Forecast</p>
              </div>
            </div>
            <div className="price-display" style={{ textAlign: 'right' }}>
              <div className="price" style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>₹{marketInfo?.price?.toLocaleString('en-IN', { minimumFractionDigits: 2 }) || '0.00'}</div>
              <div className="change" style={{ color: marketInfo?.change >= 0 ? '#ffffff' : '#aaaaaa', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px', fontSize: '1.2rem' }}>
                {marketInfo?.change >= 0 ? <ArrowUpRight size={20}/> : <ArrowDownRight size={20}/>}
                {marketInfo?.change || 0}% Today
              </div>
            </div>
          </div>
          
          <div style={{ width: '100%', height: '350px', minHeight: '350px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 20, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" stroke="#888" tick={{ fill: '#888', fontSize: 12 }} dy={10} minTickGap={30} />
                <YAxis domain={['auto', 'auto']} stroke="#888" tick={{ fill: '#888', fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} />
                
                {predictionStartIndex !== -1 && (
                  <ReferenceArea x1={data[predictionStartIndex]?.date} x2={data[predictionEndIndex]?.date} fill="rgba(255,255,255,0.05)" />
                )}

                <Line 
                  type="monotone" 
                  dataKey="actual" 
                  stroke="#aaaaaa" 
                  strokeWidth={3} 
                  dot={false}
                  connectNulls={true}
                  name="Past Trend (120 Days)"
                />
                
                <Line 
                  type="monotone" 
                  dataKey="predicted" 
                  stroke="#ffffff" 
                  strokeWidth={4} 
                  strokeDasharray="6 6"
                  dot={false}
                  connectNulls={true}
                  name="AI Forecast Result"
                />

                {patterns.map((pt, i) => (
                  <ReferenceDot 
                    key={i} 
                    x={pt.date} 
                    y={pt.actual} 
                    r={6} 
                    fill="#000" 
                    stroke="#fff" 
                    strokeWidth={2}
                    label={{ position: 'top', value: pt.pattern, fill: 'white', fontSize: 12, fontWeight: 'bold' }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {!isLoading && futurePredictions.length > 0 && (
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <h3 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px', color: 'white' }}>
              <Clock size={20} /> AI Target Prices (Results for Next 7 Days)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px' }}>
              {futurePredictions.map((pred, idx) => {
                const diff = pred.predicted - marketInfo.price;
                const isUp = diff >= 0;
                return (
                  <div key={idx} style={{ background: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', textAlign: 'center' }}>
                    <div style={{ color: '#aaa', fontSize: '0.9rem', marginBottom: '8px', fontWeight: 'bold', textTransform: 'uppercase' }}>Day {idx + 1}</div>
                    <div style={{ color: '#888', fontSize: '0.8rem', marginBottom: '4px' }}>{pred.date}</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: 'white' }}>₹{pred.predicted.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                    <div style={{ color: isUp ? '#fff' : '#aaa', fontSize: '0.9rem', marginTop: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold' }}>
                      {isUp ? <ArrowUpRight size={16}/> : <ArrowDownRight size={16}/>}
                      ₹{Math.abs(diff).toFixed(2)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {!isLoading && (
          <div className="glass-panel" style={{ padding: '24px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <h3 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px', color: 'white', marginBottom: '16px' }}>
              <Layers size={20} /> AI Recommends: Similar Indian Stocks
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              {similarStocks.map(stock => (
                <div 
                  key={stock.ticker} 
                  onClick={() => { setTicker(stock.ticker); window.scrollTo({top: 0, behavior: 'smooth'}); }}
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '16px', borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '12px' }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                >
                  <StockLogo ticker={stock.ticker} size={36} />
                  <div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'white' }}>{stock.ticker.replace('.BO', '')}</div>
                    <div style={{ fontSize: '0.8rem', color: '#aaa' }}>{stock.name}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </>
    );
  };

  const renderMarket = () => (
    <section className="glass-panel" style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
      <h2 style={{ fontSize: '1.8rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <TrendingUp size={24} /> BSE Market Explorer
      </h2>
      
      <div style={{ marginBottom: '40px' }}>
        <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Zap size={20} color="#FFD700" /> AI Recommendations: Today's High Probability Buys
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {todaysBuys.map(buy => (
            <div key={buy.ticker} 
                 onClick={() => { setTicker(buy.ticker); setActiveTab('dashboard'); }}
                 style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%)', border: '1px solid rgba(255,255,255,0.2)', padding: '24px', borderRadius: '16px', cursor: 'pointer', position: 'relative', overflow: 'hidden' }}
            >
              <div style={{ position: 'absolute', top: '-10px', right: '-10px', width: '60px', height: '60px', background: 'rgba(255,255,255,0.05)', borderRadius: '50%' }}></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <StockLogo ticker={buy.ticker} size={40} />
                  <div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{buy.name}</div>
                    <div style={{ fontSize: '0.8rem', color: '#888' }}>₹{buy.price}</div>
                  </div>
                </div>
                <div style={{ background: '#fff', color: '#000', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', height: 'fit-content' }}>
                  {buy.target_upside}
                </div>
              </div>
              <div style={{ fontSize: '0.9rem', color: '#aaa', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldAlert size={14} /> AI Signal: <span style={{ color: 'white', fontWeight: 'bold' }}>{buy.reason}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', color: 'white' }}>Trending Indian Blue Chips</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
        {topPicks.map(pick => (
          <div key={pick.ticker} 
               onClick={() => { setTicker(pick.ticker); setActiveTab('dashboard'); }}
               style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', padding: '24px', borderRadius: '16px', cursor: 'pointer', transition: 'all 0.2s' }}
               onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
               onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
              <StockLogo ticker={pick.ticker} size={48} />
              <div style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{pick.ticker.replace('.BO', '')}</div>
            </div>
            <div style={{ color: '#aaa', fontSize: '1rem', marginBottom: '20px' }}>{pick.name}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.05)', padding: '8px 12px', borderRadius: '8px' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>View AI Prediction</span>
              <ArrowUpRight size={20} color="white" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  const renderIntelligence = () => (
    <section className="glass-panel" style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
       <h2 style={{ fontSize: '1.8rem', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Layers size={24} /> Intelligence Lab
      </h2>
      <p style={{ color: '#aaa', marginBottom: '32px' }}>Advanced proprietary algorithms for Indian market sector analysis and risk modeling.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '24px' }}>
        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', padding: '24px', borderRadius: '16px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '20px', color: 'white' }}>Sector Pulse Heatmap</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {marketSummary?.sectors.map(sector => (
              <div key={sector.name} style={{ 
                padding: '20px', 
                borderRadius: '12px', 
                background: sector.change > 0 ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.1)',
                textAlign: 'center'
              }}>
                <div style={{ color: '#aaa', fontSize: '0.8rem', marginBottom: '4px', textTransform: 'uppercase' }}>{sector.name}</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'white' }}>{sector.change > 0 ? '+' : ''}{sector.change}%</div>
                <div style={{ fontSize: '0.7rem', marginTop: '8px', color: sector.sentiment.includes('Bull') ? '#fff' : '#888' }}>{sector.sentiment}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', padding: '24px', borderRadius: '16px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '20px', color: 'white' }}>Portfolio Health Check</h3>
          <p style={{ color: '#888', fontSize: '0.9rem', marginBottom: '24px' }}>Input your holdings to receive an AI-driven diversification and risk report.</p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '12px' }}>
              <input type="text" placeholder="Ticker (e.g. INFOSYS)" style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }} />
              <button style={{ padding: '0 20px', background: 'white', color: 'black', border: 'none', borderRadius: '8px', fontWeight: 'bold' }}>Add</button>
            </div>
            
            <div style={{ padding: '20px', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '12px', textAlign: 'center', color: '#555' }}>
              No holdings added yet.
            </div>
            
            <button style={{ width: '100%', padding: '14px', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontWeight: 'bold', opacity: 0.5 }}>
              Generate AI Audit Report
            </button>
          </div>
        </div>
      </div>
    </section>
  );

  return (
    <div className="layout">
      <aside className="sidebar glass-panel">
        <div className="logo" style={{ fontSize: '1.4rem' }}>
          <Zap size={28} color="white" />
          Stock Sense AI
        </div>
        
        <nav style={{ flex: 1, marginTop: '20px' }}>
          <a onClick={() => setActiveTab('dashboard')} className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} style={{ fontSize: '1.05rem', padding: '12px 16px' }}>
            <Activity size={20} /> View AI Results
          </a>
          <a onClick={() => setActiveTab('market')} className={`nav-item ${activeTab === 'market' ? 'active' : ''}`} style={{ fontSize: '1.05rem', padding: '12px 16px' }}>
            <TrendingUp size={20} /> Browse Stocks
          </a>
          <a onClick={() => setActiveTab('intelligence')} className={`nav-item ${activeTab === 'intelligence' ? 'active' : ''}`} style={{ fontSize: '1.05rem', padding: '12px 16px' }}>
            <Layers size={20} /> Intelligence Lab
          </a>
        </nav>

        <div style={{ marginBottom: '24px', padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
          <h4 style={{ color: '#aaa', marginBottom: '16px', fontSize: '0.9rem', textAlign: 'center', letterSpacing: '1px' }}>MARKET MOOD INDEX</h4>
          <div style={{ position: 'relative', width: '120px', height: '120px', margin: '0 auto' }}>
            <svg viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
              <circle cx="50" cy="50" r="45" fill="none" stroke="white" strokeWidth="8" 
                strokeDasharray={gaugeDasharray} transform="rotate(-90 50 50)" style={{ transition: 'stroke-dasharray 1s ease-out' }} />
            </svg>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '2rem', fontWeight: 'bold' }}>{moodScore}</span>
              <span style={{ fontSize: '0.7rem', color: '#aaa', textTransform: 'uppercase', fontWeight: 'bold' }}>{sentimentInfo?.market_mood?.state || 'Neutral'}</span>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '24px' }}>
          <h4 style={{ color: '#aaa', marginBottom: '16px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '1px' }}>
            <Star size={16} /> QUICK WATCHLIST
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {topPicks.map(pick => (
              <div 
                key={pick.ticker} 
                className="nav-item" 
                style={{ cursor: 'pointer', padding: '10px 12px', background: ticker === pick.ticker ? 'rgba(255,255,255,0.1)' : 'transparent', display: 'flex', alignItems: 'center', gap: '12px', borderRadius: '8px' }}
                onClick={() => { setTicker(pick.ticker); setActiveTab('dashboard'); }}
              >
                <StockLogo ticker={pick.ticker} size={28} />
                <div>
                  <div style={{ color: 'white', fontWeight: 'bold', fontSize: '0.95rem' }}>{pick.ticker.replace('.BO', '')}</div>
                  <div style={{ fontSize: '0.8rem', color: '#aaa' }}>{pick.name}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>

      <main className="main-content" style={{ overflowY: 'auto', paddingRight: '4px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <header className="top-bar glass-panel" style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', position: 'relative', zIndex: 9999 }}>
          <div style={{ position: 'relative', width: '400px' }}>
            <Search size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#888' }} />
            <input 
              type="text" 
              className="search-bar" 
              placeholder="Search BSE Ticker (e.g. RELIANCE, TATAMOTORS)" 
              style={{ paddingLeft: '48px', fontSize: '1.1rem', height: '48px', width: '100%', borderRadius: '12px' }} 
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
              onKeyDown={handleSearchKeydown}
            />
            {showDropdown && searchInput.trim() && filteredStocks.length > 0 && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '8px', background: '#111', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px', overflow: 'hidden', zIndex: 100, boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
                {filteredStocks.map((stock, i) => (
                  <div 
                    key={i} 
                    onMouseDown={() => handleSearchSelect(stock)}
                    style={{ padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'white', display: 'flex', alignItems: 'center', gap: '12px', transition: 'background 0.2s' }}
                    onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                    onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <Search size={16} color="#888" />
                    <strong>{stock}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', color: '#aaa' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: '20px' }}>
              <User size={16} />
              <span style={{ fontSize: '0.9rem', color: 'white' }}>{currentUser}</span>
            </div>
            <button onClick={() => { setIsAuthenticated(false); localStorage.removeItem('stockSenseUser'); }} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: 'white', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>Logout</button>
            <Bell size={24} style={{ cursor: 'pointer' }} className="hover:text-white transition-colors" />
          </div>
        </header>

        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'market' && renderMarket()}
        {activeTab === 'intelligence' && renderIntelligence()}

      </main>

      <aside className="right-panel">
        <div className="insight-card glass-panel">
          <h3 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'white' }}>
            <ShieldAlert size={18} /> Final Verdict Engine
          </h3>
          
          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '12px', marginBottom: '20px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div className={`recommendation ${engineRecommendation.includes('Buy') ? 'buy' : 'sell'}`} style={{ marginBottom: '12px', fontSize: '1.4rem' }}>
              {engineRecommendation}
            </div>
            <p style={{ fontSize: '0.95rem', color: '#ddd', lineHeight: 1.5 }}>
              "{engineReason}"
            </p>
          </div>

          <div className="insight-row" style={{ marginTop: '24px' }}>
            <span className="insight-label" style={{ fontSize: '0.9rem' }}>Volatility Risk Factor</span>
            <span className="insight-value" style={{ fontWeight: 'bold' }}>{marketInfo?.risk?.level || 'Medium Risk'}</span>
          </div>
          <div className="meter-container" style={{ height: '8px' }}>
            <div className="meter-fill" style={{ width: `${marketInfo?.risk?.score || 50}%`, background: marketInfo?.risk?.level === 'High Risk' ? '#fff' : '#aaa' }}></div>
          </div>
          
          <div className="insight-row" style={{ marginTop: '20px', fontSize: '0.9rem' }}>
            <span className="insight-label">Max Drawdown (30d)</span>
            <span className="insight-value" style={{ color: '#aaa', fontWeight: 'bold' }}>{marketInfo?.risk?.max_drawdown || 0}%</span>
          </div>
          <div className="insight-row" style={{ fontSize: '0.9rem' }}>
            <span className="insight-label">Volatility (Std Dev)</span>
            <span className="insight-value" style={{ color: '#aaa', fontWeight: 'bold' }}>{marketInfo?.risk?.std_dev || 0}%</span>
          </div>
        </div>

        <div className="chat-container glass-panel">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <MessageSquare size={18} /> Market Assistant
          </h3>
          
          <div className="chat-messages" style={{ gap: '12px' }}>
            {messages.map((msg, idx) => (
              <div key={idx} className={`chat-bubble ${msg.role}`} style={{ fontSize: '0.95rem', padding: '12px 16px', lineHeight: 1.4 }}>
                {msg.content}
              </div>
            ))}
          </div>
          
          <form className="chat-input-area" onSubmit={handleSendMessage} style={{ marginTop: '16px' }}>
            <input 
              type="text" 
              className="chat-input" 
              placeholder={`Ask about ${marketInfo?.ticker || ticker}...`} 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              style={{ fontSize: '0.95rem', padding: '12px' }}
            />
            <button type="submit" className="chat-send" disabled={isLoading} style={{ width: '40px', height: '40px' }}>
              <Send size={18} />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
