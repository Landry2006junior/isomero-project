const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Import routes from routes folder
const userRoutes = require("./routes/userRoutes");
const authorRoutes = require("./routes/authorRoutes");
const bookRoutes = require("./routes/bookRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const holdRoutes = require("./routes/holdRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const importRoutes = require("./routes/importRoutes");
const { runMaintenanceTasks } = require("./utils/maintenanceTasks");

// Use routes (all prefixed with /api)
app.use("/api", userRoutes);
app.use("/api", authorRoutes);
app.use("/api", bookRoutes);
app.use("/api", transactionRoutes);
app.use("/api", holdRoutes);
app.use("/api", analyticsRoutes);
app.use("/api", importRoutes);

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {

})
.then(() => {
  console.log("Connected to MongoDB");

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  setInterval(() => {
    runMaintenanceTasks().catch((error) => {
      console.error("Maintenance tasks failed:", error);
    });
  }, 60 * 1000);
})
.catch((err) => {
  console.error(`Error connecting to MongoDB: ${err}`);
});
