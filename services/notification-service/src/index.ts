import express from 'express';
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 3006;

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'notification-service' });
});

// TODO: consumidor RabbitMQ da fila de pedidos confirmados
// TODO: idempotência no consumo (evitar e-mail duplicado em reprocessamento)
// TODO: dead-letter queue para falhas repetidas de envio

app.listen(PORT, () => {
  console.log(`[notification-service] rodando na porta ${PORT}`);
});
