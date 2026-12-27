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
const paymentRoutes = require("./routes/paymentRoutes");
const recyclingRoutes = require("./routes/recyclingRoutes");
const statsRoutes = require("./routes/statsRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const chatRoutes = require("./routes/chatRoutes");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// The payment gateway sends its messages as form data
app.use(express.urlencoded({ extended: true }));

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
app.use("/api/payments", paymentRoutes);
app.use("/api/operator/recycling", recyclingRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/chat", chatRoutes);
 
connectDB().then(() => {
  app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
  });
});