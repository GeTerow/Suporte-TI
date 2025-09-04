import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import ticketRoutes from './routes/ticket.routes.js'; 
import userRoutes from './routes/user.routes.js';
import path from 'path';

const app = express();
const port = process.env.PORT || 3002;

const clientUrl = process.env.CLIENT_URL;
if (!clientUrl) {
  console.warn("CLIENT_URL não está definido no .env. CORS pode não funcionar corretamente.");
}
app.use(cors({ origin: clientUrl || "*" }));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(process.cwd(), 'public')));

// Rotas da API
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/users', userRoutes);

app.listen(port, () => {
  console.log(`Servidor HelpDesk TI rodando em http://localhost:${port}`);
  if (clientUrl) {
    console.log(`Aceitando requisições do frontend em ${clientUrl}`);
  }
});