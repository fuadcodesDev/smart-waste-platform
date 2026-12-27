import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient, ObjectId } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);
export const db = client.db();

export const auth = betterAuth({
  database: mongodbAdapter(db),

  emailAndPassword: {
    enabled: true,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },

  user: {
    additionalFields: {
      // input: false means users cannot set their own role when registering or updating
      role: {
        type: "string",
        defaultValue: "customer",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
      },
      isActive: {
        type: "boolean",
        defaultValue: true,
        input: false,
      },
    },
  },

  databaseHooks: {
    user: {
      update: {
        // Runs every time a profile is updated
        before: async (data) => {
          if (data.name !== undefined && !String(data.name).trim()) {
            throw new APIError("BAD_REQUEST", { message: "Full name is required" });
          }

          if (data.phone && !/^[0-9+\-\s]{8,15}$/.test(data.phone)) {
            throw new APIError("BAD_REQUEST", { message: "Enter a valid phone number" });
          }
        },
      },
    },

    session: {
      create: {
        // Runs every time someone logs in
        before: async (session) => {
          const user = await db
            .collection("user")
            .findOne({ _id: new ObjectId(session.userId) });

          if (user && user.isActive === false) {
            throw new APIError("FORBIDDEN", {
              message: "Your account has been deactivated. Please contact the admin.",
            });
          }
        },
      },
    },
  },

  plugins: [jwt()],
});