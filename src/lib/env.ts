
interface EnvironmentConfig {
  DATABASE_URL?: string;
  NODE_ENV: string;
  NEXTAUTH_URL?: string;
  NEXTAUTH_SECRET?: string;
  CORS_ORIGIN?: string;
}

function validateEnvironment(): EnvironmentConfig {
  const config: EnvironmentConfig = {
    NODE_ENV: process.env.NODE_ENV || 'development',
    DATABASE_URL: process.env.DATABASE_URL,
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
    CORS_ORIGIN: process.env.CORS_ORIGIN,
  };

  // Validate required variables for production
  if (config.NODE_ENV === 'production') {
    const required = ['DATABASE_URL', 'NEXTAUTH_SECRET'];
    const missing = required.filter(key => !process.env[key]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
  }

  return config;
}

export const env = validateEnvironment();
