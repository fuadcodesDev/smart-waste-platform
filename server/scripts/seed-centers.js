require("dotenv").config();
const mongoose = require("mongoose");
const RecyclingCenter = require("../src/models/RecyclingCenter");

const centers = [
  { name: "Green Loop Recycling Hub", city: "Sylhet", address: "Industrial Area, Sylhet" },
  { name: "Surma Plastic Recovery", city: "Sylhet", address: "Zindabazar, Sylhet" },
  { name: "Metro Paper and Glass Center", city: "Dhaka", address: "Tejgaon, Dhaka" },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);

  for (const center of centers) {
    // Only adds the center if it does not exist yet, so running this twice is safe
    await RecyclingCenter.updateOne(
      { name: center.name },
      { $setOnInsert: center },
      { upsert: true }
    );
  }

  console.log("Recycling centers are ready");
  await mongoose.disconnect();
}

seed();