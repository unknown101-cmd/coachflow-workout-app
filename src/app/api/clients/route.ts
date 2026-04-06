import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import ClientRoutine from "@/models/ClientRoutine";
import WorkoutSession from "@/models/Workout";
import { getAuthUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = getAuthUser(req);
    if (!user || user.role !== "COACH") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const clients = await User.find({ coachId: user.id, role: "CLIENT" })
      .select("-password")
      .lean();

    // Get stats for each client
    const enriched = await Promise.all(
      clients.map(async (client) => {
        const routineCount = await ClientRoutine.countDocuments({ clientId: client._id.toString() });
        const completedWorkouts = await WorkoutSession.countDocuments({
          clientId: client._id.toString(),
          status: "COMPLETED",
        });
        return {
          ...client,
          _id: client._id.toString(),
          routineCount,
          completedWorkouts,
        };
      })
    );

    return NextResponse.json({ clients: enriched });
  } catch (error) {
    console.error("Clients GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
