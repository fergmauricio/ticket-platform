import express from 'express';
import pg from 'pg';
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 3004;

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(express.json());

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'order-service', db: 'connected' });
  } catch (err) {
    res.status(503).json({ status: 'degraded', service: 'order-service', db: 'unreachable' });
  }
});

// TODO: orquestrador da saga de compra
//   1. chama inventory-service (reserva síncrona do código)
//   2. chama payment-service (cobrança síncrona, com fallback entre gateways)
//   3. se pagamento falhar -> compensação: chama inventory-service para liberar o código
//   4. se pagamento OK -> confirma o pedido e publica evento para notification-service (fila)

app.listen(PORT, () => {
  console.log(`[order-service] rodando na porta ${PORT}`);
});
