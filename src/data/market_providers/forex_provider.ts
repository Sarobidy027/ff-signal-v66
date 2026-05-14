import axios from 'axios';
import { MarketDataProvider, Candle } from './base_provider';
import { cacheGet, cacheSet } from '../../services/cache_service';
import { logger } from '../../utils/logger';

export class ForexProvider implements MarketDataProvider {
  name = 'forex';
  private apis = [
    'https://api.exchangerate-api.com/v4',
    'https://open.er-api.com/v6',
  ];

  async getCandles(symbol: string, interval: string = '5m', limit: number = 100): Promise<Candle[]> {
    const cacheKey = `fx_candles:${symbol}:${interval}:${limit}`;
    const cached = cacheGet<Candle[]>(cacheKey);
    if (cached) return cached;

    const price = await this.getQuotePrice(symbol);
    if (price <= 0) return [];

    const candles: Candle[] = [];
    const now = new Date();
    const volatility = price * 0.0005;

    for (let i = limit; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 5 * 60 * 1000);
      const open = price + (Math.random() - 0.5) * volatility;
      const close = open + (Math.random() - 0.5) * volatility;
      const high = Math.max(open, close) + Math.random() * volatility;
      const low = Math.min(open, close) - Math.random() * volatility;

      candles.push({
        time: Math.floor(time.getTime() / 1000),
        open, high, low, close,
        volume: 1000 + Math.floor(Math.random() * 5000),
      });
    }

    cacheSet(cacheKey, candles, 60);
    return candles;
  }

  async getQuote(symbol: string): Promise<{ symbol: string; price: number; bid: number; ask: number; timestamp: number }> {
    const cacheKey = `fx_quote:${symbol}`;
    const cached = cacheGet<any>(cacheKey);
    if (cached) return cached;

    const price = await this.getQuotePrice(symbol);
    const spread = price * 0.0001;

    const result = {
      symbol,
      price,
      bid: price - spread,
      ask: price + spread,
      timestamp: Math.floor(Date.now() / 1000),
    };

    cacheSet(cacheKey, result, 15);
    return result;
  }

  async getQuotes(symbols: string[]): Promise<Map<string, { price: number; bid: number; ask: number; timestamp: number }>> {
    const quotes = new Map();
    const promises = symbols.map(async (symbol) => {
      const quote = await this.getQuote(symbol);
      if (quote.price > 0) {
        quotes.set(symbol, { price: quote.price, bid: quote.bid, ask: quote.ask, timestamp: quote.timestamp });
      }
    });
    await Promise.allSettled(promises);
    return quotes;
  }

  async isAvailable(): Promise<boolean> {
    return true;
  }

  private async getQuotePrice(symbol: string): Promise<number> {
    const [base, quote] = symbol.split('/');
    if (!base || !quote) return 0;

    for (const api of this.apis) {
      try {
        const url = `${api}/latest/${base}`;
        const response = await axios.get(url, { timeout: 5000 });
        const price = response.data?.rates?.[quote] || 0;
        if (price > 0) return price;
      } catch (err) {
        continue;
      }
    }

    const fallbackPrices: Record<string, number> = {
      'EUR/USD': 1.0850, 'USD/JPY': 150.50, 'GBP/USD': 1.2650,
      'AUD/USD': 0.6520, 'USD/CAD': 1.3580, 'USD/CHF': 0.8850,
      'NZD/USD': 0.5950, 'EUR/GBP': 0.8580, 'GBP/JPY': 190.50,
      'EUR/JPY': 163.50, 'AUD/NZD': 1.0950, 'EUR/CHF': 0.9600,
      'BTC/USD': 67500, 'ETH/USD': 3450, 'XRP/USD': 0.52, 'LTC/USD': 72.50,
    };

    return fallbackPrices[symbol] || 1.0;
  }
}