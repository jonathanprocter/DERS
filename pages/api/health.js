export default function handler(req, res) {
  res.status(200).json({ 
    status: 'ok', 
    message: 'DERS API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
}
