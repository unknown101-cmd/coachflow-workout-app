import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Exercise from "@/models/Exercise";
import { getAuthUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = getAuthUser(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();

    const coachId = user.role === "COACH" ? user.id : user.coachId;
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";

    const filter: Record<string, unknown> = { coachId };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ];
    }
    if (category) filter.category = category;

    const exercises = await Exercise.find(filter).sort({ name: 1 }).lean();
    return NextResponse.json({ exercises });
  } catch (error) {
    console.error("Exercises GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = getAuthUser(req);
    if (!user || user.role !== "COACH") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { name, category, defaultUnit, instructions } = await req.json();

    if (!name || !category) {
      return NextResponse.json({ error: "Name and category are required" }, { status: 400 });
    }

    const exercise = await Exercise.create({
      name,
      category,
      defaultUnit: defaultUnit || "KG",
      instructions,
      coachId: user.id,
    });

    return NextResponse.json({ exercise }, { status: 201 });
  } catch (error) {
    console.error("Exercise POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
