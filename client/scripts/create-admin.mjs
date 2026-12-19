import { MongoClient } from "mongodb";
import { auth } from "../src/lib/auth.js";

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;

async function createAdmin() {
  if (!email || !password) {
    console.log("Please set ADMIN_EMAIL and ADMIN_PASSWORD in .env.local");
    process.exit(1);
  }

  const client = new MongoClient(process.env.MONGODB_URI);
  const users = client.db().collection("user");

  // Do nothing if the admin already exists
  const existing = await users.findOne({ email });
  if (existing) {
    console.log("Admin already exists:", email);
    await client.close();
    process.exit(0);
  }

  // Create the account the normal way so the password is hashed properly
  await auth.api.signUpEmail({
    body: { name: "Admin", email, password },
  });

  // Registration always creates a customer, so we promote this one directly
  await users.updateOne({ email }, { $set: { role: "admin" } });

  console.log("Admin created:", email);
  await client.close();
  process.exit(0);
}

createAdmin();