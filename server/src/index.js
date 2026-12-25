require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const categoryRoutes = require("./routes/categoryRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const operatorRoutes = require("./routes/operatorRoutes");
const areaRoutes = require("./routes/areaRoutes");
const requestRoutes = require("./routes/requestRoutes");
const adminRequestRoutes = require("./routes/adminRequestRoutes");
const operatorRequestRoutes = require("./routes/operatorRequestRoutes");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Smart Waste API is running" });
});

app.use("/api/categories", categoryRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/operators", operatorRoutes);
app.use("/api/areas", areaRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/admin/requests", adminRequestRoutes);
app.use("/api/operator/requests", operatorRequestRoutes);

connectDB().then(() => {
  app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
  });
});