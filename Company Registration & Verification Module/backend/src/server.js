require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const { initDb } = require('./config/db');

const authRoutes = require('./routes/auth.routes');
const companyRoutes = require('./routes/company.routes');

const app = express();
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Initialize DB
initDb()
  .then(() => console.log('DB connected'))
  .catch(err => console.error('DB connection error', err));

app.use('/api/auth', authRoutes);
app.use('/api/company', companyRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
