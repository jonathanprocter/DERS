
import { z } from 'zod';

// Assessment submission validation
export const AssessmentSubmissionSchema = z.object({
  sessionId: z.string().uuid('Invalid session ID format'),
  slug: z.string().min(1, 'Assessment slug is required'),
  answers: z.record(z.string(), z.number()),
  results: z.object({
    overall: z.number(),
    domains: z.record(z.string(), z.number()).optional(),
  }),
  timestamp: z.string().datetime('Invalid timestamp format'),
});

// API request validation
export const ApiRequestSchema = z.object({
  method: z.enum(['GET', 'POST', 'PUT', 'DELETE']),
  body: z.any().optional(),
});

// User input validation for forms
export const UserInputSchema = z.object({
  email: z.string().email('Invalid email format').optional(),
  name: z.string().min(1, 'Name is required').max(100, 'Name too long').optional(),
});

// Validation helper function
export function validateInput<T>(schema: z.ZodSchema<T>, data: unknown): T {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new Error(`Validation failed: ${error.errors.map(e => e.message).join(', ')}`);
    }
    throw error;
  }
}

export type AssessmentSubmission = z.infer<typeof AssessmentSubmissionSchema>;
export type ApiRequest = z.infer<typeof ApiRequestSchema>;
export type UserInput = z.infer<typeof UserInputSchema>;
