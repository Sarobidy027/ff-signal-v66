export interface MarketDataProvider {
  name: string;
  getCandles(symbol: string, interval: string, limit: number): Promise<Candle[]>;
  getQuote(symbol: string): Promise<{ symbol: string; price: number; bid: number; ask: number; timestamp: number }>;
  getQuotes(symbols: string[]): Promise<Map<string, { price: number; bid: number; ask: number; timestamp: number }>>;
  isAvailable(): Promise<boolean>;
}

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}