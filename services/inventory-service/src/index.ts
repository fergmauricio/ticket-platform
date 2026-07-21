import express from 'express';
import pg from 'pg';
import Redis from 'ioredis';
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 3003;

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

const redis = new Redis(process.env.REDIS_URL || 'redis://redis:6379');

app.use(express.json());

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    await redis.ping();
    res.json({ status: 'ok', service: 'inventory-service', db: 'connected', redis: 'connected' });
  } catch (err) {
    res.status(503).json({ status: 'degraded', service: 'inventory-service' });
  }
});

// TODO: gerar pool de códigos (6 dígitos) + QR code por evento na criação do evento
//       chave Redis sugerida: pool:{eventoId} -> lista de códigos disponíveis (RPUSH)
// TODO: POST /reservations -> RPOP em pool:{eventoId} (consumo atômico, sem lock explícito)
// TODO: POST /reservations/:codigo/release -> compensação da saga (devolve à lista)
// TODO: Event Sourcing: persistir TicketReserved / TicketReleased / TicketSold

app.listen(PORT, () => {
  console.log(`[inventory-service] rodando na porta ${PORT}`);
});
