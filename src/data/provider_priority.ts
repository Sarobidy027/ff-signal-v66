export const PROVIDER_CONFIG = {
  forex: {
    name: 'Forex Provider',
    apis: ['api.exchangerate-api.com', 'open.er-api.com'],
    status: 'ACTIVE',
    isDefault: true,
  },
  news: {
    name: 'ForexFactory',
    url: 'https://nfs.faireconomy.media/ff_calendar_thisweek.json',
    status: 'ACTIVE',
  },
} as const;