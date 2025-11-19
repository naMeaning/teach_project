import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import authRouter from '@/routes/auth';
import teacherRouter from '@/routes/teacher';
import teachersRouter from '@/routes/teachers';
import ordersRouter from '@/routes/orders';
import orderFlowRouter from '@/routes/order-flow';
import imRouter from '@/routes/im';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRouter);
app.use('/api/teacher', teacherRouter);
app.use('/api/teachers', teachersRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/order-flow', orderFlowRouter);
app.use('/api/im', imRouter);

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});