import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import apiRouter from './routes';
import { initializeDatabase } from './db/expenses';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Initialize SQLite database and tables
initializeDatabase();
console.log('[BOOT] Database initialized at', new Date().toISOString());

const app = express();

const PORT = process.env.PORT || 4000;
console.log('[BOOT] Starting backend on port', PORT);

// CORS middleware
app.use(cors());

// JSON body parser
app.use(express.json());

// Simple request logger
app.use((req: Request, _res: Response, next) => {
  console.log(`[REQ] ${req.method} ${req.originalUrl}`);
  next();
});

app.get('/', (req: Request, res: Response) => {
  console.log('[INFO] Health check on /');
  res.json({ message: 'Expense Manager backend is running' });
});

app.use('/api', apiRouter);

// Fallback error handler to ensure errors are logged
app.use(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  (err: any, _req: Request, res: Response, _next: express.NextFunction) => {
    console.error('[ERROR] Unhandled error in Express pipeline:', err);
    res.status(500).json({
      success: false,
      error: 'Internal server error. Please try again later.',
    });
  }
);

app.listen(PORT, () => {
  console.log(`[BOOT] Backend server listening on port ${PORT}`);
});


