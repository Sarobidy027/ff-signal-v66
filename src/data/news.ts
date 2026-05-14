import axios from 'axios';
import { cacheGet, cacheSet } from '../services/cache_service';
import { logger } from '../utils/logger';

export interface EconomicEvent {
  id: string;
  time: number;
  currency: string;
  eventName: string;
  impact: 'High' | 'Medium' | 'Low' | 'Holiday';
  forecast: string;
  previous: string;
}

export interface NewsCheckResult {
  isBlocked: boolean;
  blockedUntil: number | null;
  highImpactEvents: EconomicEvent[];
  affectedCurrencies: string[];
}

export async function checkNewsBlock(instrument: string): Promise < NewsCheckResult > {
  const cacheKey = `news:${instrument}`;
  const cached = cacheGet < NewsCheckResult > (cacheKey);
  if (cached) return cached;
  
  const result: NewsCheckResult = {
    isBlocked: false,
    blockedUntil: null,
    highImpactEvents: [],
    affectedCurrencies: [],
  };
  
  try {
    const currencies = instrument.split('/');
    if (currencies.length !== 2) return result;
    
    const events = await getEconomicEvents();
    const now = Math.floor(Date.now() / 1000);
    const twoHoursInSeconds = 2 * 60 * 60;
    
    const highImpactEvents = events.filter((event) => {
      const isRelevantCurrency = currencies.includes(event.currency);
      const isHighImpact = event.impact === 'High';
      const isWithinWindow = event.time >= now - 300 && event.time <= now + twoHoursInSeconds;
      return isRelevantCurrency && isHighImpact && isWithinWindow;
    });
    
    if (highImpactEvents.length > 0) {
      result.isBlocked = true;
      result.highImpactEvents = highImpactEvents;
      result.affectedCurrencies = currencies.filter((c) =>
        highImpactEvents.some((e) => e.currency === c)
      );
      const maxTime = Math.max(...highImpactEvents.map((e) => e.time));
      result.blockedUntil = maxTime + 300;
    }
    
    cacheSet(cacheKey, result, 60);
    return result;
  } catch (err) {
    logger.error(`Erreur vérification news (${instrument}):`);
    logger.error(err instanceof Error ? err.message : String(err));
    return result;
  }
}

async function getEconomicEvents(): Promise < EconomicEvent[] > {
  const cacheKey = 'economic_events';
  const cached = cacheGet < EconomicEvent[] > (cacheKey);
  if (cached) return cached;
  
  try {
    const response = await axios.get('https://nfs.faireconomy.media/ff_calendar_thisweek.json', {
      timeout: 10000,
    });
    
    const rawEvents = response.data || [];
    const events: EconomicEvent[] = rawEvents.map((event: any, index: number) => ({
      id: `event-${index}`,
      time: Math.floor(new Date(event.date).getTime() / 1000),
      currency: event.country || '',
      eventName: event.title || '',
      impact: event.impact || 'Low',
      forecast: event.forecast || '',
      previous: event.previous || '',
    }));
    
    cacheSet(cacheKey, events, 300);
    return events;
  } catch (err) {
    logger.error('Erreur récupération news:');
    logger.error(err instanceof Error ? err.message : String(err));
    return [];
  }
}