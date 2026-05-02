import yfinance as yf
t = "TATAMOTORS.NS"
stock = yf.Ticker(t)
hist = stock.history(period="1mo")
print(f"Ticker: {t}")
print(f"History length: {len(hist)}")
if not hist.empty:
    print(hist.tail())
else:
    print("Empty history")
    # Try searching for alternatives
    print("Searching for 'TATA MOTORS'...")
    import requests
    url = f"https://query2.finance.yahoo.com/v1/finance/search?q=TATA%20MOTORS"
    headers = {"User-Agent": "Mozilla/5.0"}
    r = requests.get(url, headers=headers)
    print(r.json())
