import { NextApiRequest, NextApiResponse } from 'next';
import { initDatabase, saveAssessmentResult, getAssessmentResult, getUserAssessments, AssessmentResult } from '../../lib/database';
import { validateInput, AssessmentSubmissionSchema } from '@/lib/validation';
import { env } from '@/lib/env';
import { withRateLimit, withCORS, withErrorHandling, SecureApiRequest } from '@/lib/api-middleware';

async function handler(req: SecureApiRequest, res: NextApiResponse) {
  try {
    // Initialize database on first request
    await initDatabase();

    if (req.method === 'POST') {
      try {
        // Validate input data
        const validatedData = validateInput(AssessmentSubmissionSchema, req.body);

        const result: AssessmentResult = {
          session_id: validatedData.sessionId,
          assessment_slug: validatedData.slug,
          answers: validatedData.answers,
          scores: validatedData.results,
          completed_at: new Date(validatedData.timestamp),
          user_info: undefined
        };

        const id = await saveAssessmentResult(result);
        res.status(201).json({ id, message: 'Assessment result saved successfully' });
      } catch (error) {
        console.error('Assessment save error:', error);
        res.status(400).json({
          success: false,
          error: error instanceof Error ? error.message : 'Invalid input data'
        });
      }

    } else if (req.method === 'GET') {
      const { sessionId, slug } = req.query;

      if (sessionId && slug) {
        // Get specific assessment result
        const result = await getAssessmentResult(sessionId as string, slug as string);
        res.status(200).json(result);
      } else if (sessionId) {
        // Get all assessments for a session
        const results = await getUserAssessments(sessionId as string);
        res.status(200).json(results);
      } else {
        res.status(400).json({ error: 'sessionId is required' });
      }

    } else {
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).json({ error: `Method ${req.method} not allowed` });
    }
  } catch (error) {
    console.error('API error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export default withErrorHandling(withCORS(withRateLimit()(handler)));