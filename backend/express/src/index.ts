import "reflect-metadata";
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { PostService } from './services/postService';
import { AppDataSource } from "./data-source";
import { InventoryItem } from "./entities/InventoryItem";
import { generateRestockPlan } from './services/ai.service';

const app = express();
app.use(cors());
app.use(express.json());

// Initialize TypeORM
AppDataSource.initialize()
  .then(() => console.log("Data Source initialized"))
  .catch((err) => console.error("Error during Data Source initialization", err));

  // Add this route to quickly populate your DB
app.post('/inventory/seed', async (req, res) => {
  const inventoryRepo = AppDataSource.getRepository(InventoryItem);
  
const seedData = [
  { name: "Screws", quantity: 2, threshold: 10 },
  { name: "Hammer", quantity: 15, threshold: 5 },
  { name: "Drill Bit", quantity: 3, threshold: 5 }
];

await inventoryRepo.save(seedData);
  res.json({ message: "Database seeded!" });
});

// Middleware: API Key Auth
const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const apiKey = req.headers['x-api-key'];
  // Check for a simple API key in the header
  if (apiKey !== 'secret') {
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
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => console.log(`API running on port ${PORT}`));
}

const inventoryRepo = AppDataSource.getRepository(InventoryItem);

// 1. View Inventory
app.get('/inventory', async (req, res) => {
  console.log('Getting inventory');
  const items = await inventoryRepo.find();
  res.json(items);
});

// 2. Update Stock (Management)
app.patch('/inventory/:id/stock', async (req, res) => {
  const { id } = req.params;
  const { adjustment } = req.body;

  // Senior Tip: Use atomic increment to prevent race conditions
  await inventoryRepo.increment({ id }, "quantity", adjustment);
  
  const updatedItem = await inventoryRepo.findOneBy({ id });
  res.json(updatedItem);
});

// 3. AI Insight
app.post('/inventory/ai-insight', async (req, res) => {
  const items = await inventoryRepo.find();
  const plan = await generateRestockPlan(items); // Service remains the same logic
  res.json({ plan });
});

export default app;
