
import { NextApiRequest, NextApiResponse } from 'next';
import { initDatabase, saveAssessmentResult, getAssessmentResult, getUserAssessments, AssessmentResult } from '../../lib/database';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Initialize database on first request
    await initDatabase();
    
    if (req.method === 'POST') {
      // Save assessment result
      const { sessionId, assessmentSlug, answers, scores, userInfo } = req.body;
      
      if (!sessionId || !assessmentSlug || !answers || !scores) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      const result: AssessmentResult = {
        session_id: sessionId,
        assessment_slug: assessmentSlug,
        answers,
        scores,
        completed_at: new Date(),
        user_info: userInfo
      };
      
      const id = await saveAssessmentResult(result);
      res.status(201).json({ id, message: 'Assessment result saved successfully' });
      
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
