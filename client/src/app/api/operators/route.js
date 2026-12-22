import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth, db } from "@/lib/auth";

export async function POST(request) {
  // 1. Only a logged-in admin can create operators
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ message: "Access denied" }, { status: 403 });
  }

  // 2. Check the data
  const { name, email, phone, password } = await request.json();

  if (!name?.trim()) {
    return NextResponse.json({ message: "Full name is required" }, { status: 400 });
  }
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ message: "Enter a valid email address" }, { status: 400 });
  }
  if (!phone || !/^[0-9+\-\s]{8,15}$/.test(phone)) {
    return NextResponse.json({ message: "Enter a valid phone number" }, { status: 400 });
  }
  if (!password || password.length < 8) {
    return NextResponse.json(
      { message: "Temporary password must be at least 8 characters" },
      { status: 400 }
    );
  }

  try {
    // 3. Create the account the normal way, so the password is hashed correctly
    const result = await auth.api.signUpEmail({
      body: { name: name.trim(), email, password, phone },
    });

    // 4. Registration always makes a customer, so we promote this one to operator
    const userId = result.user.id;
    await db.collection("user").updateOne({ email }, { $set: { role: "operator" } });

    // 5. Signing up also opened a login session for the new operator, so we remove it
    await db.collection("session").deleteMany({
      userId: { $in: [new ObjectId(userId), userId] },
    });

    return NextResponse.json(
      { message: "Operator created", operator: { name, email, phone } },
      { status: 201 }
    );
  } catch (error) {
    const message = error.body?.message || "Could not create operator";
    return NextResponse.json({ message }, { status: 400 });
  }
}