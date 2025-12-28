require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const passport = require('passport');
const cors = require('cors');
require('./config/passport'); // run this file for its side effect

const app = express();

// // Create a whitelist from the comma-separated environment variable.
// const allowedOrigins = process.env.CORS_ALLOWED_ORIGINS
//   ? process.env.CORS_ALLOWED_ORIGINS.split(',').map((origin) => origin.trim())
//   : [];

// app.use(
//   cors({
//     origin: function (origin, callback) {
//       // Allow requests with no origin (like mobile apps or curl requests)
//       // and allow all origins in the whitelist.
//       if (!origin || allowedOrigins.includes(origin)) {
//         callback(null, true);
//       } else {
//         const msg =
//           'The CORS policy for this site does not allow access from the specified Origin.';
//         callback(new Error(msg), false);
//       }
//     },
//     credentials: true,
//   })
// );
// Create a whitelist from the comma-separated environment variable.
const allowedOrigins = process.env.CORS_ALLOWED_ORIGINS 
  ? process.env.CORS_ALLOWED_ORIGINS.split(',').map((origin) => origin.trim()) 
  : [];

// Explicitly add the local frontend URL if it's not in the environment variable
const localFrontendUrl = 'http://192.168.100.28:30080';
if (!allowedOrigins.includes(localFrontendUrl)) {
    allowedOrigins.push(localFrontendUrl);
}
console.log('Allowed origins:', allowedOrigins);

app.use(
  cors({
    origin: function (origin, callback) {
      // ... (rest of your dynamic CORS logic)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        const msg =
          'The CORS policy for this site does not allow access from the specified Origin.';
        callback(new Error(msg), false);
      }
    },
    credentials: true, // IMPORTANT for sending cookies/JWTs
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(passport.initialize());


app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the Finance Tracker API' });
});

const authRouter = require('./routes/auth.route');
app.use('/api/auth', authRouter);

const categoryRouter = require('./routes/category.route');
app.use('/api/categories', categoryRouter);

const transactionRouter = require('./routes/transaction.route');
app.use('/api/transactions', transactionRouter);

const reportsRouter = require('./routes/reports.route');
app.use('/api/reports', reportsRouter);

const tipRouter = require('./routes/tip.route');
app.use('/api/tips', tipRouter);

const savingsRouter = require('./routes/savings.route');
app.use('/api/savings', savingsRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT,'0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});
