import express from 'express';
import pg from 'pg';
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 3001;

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(express.json());

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'identity-service', db: 'connected' });
  } catch (err) {
    res.status(503).json({ status: 'degraded', service: 'identity-service', db: 'unreachable' });
  }
});

// TODO: registro, login, emissão de JWT

app.listen(PORT, () => {
  console.log(`[identity-service] rodando na porta ${PORT}`);
});
