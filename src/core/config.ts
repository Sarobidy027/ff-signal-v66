import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default('8000').transform(Number),
  PIN: z.string().min(6).max(20).default('08042026'),
  JWT_SECRET: z.string().min(16).default('default-secret-change-in-production'),
  JWT_EXPIRY: z.string().default('24h'),
  DATA_PROVIDER: z.string().default('forex'),
  YAHOO_FINANCE_BASE_URL: z.string().default('https://query1.finance.yahoo.com'),
  ALPHA_VANTAGE_API_KEY: z.string().optional(),
  CORS_ORIGIN: z.string().default('https://ff-signal.netlify.app'),
  LOG_LEVEL: z.string().default('info'),
  DB_PATH: z.string().default('./data/signals.db'),
  CACHE_TTL_SECONDS: z.string().default('60').transform(Number),
  ANALYSIS_INTERVAL_SECONDS: z.string().default('30').transform(Number),
  MAX_SIGNALS_PER_DAY: z.string().default('100').transform(Number),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Configuration invalide:', parsed.error.format());
  process.exit(1);
}

const env = parsed.data;

export interface AppConfig {
  port: number;
  pin: string;
  jwtSecret: string;
  jwtExpiry: string;
  dataProvider: string;
  yahooFinanceBaseUrl: string;
  alphaVantageApiKey ? : string;
  corsOrigin: string;
  logLevel: string;
  dbPath: string;
  cacheTtlSeconds: number;
  analysisIntervalSeconds: number;
  maxSignalsPerDay: number;
}

let config: AppConfig | null = null;

export function getConfig(): AppConfig {
  if (!config) {
    config = {
      port: env.PORT,
      pin: env.PIN,
      jwtSecret: env.JWT_SECRET,
      jwtExpiry: env.JWT_EXPIRY,
      dataProvider: env.DATA_PROVIDER,
      yahooFinanceBaseUrl: env.YAHOO_FINANCE_BASE_URL,
      alphaVantageApiKey: env.ALPHA_VANTAGE_API_KEY,
      corsOrigin: env.CORS_ORIGIN,
      logLevel: env.LOG_LEVEL,
      dbPath: env.DB_PATH,
      cacheTtlSeconds: env.CACHE_TTL_SECONDS,
      analysisIntervalSeconds: env.ANALYSIS_INTERVAL_SECONDS,
      maxSignalsPerDay: env.MAX_SIGNALS_PER_DAY,
    };
  }
  return config;
}