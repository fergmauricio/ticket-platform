import express from 'express';
import pg from 'pg';
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 3005;

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(express.json());

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'payment-service', db: 'connected' });
  } catch (err) {
    res.status(503).json({ status: 'degraded', service: 'payment-service', db: 'unreachable' });
  }
});

// TODO: Anti-Corruption Layer para até 3 gateways mock (com latência/erro configuráveis)
// TODO: gerar um paymentIntentId único por tentativa de compra (idempotência)
// TODO: ao chamar um gateway: timeout curto -> se estourar, consultar status antes de
//       decidir entre confirmar, tentar o próximo gateway, ou aguardar webhook
// TODO: endpoint de webhook para confirmação assíncrona dos gateways mock

app.listen(PORT, () => {
  console.log(`[payment-service] rodando na porta ${PORT}`);
});
