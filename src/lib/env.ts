
// Environment variable validation and configuration
export interface EnvConfig {
  DATABASE_URL?: string;
  OPENAI_API_KEY?: string;
  OPENAI_MODEL?: string;
  NODE_ENV: string;
  NEXTAUTH_SECRET?: string;
  NEXTAUTH_URL?: string;
  CORS_ORIGIN?: string;
  RATE_LIMIT_MAX?: number;
  RATE_LIMIT_WINDOW?: number;
}

export function validateEnv(): EnvConfig {
  const config: EnvConfig = {
    DATABASE_URL: process.env.DATABASE_URL,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    OPENAI_MODEL: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    NODE_ENV: process.env.NODE_ENV || 'development',
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
    RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '100'),
    RATE_LIMIT_WINDOW: parseInt(process.env.RATE_LIMIT_WINDOW || '900000'),
  };

  // Validate required variables for production
  if (config.NODE_ENV === 'production') {
    const required = ['DATABASE_URL', 'NEXTAUTH_SECRET'];
    const missing = required.filter(key => !config[key as keyof EnvConfig]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
  }

  return config;
}

export function isOpenAIEnabled(): boolean {
  return !!process.env.OPENAI_API_KEY;
}

export function isDevelopment(): boolean {
  return process.env.NODE_ENV === 'development';
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === 'production';
}
