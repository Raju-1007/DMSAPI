require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const cookieParser = require("cookie-parser");
const { swaggerUi, swaggerSpec } = require("./swagger");
const authRoutes = require("./routes/auth");
const locationRoutes = require("./routes/location");
const documentRoutes = require("./routes/document");

const app = express();


const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  "http://192.168.31.106:3000"
];

app.use(cors({
  origin: function (origin, callback) {
    // allow requests with no origin (like Postman)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true, // allow cookies
}));

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB(process.env.MONGO_URI || 'mongodb://localhost:27017/mern_dms')
  .catch(err => {
    console.error('Mongo connection failed', err);
    process.exit(1);
  });

// Serve uploads statically
const UPLOAD_DIR = path.join(__dirname, 'uploads');
app.use('/uploads', express.static(UPLOAD_DIR));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/location", locationRoutes)
app.use('/api/documents', documentRoutes);

// Swagger docs
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/', (req, res) => res.send('MERN DMS API running'));

// Start server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
