const express = require("express");
const rateLimit = require("express-rate-limit");
const cors = require("cors");
const helmet = require("helmet");

const app = express();

/* ---------------------------
   Middleware
---------------------------- */

app.use(express.json());

/* ✅ Security Headers + CSP */
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
  })
);

/* ✅ Rate Limiting */
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // Allow only 5 requests per minute
  message: "Too many requests, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

/* ✅ CORS Protection */
app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  })
);

/* ---------------------------
   API Key Authentication
---------------------------- */

const API_KEY = "12345SECRET";

function authenticateAPI(req, res, next) {
  const key = req.headers["x-api-key"];

  if (!key || key !== API_KEY) {
    console.log("Unauthorized API access attempt");
    return res.status(403).json({ message: "Unauthorized" });
  }

  next();
}

/* ---------------------------
   Routes
---------------------------- */

/* Public Route */
app.get("/", (req, res) => {
  console.log("Public endpoint accessed");
  res.send("Secure API Running");
});

/* Protected Route */
app.get("/secure-data", authenticateAPI, (req, res) => {
  console.log("Authorized secure data access");
  res.json({
    message: "Access Granted - Secure Data",
  });
});

/* ---------------------------
   Server Start
---------------------------- */

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
