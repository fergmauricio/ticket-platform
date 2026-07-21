import express from 'express';
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'gateway' });
});

// TODO: proxy/roteamento para os demais serviços
// TODO: rate limiting com Redis (picos de lançamento de evento)

app.listen(PORT, () => {
  console.log(`[gateway] rodando na porta ${PORT}`);
});
