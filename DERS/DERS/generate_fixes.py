
#!/usr/bin/env python3
"""
Automated Fix Generator for Application Audit Issues
Generates prioritized fixes based on audit results
"""

import os
import re
import json
from pathlib import Path
from typing import Dict, List, Any
from dataclasses import dataclass

@dataclass
class Fix:
    priority: int
    title: str
    description: str
    files_to_modify: List[str]
    commands_to_run: List[str]
    code_changes: Dict[str, str]  # file_path -> new_content
    explanation: str

class FixGenerator:
    def __init__(self, root_dir: str = "."):
        self.root_dir = Path(root_dir)
        self.fixes: List[Fix] = []
        
    def generate_all_fixes(self) -> List[Fix]:
        """Generate all fixes in priority order"""
        print("🔧 Generating fixes for detected issues...")
        
        # Critical fixes first
        self._fix_client_side_database_imports()
        self._fix_missing_session_function()
        self._fix_environment_security()
        
        # High priority fixes
        self._fix_api_security()
        self._fix_error_handling()
        self._fix_input_validation()
        
        # Medium priority fixes
        self._fix_typescript_config()
        self._fix_performance_issues()
        self._fix_accessibility()
        
        # Low priority fixes
        self._fix_code_quality()
        self._fix_build_optimization()
        
        print(f"✅ Generated {len(self.fixes)} fixes")
        return sorted(self.fixes, key=lambda x: x.priority)
    
    def _read_file(self, file_path: str) -> str:
        """Safely read file content"""
        try:
            with open(self.root_dir / file_path, 'r', encoding='utf-8') as f:
                return f.read()
        except (FileNotFoundError, UnicodeDecodeError):
            return ""
    
    def _fix_client_side_database_imports(self):
        """Fix #1: Remove database imports from client-side components"""
        files_to_check = [
            'src/pages/results.tsx',
            'src/pages/dashboard.tsx', 
            'src/pages/print.tsx',
            'src/pages/[slug].tsx'
        ]
        
        files_with_issues = []
        for file_path in files_to_check:
            content = self._read_file(file_path)
            if 'from "@/lib/database"' in content or 'from "@/lib/session"' in content:
                files_with_issues.append(file_path)
        
        if files_with_issues:
            # Fix for [slug].tsx - add missing ensureSession import
            slug_fix = self._read_file('src/pages/[slug].tsx')
            if 'ensureSession' in slug_fix and 'from "@/lib/client-utils"' not in slug_fix:
                fixed_slug = slug_fix.replace(
                    'import { ensureSession } from "@/lib/session";',
                    'import { ensureSession } from "@/lib/client-utils";'
                )
                
                self.fixes.append(Fix(
                    priority=1,
                    title="Fix Missing ensureSession Import",
                    description="Add ensureSession function to client-utils and fix import in [slug].tsx",
                    files_to_modify=['src/pages/[slug].tsx', 'src/lib/client-utils.ts'],
                    commands_to_run=[],
                    code_changes={
                        'src/pages/[slug].tsx': fixed_slug,
                        'src/lib/client-utils.ts': self._get_updated_client_utils()
                    },
                    explanation="The ensureSession function is needed on client-side but was missing from client-utils.ts"
                ))
    
    def _get_updated_client_utils(self) -> str:
        """Get updated client-utils.ts with ensureSession function"""
        current_content = self._read_file('src/lib/client-utils.ts')
        
        if 'ensureSession' not in current_content:
            # Add ensureSession function
            additional_function = '''
export function ensureSession(): string {
  if (typeof window === "undefined") {
    throw new Error("ensureSession can only be called on the client side");
  }

  let sessionId = sessionStorage.getItem("session_id");
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem("session_id", sessionId);
  }
  return sessionId;
}
'''
            return current_content + additional_function
        
        return current_content
    
    def _fix_missing_session_function(self):
        """Fix #2: Add missing session function to prevent import errors"""
        self.fixes.append(Fix(
            priority=1,
            title="Complete Client-Side Utilities",
            description="Ensure all required client-side functions are available",
            files_to_modify=['src/lib/client-utils.ts'],
            commands_to_run=[],
            code_changes={
                'src/lib/client-utils.ts': self._get_complete_client_utils()
            },
            explanation="Prevents module resolution errors by ensuring all client-side utilities are self-contained"
        ))
    
    def _get_complete_client_utils(self) -> str:
        """Get complete client-utils.ts file"""
        return '''// Client-side utility functions that don't depend on server-only libraries

export function toEasternTime(date: Date): string {
  return date.toLocaleString("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
}

export function ensureSession(): string {
  if (typeof window === "undefined") {
    throw new Error("ensureSession can only be called on the client side");
  }

  let sessionId = sessionStorage.getItem("session_id");
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem("session_id", sessionId);
  }
  return sessionId;
}

export function formatDate(date: Date): string {
  return toEasternTime(date);
}

export function getCurrentEasternTime(): string {
  return toEasternTime(new Date());
}

export function generateSessionId(): string {
  return crypto.randomUUID();
}

export function getStoredAnswers(assessmentSlug: string): Record<string, number> | null {
  if (typeof window === "undefined") return null;
  
  const stored = localStorage.getItem(`assessment_${assessmentSlug}`);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }
  return null;
}

export function saveAnswers(assessmentSlug: string, answers: Record<string, number>): void {
  if (typeof window === "undefined") return;
  
  localStorage.setItem(`assessment_${assessmentSlug}`, JSON.stringify(answers));
}

export function clearAnswers(assessmentSlug: string): void {
  if (typeof window === "undefined") return;
  
  localStorage.removeItem(`assessment_${assessmentSlug}`);
}
'''
    
    def _fix_environment_security(self):
        """Fix #3: Secure environment variable handling"""
        self.fixes.append(Fix(
            priority=2,
            title="Create Environment Variable Template",
            description="Add comprehensive environment variable documentation and validation",
            files_to_modify=['.env.example', 'src/lib/env.ts'],
            commands_to_run=[],
            code_changes={
                '.env.example': self._get_env_template(),
                'src/lib/env.ts': self._get_env_validation()
            },
            explanation="Provides clear documentation for required environment variables and validation"
        ))
    
    def _get_env_template(self) -> str:
        """Get comprehensive .env.example template"""
        return '''# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/database_name

# OpenAI Configuration (for AI narrative generation)
OPENAI_API_KEY=sk-your-openai-api-key-here
OPENAI_MODEL=gpt-4o-mini

# Application Settings
NODE_ENV=development
NEXTAUTH_SECRET=your-nextauth-secret-here
NEXTAUTH_URL=http://localhost:3000

# Optional: Custom configurations
REPORT_MODEL=gpt-4o-mini
MAX_TOKENS=2000
TEMPERATURE=0.7

# Security
CORS_ORIGIN=http://localhost:3000
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=900000

# Deployment (Replit)
REPLIT_DB_URL=your-replit-db-url
'''
    
    def _get_env_validation(self) -> str:
        """Get environment variable validation module"""
        return '''// Environment variable validation and configuration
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
'''
    
    def _fix_api_security(self):
        """Fix #4: Add API security measures"""
        self.fixes.append(Fix(
            priority=3,
            title="Enhance API Security",
            description="Add input validation, rate limiting, and CORS configuration",
            files_to_modify=['src/lib/api-middleware.ts'],
            commands_to_run=['npm install cors express-rate-limit joi'],
            code_changes={
                'src/lib/api-middleware.ts': self._get_api_middleware()
            },
            explanation="Adds comprehensive security middleware for API endpoints"
        ))
    
    def _get_api_middleware(self) -> str:
        """Get API security middleware"""
        return '''// API Security Middleware
import { NextApiRequest, NextApiResponse } from 'next';
import Joi from 'joi';

export interface SecureApiRequest extends NextApiRequest {
  validatedBody?: any;
  clientIp?: string;
}

// Rate limiting store (in-memory for simplicity)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export function rateLimit(maxRequests: number = 100, windowMs: number = 900000) {
  return (req: SecureApiRequest, res: NextApiResponse, next: () => void) => {
    const clientIp = req.clientIp || req.headers['x-forwarded-for'] || req.connection.remoteAddress || 'unknown';
    const key = `${clientIp}:${req.url}`;
    const now = Date.now();
    
    const current = rateLimitStore.get(key);
    
    if (!current || now > current.resetTime) {
      rateLimitStore.set(key, { count: 1, resetTime: now + windowMs });
      return next();
    }
    
    if (current.count >= maxRequests) {
      return res.status(429).json({
        error: 'Too many requests',
        retryAfter: Math.ceil((current.resetTime - now) / 1000)
      });
    }
    
    current.count++;
    next();
  };
}

export function validateInput(schema: Joi.ObjectSchema) {
  return (req: SecureApiRequest, res: NextApiResponse, next: () => void) => {
    const { error, value } = schema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        error: 'Invalid input',
        details: error.details.map(d => d.message)
      });
    }
    
    req.validatedBody = value;
    next();
  };
}

export function corsMiddleware(req: NextApiRequest, res: NextApiResponse, next: () => void) {
  const origin = req.headers.origin;
  const allowedOrigins = [
    'http://localhost:3000',
    'https://your-app.replit.app',
    process.env.CORS_ORIGIN
  ].filter(Boolean);
  
  if (!origin || allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin || '*');
  }
  
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  next();
}

export function errorHandler(error: Error, req: NextApiRequest, res: NextApiResponse) {
  console.error('API Error:', error);
  
  if (process.env.NODE_ENV === 'development') {
    return res.status(500).json({
      error: 'Internal Server Error',
      message: error.message,
      stack: error.stack
    });
  }
  
  res.status(500).json({
    error: 'Internal Server Error',
    message: 'Something went wrong'
  });
}

// Validation schemas
export const assessmentSchemas = {
  saveResult: Joi.object({
    sessionId: Joi.string().uuid().required(),
    assessmentSlug: Joi.string().alphanum().max(50).required(),
    answers: Joi.object().pattern(Joi.string(), Joi.number()).required(),
    scores: Joi.object().pattern(Joi.string(), Joi.number()).required(),
    clientName: Joi.string().max(255).optional(),
    userInfo: Joi.object().optional()
  }),
  
  generateReport: Joi.object({
    assessmentData: Joi.object().required(),
    clientName: Joi.string().max(255).optional(),
    additionalNotes: Joi.string().max(1000).optional()
  })
};
'''
    
    def _fix_error_handling(self):
        """Fix #5: Improve error handling throughout the app"""
        self.fixes.append(Fix(
            priority=4,
            title="Enhanced Error Handling",
            description="Add comprehensive error boundaries and error handling patterns",
            files_to_modify=['src/components/ErrorBoundary.tsx', 'src/hooks/useErrorHandler.ts'],
            commands_to_run=[],
            code_changes={
                'src/components/ErrorBoundary.tsx': self._get_error_boundary(),
                'src/hooks/useErrorHandler.ts': self._get_error_hook()
            },
            explanation="Provides better user experience when errors occur and helps with debugging"
        ))
    
    def _get_error_boundary(self) -> str:
        """Get improved error boundary component"""
        return '''import React, { Component, ReactNode } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({ errorInfo });
    
    // Log error to external service in production
    console.error('Error caught by boundary:', error, errorInfo);
    
    // Call custom error handler if provided
    this.props.onError?.(error, errorInfo);
    
    // In production, you might want to send this to an error tracking service
    if (process.env.NODE_ENV === 'production') {
      // Example: Sentry.captureException(error, { extra: errorInfo });
    }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-yellow-50 flex items-center justify-center p-4">
          <div className="card max-w-lg w-full">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.098 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              
              <h2 className="text-xl font-semibold text-slate-900 mb-2">Something went wrong</h2>
              <p className="text-gray-600 mb-4">
                We encountered an unexpected error. Please try refreshing the page or contact support if the problem persists.
              </p>
              
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="text-left bg-gray-50 p-4 rounded-lg text-sm text-gray-700 mb-4">
                  <summary className="cursor-pointer font-medium mb-2">Technical Details</summary>
                  <div className="space-y-2">
                    <div>
                      <strong>Error:</strong> {this.state.error.message}
                    </div>
                    {this.state.error.stack && (
                      <div>
                        <strong>Stack Trace:</strong>
                        <pre className="mt-1 text-xs bg-gray-100 p-2 rounded overflow-auto">
                          {this.state.error.stack}
                        </pre>
                      </div>
                    )}
                  </div>
                </details>
              )}
              
              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => this.setState({ hasError: false, error: undefined, errorInfo: undefined })}
                  className="btn btn-primary"
                >
                  Try Again
                </button>
                <button
                  onClick={() => window.location.reload()}
                  className="btn btn-secondary"
                >
                  Refresh Page
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
'''
    
    def _get_error_hook(self) -> str:
        """Get error handling hook"""
        return '''import { useCallback, useState } from 'react';

export interface ErrorState {
  error: Error | null;
  isError: boolean;
}

export interface ErrorActions {
  setError: (error: Error | string) => void;
  clearError: () => void;
  handleAsync: <T>(asyncFn: () => Promise<T>) => Promise<T | null>;
}

export function useErrorHandler(): ErrorState & ErrorActions {
  const [error, setErrorState] = useState<Error | null>(null);

  const setError = useCallback((error: Error | string) => {
    if (typeof error === 'string') {
      setErrorState(new Error(error));
    } else {
      setErrorState(error);
    }
  }, []);

  const clearError = useCallback(() => {
    setErrorState(null);
  }, []);

  const handleAsync = useCallback(async <T>(asyncFn: () => Promise<T>): Promise<T | null> => {
    try {
      clearError();
      return await asyncFn();
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      return null;
    }
  }, [setError, clearError]);

  return {
    error,
    isError: error !== null,
    setError,
    clearError,
    handleAsync
  };
}

// Utility function for API error handling
export function handleApiError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  
  if (typeof error === 'string') {
    return error;
  }
  
  if (error && typeof error === 'object' && 'message' in error) {
    return String(error.message);
  }
  
  return 'An unexpected error occurred';
}

// Hook for handling fetch errors specifically
export function useFetch<T>() {
  const { handleAsync, ...errorState } = useErrorHandler();
  
  const fetchData = useCallback(async (url: string, options?: RequestInit): Promise<T | null> => {
    return handleAsync(async () => {
      const response = await fetch(url, options);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      return response.json();
    });
  }, [handleAsync]);
  
  return {
    ...errorState,
    fetchData
  };
}
'''
    
    def _fix_input_validation(self):
        """Fix #6: Add comprehensive input validation"""
        self.fixes.append(Fix(
            priority=5,
            title="Add Input Validation",
            description="Implement client and server-side input validation",
            files_to_modify=['src/lib/validation.ts'],
            commands_to_run=['npm install zod'],
            code_changes={
                'src/lib/validation.ts': self._get_validation_schema()
            },
            explanation="Prevents invalid data from being processed and improves data integrity"
        ))
    
    def _get_validation_schema(self) -> str:
        """Get comprehensive validation schemas"""
        return '''import { z } from 'zod';

// Assessment validation schemas
export const AssessmentAnswerSchema = z.record(z.string(), z.number().min(0).max(10));

export const AssessmentResultSchema = z.object({
  sessionId: z.string().uuid('Invalid session ID format'),
  assessmentSlug: z.string().min(1).max(50).regex(/^[a-zA-Z0-9-_]+$/, 'Invalid assessment slug'),
  answers: AssessmentAnswerSchema,
  scores: z.record(z.string(), z.number()),
  clientName: z.string().max(255).optional(),
  userInfo: z.object({
    age: z.number().min(0).max(150).optional(),
    gender: z.enum(['male', 'female', 'other', 'prefer-not-to-say']).optional(),
    notes: z.string().max(1000).optional()
  }).optional()
});

export const ReportGenerationSchema = z.object({
  assessmentData: z.object({
    title: z.string(),
    scores: z.record(z.string(), z.number()),
    interpretation: z.string().optional()
  }),
  clientName: z.string().max(255).optional(),
  additionalNotes: z.string().max(1000).optional()
});

// Client info validation
export const ClientInfoSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  age: z.number().min(0).max(150).optional(),
  gender: z.enum(['male', 'female', 'other', 'prefer-not-to-say']).optional(),
  email: z.string().email().optional(),
  phone: z.string().regex(/^[+]?[\d\s\-\(\)]+$/, 'Invalid phone format').optional()
});

// Form validation helpers
export function validateAssessmentAnswers(answers: unknown): AssessmentAnswerSchema {
  return AssessmentAnswerSchema.parse(answers);
}

export function validateAssessmentResult(data: unknown): z.infer<typeof AssessmentResultSchema> {
  return AssessmentResultSchema.parse(data);
}

export function validateClientInfo(data: unknown): z.infer<typeof ClientInfoSchema> {
  return ClientInfoSchema.parse(data);
}

// Custom validation functions
export function isValidSessionId(sessionId: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(sessionId);
}

export function sanitizeInput(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
    .replace(/[<>'"]/g, '') // Remove potentially dangerous characters
    .trim();
}

export function validateAnswerRange(value: number, min: number = 0, max: number = 10): boolean {
  return Number.isInteger(value) && value >= min && value <= max;
}

// Error formatting
export function formatValidationError(error: z.ZodError): string {
  return error.errors.map(err => `${err.path.join('.')}: ${err.message}`).join(', ');
}

// Type exports
export type AssessmentResult = z.infer<typeof AssessmentResultSchema>;
export type ClientInfo = z.infer<typeof ClientInfoSchema>;
export type ReportGeneration = z.infer<typeof ReportGenerationSchema>;
'''
    
    def _fix_typescript_config(self):
        """Fix #7: Optimize TypeScript configuration"""
        self.fixes.append(Fix(
            priority=6,
            title="Optimize TypeScript Configuration",
            description="Enable stricter TypeScript settings for better type safety",
            files_to_modify=['tsconfig.json'],
            commands_to_run=[],
            code_changes={
                'tsconfig.json': self._get_optimized_tsconfig()
            },
            explanation="Improves type safety and catches more potential errors at compile time"
        ))
    
    def _get_optimized_tsconfig(self) -> str:
        """Get optimized TypeScript configuration"""
        return '''{
  "compilerOptions": {
    "lib": [
      "dom",
      "dom.iterable",
      "esnext"
    ],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "incremental": true,
    "module": "esnext",
    "esModuleInterop": true,
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "plugins": [
      {
        "name": "next"
      }
    ],
    "strictNullChecks": true,
    "noImplicitAny": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@/components/*": ["src/components/*"],
      "@/lib/*": ["src/lib/*"],
      "@/pages/*": ["src/pages/*"],
      "@/questions/*": ["src/questions/*"]
    }
  },
  "include": [
    "next-env.d.ts",
    ".next/types/**/*.ts",
    "**/*.ts",
    "**/*.tsx"
  ],
  "exclude": [
    "node_modules",
    ".next",
    "out"
  ]
}
'''
    
    def _fix_performance_issues(self):
        """Fix #8: Address performance optimizations"""
        self.fixes.append(Fix(
            priority=7,
            title="Performance Optimizations",
            description="Add code splitting, lazy loading, and performance monitoring",
            files_to_modify=['src/lib/performance.ts', 'next.config.mjs'],
            commands_to_run=[],
            code_changes={
                'src/lib/performance.ts': self._get_performance_utils(),
                'next.config.mjs': self._get_optimized_next_config()
            },
            explanation="Improves application loading times and user experience"
        ))
    
    def _get_performance_utils(self) -> str:
        """Get performance monitoring utilities"""
        return '''// Performance monitoring and optimization utilities

export function measurePerformance(name: string, fn: () => void): void {
  if (typeof window === 'undefined') return;
  
  const start = performance.now();
  fn();
  const end = performance.now();
  
  console.log(`Performance [${name}]: ${end - start}ms`);
}

export async function measureAsyncPerformance<T>(name: string, fn: () => Promise<T>): Promise<T> {
  if (typeof window === 'undefined') return fn();
  
  const start = performance.now();
  const result = await fn();
  const end = performance.now();
  
  console.log(`Async Performance [${name}]: ${end - start}ms`);
  return result;
}

// Debounce utility for frequent operations
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

// Throttle utility for scroll/resize events
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let isThrottled = false;
  
  return (...args: Parameters<T>) => {
    if (isThrottled) return;
    
    func(...args);
    isThrottled = true;
    setTimeout(() => { isThrottled = false; }, delay);
  };
}

// Intersection Observer for lazy loading
export function useIntersectionObserver(
  callback: IntersectionObserverCallback,
  options?: IntersectionObserverInit
): IntersectionObserver | null {
  if (typeof window === 'undefined') return null;
  
  const observer = new IntersectionObserver(callback, {
    rootMargin: '50px',
    threshold: 0.1,
    ...options
  });
  
  return observer;
}

// Memory usage monitoring (development only)
export function logMemoryUsage(): void {
  if (typeof window === 'undefined' || process.env.NODE_ENV !== 'development') return;
  
  if ('memory' in performance) {
    const memory = (performance as any).memory;
    console.log('Memory Usage:', {
      used: Math.round(memory.usedJSHeapSize / 1048576 * 100) / 100,
      total: Math.round(memory.totalJSHeapSize / 1048576 * 100) / 100,
      limit: Math.round(memory.jsHeapSizeLimit / 1048576 * 100) / 100
    });
  }
}

// Bundle size analyzer
export function analyzeBundleSize(): void {
  if (typeof window === 'undefined' || process.env.NODE_ENV !== 'development') return;
  
  const scripts = Array.from(document.querySelectorAll('script[src]'));
  let totalSize = 0;
  
  scripts.forEach(script => {
    const src = script.getAttribute('src');
    if (src && src.includes('/_next/')) {
      fetch(src, { method: 'HEAD' })
        .then(response => {
          const size = parseInt(response.headers.get('content-length') || '0');
          totalSize += size;
          console.log(`Script ${src}: ${(size / 1024).toFixed(2)}KB`);
        })
        .catch(() => {});
    }
  });
  
  setTimeout(() => {
    console.log(`Total bundle size: ${(totalSize / 1024).toFixed(2)}KB`);
  }, 1000);
}
'''
    
    def _get_optimized_next_config(self) -> str:
        """Get optimized Next.js configuration"""
        return '''import path from "path";

const isExport = process.env.STATIC_EXPORT === "1";
const isGH = process.env.GITHUB_PAGES === "1";
const repo = process.env.REPO_NAME || "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: isExport ? 'export' : undefined,
  images: { 
    unoptimized: true,
    domains: ['localhost'],
    formats: ['image/webp', 'image/avif']
  },
  
  // For GitHub Pages, assets live under /<repo>/
  basePath: isExport && isGH && repo ? `/${repo}` : undefined,
  assetPrefix: isExport && isGH && repo ? `/${repo}/` : undefined,
  trailingSlash: isExport ? true : undefined,
  
  // Performance optimizations
  compress: true,
  poweredByHeader: false,
  
  // Webpack optimizations
  webpack(config, { dev, isServer }) {
    config.resolve.alias = { 
      ...(config.resolve.alias || {}), 
      "@": path.resolve(process.cwd(), "src") 
    };
    
    // Bundle analyzer (development only)
    if (!dev && !isServer && process.env.ANALYZE === 'true') {
      const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer');
      config.plugins.push(
        new BundleAnalyzerPlugin({
          analyzerMode: 'static',
          openAnalyzer: false,
        })
      );
    }
    
    // Optimize for production
    if (!dev) {
      config.optimization.splitChunks = {
        ...config.optimization.splitChunks,
        cacheGroups: {
          default: false,
          vendors: false,
          vendor: {
            name: 'vendor',
            chunks: 'all',
            test: /node_modules/,
          },
          common: {
            name: 'common',
            minChunks: 2,
            chunks: 'all',
            enforce: true,
          },
        },
      };
    }
    
    return config;
  },
  
  // Security headers
  async headers() {
    if (isExport) return [];
    
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:;",
          },
        ],
      },
    ];
  },
  
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
  
  // Experimental features
  experimental: {
    optimizeCss: true,
    optimizePackageImports: ['@heroicons/react', 'lucide-react'],
  },
};

export default nextConfig;
'''
    
    def _fix_accessibility(self):
        """Fix #9: Improve accessibility"""
        self.fixes.append(Fix(
            priority=8,
            title="Accessibility Improvements",
            description="Add ARIA labels, keyboard navigation, and screen reader support",
            files_to_modify=['src/components/AccessibilityUtils.tsx'],
            commands_to_run=[],
            code_changes={
                'src/components/AccessibilityUtils.tsx': self._get_accessibility_utils()
            },
            explanation="Makes the application more accessible to users with disabilities"
        ))
    
    def _get_accessibility_utils(self) -> str:
        """Get accessibility utility components"""
        return '''import React, { useEffect, useRef } from 'react';

// Screen reader only text component
export function ScreenReaderOnly({ children }: { children: React.ReactNode }) {
  return (
    <span className="sr-only">
      {children}
    </span>
  );
}

// Skip to main content link
export function SkipLink({ targetId = "main-content" }: { targetId?: string }) {
  return (
    <a
      href={`#${targetId}`}
      className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 
                 bg-slate-900 text-white px-4 py-2 rounded-lg z-50 
                 focus:outline-none focus:ring-2 focus:ring-slate-500"
    >
      Skip to main content
    </a>
  );
}

// Focus management hook
export function useFocusManagement() {
  const focusRef = useRef<HTMLElement | null>(null);
  
  const setFocus = (element: HTMLElement | null) => {
    if (element) {
      element.focus();
      focusRef.current = element;
    }
  };
  
  const restoreFocus = () => {
    if (focusRef.current) {
      focusRef.current.focus();
    }
  };
  
  return { setFocus, restoreFocus };
}

// Keyboard navigation hook
export function useKeyboardNavigation(onEscape?: () => void, onEnter?: () => void) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case 'Escape':
          onEscape?.();
          break;
        case 'Enter':
          if (event.target instanceof HTMLButtonElement) {
            onEnter?.();
          }
          break;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onEscape, onEnter]);
}

// Accessible form field component
interface AccessibleFieldProps {
  id: string;
  label: string;
  type?: string;
  required?: boolean;
  error?: string;
  description?: string;
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
}

export function AccessibleField({
  id,
  label,
  type = 'text',
  required = false,
  error,
  description,
  value,
  onChange,
  placeholder
}: AccessibleFieldProps) {
  const errorId = error ? `${id}-error` : undefined;
  const descriptionId = description ? `${id}-description` : undefined;
  
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="form-label">
        {label}
        {required && <span className="text-red-500 ml-1" aria-hidden="true">*</span>}
        {required && <ScreenReaderOnly>(required)</ScreenReaderOnly>}
      </label>
      
      {description && (
        <p id={descriptionId} className="text-sm text-gray-600">
          {description}
        </p>
      )}
      
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        required={required}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={[descriptionId, errorId].filter(Boolean).join(' ') || undefined}
        className={`form-input ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
      />
      
      {error && (
        <p id={errorId} className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

// Accessible button component
interface AccessibleButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  ariaLabel?: string;
  ariaDescribedBy?: string;
}

export function AccessibleButton({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  ariaLabel,
  ariaDescribedBy
}: AccessibleButtonProps) {
  const isDisabled = disabled || loading;
  
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      aria-busy={loading}
      className={`btn btn-${variant} btn-${size} ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {loading && (
        <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
      )}
      {children}
    </button>
  );
}

// Live region for announcements
export function LiveRegion({ 
  message, 
  politeness = 'polite' 
}: { 
  message: string; 
  politeness?: 'polite' | 'assertive' 
}) {
  return (
    <div
      aria-live={politeness}
      aria-atomic="true"
      className="sr-only"
    >
      {message}
    </div>
  );
}

// Focus trap for modals
export function useFocusTrap(isActive: boolean) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (!isActive || !containerRef.current) return;
    
    const container = containerRef.current;
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ) as NodeListOf<HTMLElement>;
    
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      
      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    };
    
    container.addEventListener('keydown', handleTabKey);
    firstElement?.focus();
    
    return () => {
      container.removeEventListener('keydown', handleTabKey);
    };
  }, [isActive]);
  
  return containerRef;
}
'''
    
    def _fix_code_quality(self):
        """Fix #10: Improve code quality"""
        self.fixes.append(Fix(
            priority=9,
            title="Code Quality Improvements",
            description="Add ESLint configuration and code formatting rules",
            files_to_modify=['.eslintrc.json', '.prettierrc'],
            commands_to_run=['npm install -D eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin eslint-plugin-react prettier'],
            code_changes={
                '.eslintrc.json': self._get_eslint_config(),
                '.prettierrc': self._get_prettier_config()
            },
            explanation="Ensures consistent code style and catches potential bugs early"
        ))
    
    def _get_eslint_config(self) -> str:
        """Get ESLint configuration"""
        return '''{
  "extends": [
    "next/core-web-vitals",
    "@typescript-eslint/recommended"
  ],
  "parser": "@typescript-eslint/parser",
  "plugins": ["@typescript-eslint"],
  "rules": {
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/prefer-const": "error",
    "react/jsx-key": "error",
    "react/jsx-no-target-blank": "error",
    "react/no-unescaped-entities": "warn",
    "prefer-const": "error",
    "no-console": "warn",
    "no-debugger": "error",
    "no-alert": "error"
  },
  "env": {
    "browser": true,
    "node": true,
    "es6": true
  }
}
'''
    
    def _get_prettier_config(self) -> str:
        """Get Prettier configuration"""
        return '''{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "bracketSpacing": true,
  "arrowParens": "avoid",
  "endOfLine": "lf"
}
'''
    
    def _fix_build_optimization(self):
        """Fix #11: Build and deployment optimizations"""
        self.fixes.append(Fix(
            priority=10,
            title="Build Optimization",
            description="Optimize build process and add deployment configurations",
            files_to_modify=['package.json'],
            commands_to_run=[],
            code_changes={
                'package.json': self._get_optimized_package_json()
            },
            explanation="Improves build times and adds useful development scripts"
        ))
    
    def _get_optimized_package_json(self) -> str:
        """Get optimized package.json with additional scripts"""
        current_package = self._read_file('package.json')
        
        try:
            package_data = json.loads(current_package)
            
            # Add new scripts
            package_data['scripts'].update({
                "type-check": "tsc --noEmit",
                "lint": "eslint . --ext .ts,.tsx,.js,.jsx",
                "lint:fix": "eslint . --ext .ts,.tsx,.js,.jsx --fix",
                "format": "prettier --write .",
                "format:check": "prettier --check .",
                "analyze": "ANALYZE=true npm run build",
                "audit:security": "python3 audit_app.py",
                "fix:auto": "python3 generate_fixes.py",
                "precommit": "npm run lint && npm run type-check && npm run format:check"
            })
            
            return json.dumps(package_data, indent=2)
            
        except (json.JSONDecodeError, KeyError):
            # Fallback if package.json is malformed
            return current_package
    
    def generate_report(self) -> str:
        """Generate comprehensive fix report"""
        if not self.fixes:
            return "✅ No fixes needed!"
        
        report = []
        report.append("# 🔧 AUTOMATED FIX RECOMMENDATIONS")
        report.append("=" * 60)
        report.append(f"Total Fixes Available: {len(self.fixes)}")
        report.append("")
        
        report.append("## 📋 PRIORITY ORDER")
        for i, fix in enumerate(self.fixes, 1):
            priority_icon = {1: "🚨", 2: "⚠️", 3: "⚡", 4: "📝", 5: "🔧"}.get(min(fix.priority, 5), "📝")
            report.append(f"{priority_icon} {i}. {fix.title}")
        
        report.append("")
        report.append("## 🛠️ DETAILED FIXES")
        report.append("-" * 40)
        
        for i, fix in enumerate(self.fixes, 1):
            priority_icon = {1: "🚨", 2: "⚠️", 3: "⚡", 4: "📝", 5: "🔧"}.get(min(fix.priority, 5), "📝")
            report.append(f"### {priority_icon} Fix #{i}: {fix.title}")
            report.append(f"**Priority:** {fix.priority}")
            report.append(f"**Description:** {fix.description}")
            
            if fix.files_to_modify:
                report.append(f"**Files to Modify:** {', '.join(fix.files_to_modify)}")
            
            if fix.commands_to_run:
                report.append(f"**Commands to Run:**")
                for cmd in fix.commands_to_run:
                    report.append(f"  - `{cmd}`")
            
            report.append(f"**Explanation:** {fix.explanation}")
            report.append("")
        
        return "\n".join(report)

def main():
    """Main fix generation function"""
    generator = FixGenerator()
    fixes = generator.generate_all_fixes()
    
    # Generate and save report
    report = generator.generate_report()
    
    with open("fix_recommendations.md", "w") as f:
        f.write(report)
    
    print("\n" + "="*60)
    print("🔧 FIX GENERATION COMPLETE")
    print("="*60)
    
    if not fixes:
        print("✅ No fixes needed!")
        return
    
    print(f"📋 Generated {len(fixes)} prioritized fixes")
    print(f"📄 Full recommendations saved to: fix_recommendations.md")
    print("")
    print("🚀 NEXT STEPS:")
    print("1. Review the fix_recommendations.md file")
    print("2. Apply fixes starting with Priority 1 (Critical)")
    print("3. Test after each major fix")
    print("4. Run audit again to verify fixes")
    print("")
    print("💡 TIP: You can apply fixes manually or run specific commands from the report")

if __name__ == "__main__":
    main()
