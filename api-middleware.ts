
import { NextApiRequest, NextApiResponse } from 'next';

export interface SecureApiRequest extends NextApiRequest {
  validatedBody?: any;
  clientIp?: string;
}

// Rate limiting store (in-memory for simplicity)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export function withRateLimit(maxRequests: number = 100, windowMs: number = 15 * 60 * 1000) {
  return function (handler: (req: SecureApiRequest, res: NextApiResponse) => Promise<void>) {
    return async (req: SecureApiRequest, res: NextApiResponse) => {
      const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
      const now = Date.now();
      const key = `${clientIp}:${req.url}`;

      // Clean up expired entries
      for (const [k, v] of rateLimitStore.entries()) {
        if (v.resetTime < now) {
          rateLimitStore.delete(k);
        }
      }

      const current = rateLimitStore.get(key);
      if (current) {
        if (current.count >= maxRequests) {
          return res.status(429).json({ error: 'Too many requests' });
        }
        current.count++;
      } else {
        rateLimitStore.set(key, { count: 1, resetTime: now + windowMs });
      }

      req.clientIp = clientIp as string;
      return handler(req, res);
    };
  };
}

export function withCORS(handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void>) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const origin = req.headers.origin;
    const allowedOrigins = [
      'http://localhost:3000',
      'https://localhost:3000',
      process.env.CORS_ORIGIN,
      process.env.NEXTAUTH_URL,
    ].filter(Boolean);

    if (origin && allowedOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
    }

    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
      res.status(200).end();
      return;
    }

    return handler(req, res);
  };
}

export function withErrorHandling(handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void>) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    try {
      return await handler(req, res);
    } catch (error) {
      console.error('API Error:', error);
      
      if (error instanceof Error) {
        if (error.message.includes('Validation failed')) {
          return res.status(400).json({ error: error.message });
        }
      }

      return res.status(500).json({ error: 'Internal server error' });
    }
  };
}
