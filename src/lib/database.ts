
import { Pool } from 'pg';

// Create a connection pool
let pool: Pool | null = null;

function getPool(): Pool {
  if (!pool) {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error('DATABASE_URL environment variable is not set');
    }
    
    // Use connection pooling for better performance
    const poolUrl = databaseUrl.replace('.us-east-2', '-pooler.us-east-2');
    
    pool = new Pool({
      connectionString: poolUrl,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });
  }
  return pool;
}

export interface AssessmentResult {
  id?: number;
  session_id: string;
  assessment_slug: string;
  answers: Record<string, number>;
  scores: Record<string, number>;
  completed_at: Date;
  user_info?: Record<string, any>;
  client_name?: string;
  assessment_date: Date;
  findings?: {
    summary: string;
    scores_interpretation: Record<string, string>;
    recommendations?: string[];
    risk_level?: 'low' | 'moderate' | 'high';
    clinical_notes?: string;
  };
}

// Utility function to convert any date to Eastern Time
export function toEasternTime(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'short'
  }).format(date);
}

// Get current time in Eastern timezone
export function getEasternTime(): Date {
  return new Date();
}

export async function initDatabase(): Promise<void> {
  const pool = getPool();
  const client = await pool.connect();
  
  try {
    // Create assessments table if it doesn't exist
    await client.query(`
      CREATE TABLE IF NOT EXISTS assessment_results (
        id SERIAL PRIMARY KEY,
        session_id VARCHAR(255) NOT NULL,
        assessment_slug VARCHAR(100) NOT NULL,
        answers JSONB NOT NULL,
        scores JSONB NOT NULL,
        completed_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() AT TIME ZONE 'America/New_York'),
        user_info JSONB,
        client_name VARCHAR(255),
        assessment_date TIMESTAMP WITH TIME ZONE DEFAULT (NOW() AT TIME ZONE 'America/New_York'),
        findings JSONB,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() AT TIME ZONE 'America/New_York'),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() AT TIME ZONE 'America/New_York')
      )
    `);
    
    // Create indexes for faster queries
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_assessment_session 
      ON assessment_results(session_id, assessment_slug)
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_client_name 
      ON assessment_results(client_name)
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_assessment_date 
      ON assessment_results(assessment_date DESC)
    `);
    
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  } finally {
    client.release();
  }
}

export async function saveAssessmentResult(result: AssessmentResult): Promise<number> {
  const pool = getPool();
  const client = await pool.connect();
  
  try {
    const query = `
      INSERT INTO assessment_results (session_id, assessment_slug, answers, scores, user_info, client_name, assessment_date, findings)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id
    `;
    
    const easternTime = new Date().toLocaleString("en-US", {timeZone: "America/New_York"});
    const values = [
      result.session_id,
      result.assessment_slug,
      JSON.stringify(result.answers),
      JSON.stringify(result.scores),
      result.user_info ? JSON.stringify(result.user_info) : null,
      result.client_name || null,
      result.assessment_date || new Date(easternTime),
      result.findings ? JSON.stringify(result.findings) : null
    ];
    
    const queryResult = await client.query(query, values);
    return queryResult.rows[0].id;
  } catch (error) {
    console.error('Error saving assessment result:', error);
    throw error;
  } finally {
    client.release();
  }
}

export async function getAssessmentResult(sessionId: string, slug: string): Promise<AssessmentResult | null> {
  const pool = getPool();
  const client = await pool.connect();
  
  try {
    const query = `
      SELECT * FROM assessment_results 
      WHERE session_id = $1 AND assessment_slug = $2 
      ORDER BY completed_at DESC 
      LIMIT 1
    `;
    
    const result = await client.query(query, [sessionId, slug]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    return {
      id: row.id,
      session_id: row.session_id,
      assessment_slug: row.assessment_slug,
      answers: row.answers,
      scores: row.scores,
      completed_at: row.completed_at,
      user_info: row.user_info,
      client_name: row.client_name,
      assessment_date: row.assessment_date,
      findings: row.findings
    };
  } catch (error) {
    console.error('Error getting assessment result:', error);
    throw error;
  } finally {
    client.release();
  }
}

export async function getUserAssessments(sessionId: string): Promise<AssessmentResult[]> {
  const pool = getPool();
  const client = await pool.connect();
  
  try {
    const query = `
      SELECT * FROM assessment_results 
      WHERE session_id = $1 
      ORDER BY completed_at DESC
    `;
    
    const result = await client.query(query, [sessionId]);
    
    return result.rows.map(row => ({
      id: row.id,
      session_id: row.session_id,
      assessment_slug: row.assessment_slug,
      answers: row.answers,
      scores: row.scores,
      completed_at: row.completed_at,
      user_info: row.user_info,
      client_name: row.client_name,
      assessment_date: row.assessment_date,
      findings: row.findings
    }));
  } catch (error) {
    console.error('Error getting user assessments:', error);
    throw error;
  } finally {
    client.release();
  }
}

export async function getAssessmentsByClientName(clientName: string): Promise<AssessmentResult[]> {
  const pool = getPool();
  const client = await pool.connect();
  
  try {
    const query = `
      SELECT * FROM assessment_results 
      WHERE client_name ILIKE $1 
      ORDER BY assessment_date DESC
    `;
    
    const result = await client.query(query, [`%${clientName}%`]);
    
    return result.rows.map(row => ({
      id: row.id,
      session_id: row.session_id,
      assessment_slug: row.assessment_slug,
      answers: row.answers,
      scores: row.scores,
      completed_at: row.completed_at,
      user_info: row.user_info,
      client_name: row.client_name,
      assessment_date: row.assessment_date,
      findings: row.findings
    }));
  } catch (error) {
    console.error('Error getting assessments by client name:', error);
    throw error;
  } finally {
    client.release();
  }
}

export async function closeDatabase(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
