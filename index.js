process.on('uncaughtException', (err) => {
  console.log(err.name, err.message);
  process.exit(1);
});

const express = require('express');
const morgan = require('morgan');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const qs = require('qs');
const hpp = require('hpp');
const mongoose = require('mongoose');
require('dotenv').config();

const sanitizeKeys = require('./utils/sanitizeKeys');
const AppError = require('./utils/AppError');
const globalErrorHandler = require('./middleWares/globalErrorHandler');

const app = express();

app.use(helmet());
app.set('query parser', (str) => qs.parse(str));

const cors = require('cors');
app.use(cors()); // أو { origin: process.env.CORS_ORIGIN } لما يبقى فيه فرونت إند

const apiLimiter = rateLimit({
  max: 200,
  windowMs: 15 * 60 * 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api', apiLimiter);

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

app.use(express.json({ limit: '10kb' }));

app.use((req, res, next) => {
  sanitizeKeys(req.body);
  sanitizeKeys(req.params);
  next();
});

app.use(
  hpp({
    whitelist: ['status', 'entryType', 'role', 'plan'],
  })
);

const authRouter = require('./Routes/authRoutes');
app.use('/api/users',authRouter);

const planRouter = require('./Routes/planRoutes');
app.use('/api/plans',planRouter);

const subscriptionRouter = require('./Routes/subscriptionRoutes');
app.use('/api/subscriptions',subscriptionRouter);

const checkInRoutes = require('./Routes/checkInRoutes');
app.use('/api/checkIns',checkInRoutes);

const statsRoutes = require('./Routes/statsRoute');
app.use('/api/stats',statsRoutes);

mongoose.connect(process.env.MONGO_URL).then(() => {
  console.log('DB connected');
});

app.all('/{*splat}', (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

app.use(globalErrorHandler);

const port = process.env.PORT || 5000;
const server = app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

process.on('unhandledRejection', (err) => {
  console.log(err.name, err.message);
  server.close(() => process.exit(1));
});