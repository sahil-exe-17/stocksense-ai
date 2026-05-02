import yfinance as yf
tickers = ["RELIANCE.BO", "RELIANCE.NS"]
for t in tickers:
    stock = yf.Ticker(t)
    hist = stock.history(period="1d")
    print(f"{t}: {len(hist)} rows")
