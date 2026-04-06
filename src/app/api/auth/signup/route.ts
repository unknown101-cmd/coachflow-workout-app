import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { createAuthResponse } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { email, password, name, role, inviteCode } = await req.json();

    if (!email || !password || !name || !role) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    let coachId = null;
    if (role === "CLIENT" && inviteCode) {
      let parsedCode = inviteCode;
      if (inviteCode.startsWith("http")) {
        try {
          const url = new URL(inviteCode);
          parsedCode = url.searchParams.get("invite") || inviteCode;
        } catch (e) {
          // Ignore invalid URL parse
        }
      }
      
      const objectIdRegex = /^[0-9a-fA-F]{24}$/;
      if (objectIdRegex.test(parsedCode)) {
        const coach = await User.findById(parsedCode);
        if (coach && coach.role === "COACH") {
          coachId = coach._id.toString();
        }
      }
    }

    const user = await User.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      name,
      role,
      coachId,
    });

    return createAuthResponse(
      {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
        coachId: user.coachId,
      },
      { message: "Account created successfully" }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
