import dotenv from 'dotenv';
dotenv.config();

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { connectDatabase } from './config/database';
import { seedInitialData } from './services/seedService';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware';

import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import serviceRoutes from './routes/serviceRoutes';
import salesRoutes from './routes/salesRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import reportRoutes from './routes/reportRoutes';

const app = express();
const PORT = process.env.PORT || 5000;

app.set('trust proxy', 1);

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      }
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

let seededPromise: Promise<void> | null = null;
const ensureDbReady = async (
  _req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await connectDatabase();
    if (!seededPromise) {
      seededPromise = seedInitialData().catch((err) => {
        seededPromise = null;
        throw err;
      });
    }
    await seededPromise;
    next();
  } catch (error) {
    next(error);
  }
};

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'Sales Tracker API is running' });
});

app.get('/', (_req, res) => {
  res.json({ success: true, message: 'Mobile Sales Tracker API' });
});

app.use('/api/auth', ensureDbReady, authRoutes);
app.use('/api/users', ensureDbReady, userRoutes);
app.use('/api/services', ensureDbReady, serviceRoutes);
app.use('/api/sales', ensureDbReady, salesRoutes);
app.use('/api/dashboard', ensureDbReady, dashboardRoutes);
app.use('/api/reports', ensureDbReady, reportRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

if (!process.env.VERCEL) {
  const startServer = async () => {
    await connectDatabase();
    await seedInitialData();

    app.listen(PORT, () => {
      console.log(`Backend API server running on http://localhost:${PORT}`);
    });
  };

  startServer();
}

export default app;
