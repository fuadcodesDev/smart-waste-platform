require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const { verifyToken, requireRole } = require("./middleware/auth");
const categoryRoutes = require("./routes/categoryRoutes");


const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use("/api/categories", categoryRoutes);


app.get("/", (req, res) => {
  res.json({ message: "Smart Waste API is running" });
});

// Temporary routes to test the token check
app.get("/api/me", verifyToken, (req, res) => {
  res.json({ user: req.user });
});

app.get("/api/admin-test", verifyToken, requireRole("admin"), (req, res) => {
  res.json({ message: "Hello admin" });
});

connectDB().then(() => {
  app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
  });
});