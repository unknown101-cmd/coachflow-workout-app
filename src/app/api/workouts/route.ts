import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import WorkoutSession from "@/models/Workout";
import { getAuthUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = getAuthUser(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const clientId = user.role === "CLIENT" ? user.id : searchParams.get("clientId");

    if (!clientId) {
      return NextResponse.json({ error: "Client ID required" }, { status: 400 });
    }

    const filter: Record<string, unknown> = { clientId };
    if (status) filter.status = status;

    const workouts = await WorkoutSession.find(filter)
      .sort({ startTime: -1 })
      .limit(50)
      .lean();

    return NextResponse.json({ workouts });
  } catch (error) {
    console.error("Workouts GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Start a new workout session
export async function POST(req: NextRequest) {
  try {
    const user = getAuthUser(req);
    if (!user || user.role !== "CLIENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { routineId, templateName, exercises } = await req.json();

    // Get previous records for ghost sets
    const previousSession = await WorkoutSession.findOne({
      clientId: user.id,
      routineId,
      status: "COMPLETED",
    })
      .sort({ endTime: -1 })
      .lean();

    const previousRecords = previousSession
      ? exercises.map((ex: { exerciseId: string }) => ({
          exerciseId: ex.exerciseId,
          sets: previousSession.sets
            .filter((s) => s.exerciseId === ex.exerciseId)
            .map((s) => ({ weight: s.weight, reps: s.reps })),
        }))
      : [];

    const session = await WorkoutSession.create({
      clientId: user.id,
      routineId,
      templateName,
      status: "LIVE",
      startTime: new Date(),
      exercises,
      sets: [],
    });

    return NextResponse.json(
      {
        session: { ...session.toObject(), _id: session._id.toString() },
        previousRecords,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Workout POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Update workout (add set or complete)
export async function PUT(req: NextRequest) {
  try {
    const user = getAuthUser(req);
    if (!user || user.role !== "CLIENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { sessionId, action, set: setData } = await req.json();

    if (action === "ADD_SET" && setData) {
      const session = await WorkoutSession.findOneAndUpdate(
        { _id: sessionId, clientId: user.id, status: "LIVE" },
        {
          $push: {
            sets: {
              exerciseId: setData.exerciseId,
              exerciseName: setData.exerciseName,
              weight: setData.weight,
              reps: setData.reps,
              type: setData.type || "NORMAL",
              createdAt: new Date(),
            },
          },
        },
        { new: true }
      );
      return NextResponse.json({ session });
    }

    if (action === "COMPLETE") {
      const session = await WorkoutSession.findOneAndUpdate(
        { _id: sessionId, clientId: user.id, status: "LIVE" },
        { status: "COMPLETED", endTime: new Date() },
        { new: true }
      );
      return NextResponse.json({ session });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Workout PUT error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
