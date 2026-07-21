import express from 'express';
import pg from 'pg';
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 3002;

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(express.json());

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'catalog-service', db: 'connected' });
  } catch (err) {
    res.status(503).json({ status: 'degraded', service: 'catalog-service', db: 'unreachable' });
  }
});

// TODO: cadastro de eventos, locais, sessões e lotes de ingresso
// TODO: ao criar um evento, publicar mensagem para o inventory-service
//       pré-gerar o pool de códigos/QR codes (quantidade = ingressos do lote)

app.listen(PORT, () => {
  console.log(`[catalog-service] rodando na porta ${PORT}`);
});
