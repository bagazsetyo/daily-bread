import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { errorHandler } from './common/middlewares/error-handler.js';
import { notFoundHandler } from './common/middlewares/not-found.js';
import { env } from './config/env.js';
import { apiRouter } from './routes.js';

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.WEB_ORIGIN }));
app.use(express.json({ limit: '1mb' }));

// File names are random and never reused, so browsers may keep them.
app.use('/api/uploads', express.static(env.UPLOAD_DIR, { index: false, immutable: true, maxAge: '1y' }));
app.use('/api', apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);
