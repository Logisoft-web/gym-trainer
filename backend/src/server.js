import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import gymRoutes from './routes/gymRoutes.js';
import calculationsRoutes from './routes/calculationsRoutes.js';
import workoutRoutes from './routes/workoutRoutes.js';
import mealRoutes from './routes/mealRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5006;

app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const allowedOrigins = [
  'http://localhost:3006',
  'http://localhost:5173',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || origin.endsWith('.logisoft-web.com')) {
      return callback(null, true);
    }
    callback(new Error('No permitido por CORS'));
  },
  credentials: true,
}));

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'Demasiados intentos, intenta en 15 minutos' },
});

app.use('/api/auth/login', loginLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/gyms', gymRoutes);
app.use('/api/calc', calculationsRoutes);
app.use('/api/workouts', workoutRoutes);
app.use('/api/meals', mealRoutes);

app.get('/health', (_, res) => res.json({ status: 'OK', app: 'GymTrainer API' }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Error interno del servidor' });
});

app.listen(PORT, () => console.log(`🏋️ GymTrainer API corriendo en puerto ${PORT}`));
