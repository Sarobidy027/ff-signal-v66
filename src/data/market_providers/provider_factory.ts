import { MarketDataProvider } from './base_provider';
import { ForexProvider } from './forex_provider';
import { logger } from '../../utils/logger';

let activeProvider: MarketDataProvider | null = null;

export async function getMarketProvider(): Promise < MarketDataProvider > {
  if (activeProvider) return activeProvider;
  
  const forexProvider = new ForexProvider();
  activeProvider = forexProvider;
  logger.info('Provider de marché actif: forex');
  return forexProvider;
}

export function resetProvider(): void {
  activeProvider = null;
}