import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import MasterTemplate from "@/models/Template";
import WorkoutSession from "@/models/Workout";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";

export async function GET(req: Request) {
  try {
    await dbConnect();
    
    const cookieStore = await cookies();
    const token = cookieStore.get("auth-token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const user = await verifyToken(token);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const isCoach = user.role === "COACH";
    const searchParams = new URL(req.url).searchParams;
    const targetClientId = searchParams.get("clientId");

    let clientId = user.id;
    if (isCoach) {
      if (!targetClientId) return NextResponse.json({ error: "clientId required" }, { status: 400 });
      clientId = targetClientId;
    }

    // Fetch completed workouts for this client
    const workouts = await WorkoutSession.find({
      clientId,
      status: "COMPLETED",
    }).sort({ endTime: 1 }).limit(30);

    // Populate template names
    const templates = await MasterTemplate.find({
      _id: { $in: workouts.map((w: any) => w.templateId).filter(Boolean) }
    });
    
    const templateMap = templates.reduce((acc: any, t: any) => {
      acc[t._id.toString()] = t.name;
      return acc;
    }, {});

    const history = workouts.map((w: any) => ({
      _id: w._id,
      date: w.endTime || w.startTime,
      templateName: w.templateId ? templateMap[w.templateId.toString()] : "Workout",
      totalSets: w.sets.length,
      totalVolume: w.sets.reduce((sum: number, set: any) => sum + (set.weight * set.reps), 0),
    }));

    return NextResponse.json({ history });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
