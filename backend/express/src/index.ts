import express, { Request, Response, NextFunction } from 'express';
import { PostService } from './services/postService';

const app = express();
app.use(express.json());

// Middleware: API Key Auth
const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const apiKey = req.headers['x-api-key'];
  // Check for a simple API key in the header
  if (apiKey !== 'storii-secret') {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

// Health Check
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Refactored Endpoint using Service
app.get('/posts', authMiddleware, async (req: Request, res: Response) => {
  try {
    const data = await PostService.summary();
    res.json(data);
  } catch (error) {
      console.log(error);
    res.status(502).json({ error: 'Upstream Provider Unreachable' });
  }
});

// Refactored Endpoint using Service
app.get('/posts/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const id: number = parseInt(req.params.id);
    const data = await PostService.detail(id);
    res.json(data);
  } catch (error) {
    res.status(502).json({ error: 'Upstream Provider Unreachable' });
  }
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Storii API running on port ${PORT}`));
}

export default app;
