import yfinance as yf
tickers = ["TATAMOTORS.BO", "TATAMOTORS.NS"]
for t in tickers:
    stock = yf.Ticker(t)
    hist = stock.history(period="1d")
    print(f"{t}: {len(hist)} rows")
    if not hist.empty:
        print(hist.tail())
