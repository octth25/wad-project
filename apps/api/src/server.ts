import cors from 'cors';
import express from 'express';

const app = express();
app.use(cors({ origin: process.env.WEB_ORIGIN ?? 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'clubflow-api' }));

const port = Number(process.env.API_PORT ?? 3001);
app.listen(port, () => console.log(`ClubFlow API listening on http://localhost:${port}`));
