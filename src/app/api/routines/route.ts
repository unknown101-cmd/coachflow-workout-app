import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import ClientRoutine from "@/models/ClientRoutine";
import MasterTemplate from "@/models/Template";
import { getAuthUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = getAuthUser(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();

    if (user.role === "CLIENT") {
      const routines = await ClientRoutine.find({ clientId: user.id })
        .sort({ assignedDate: -1 })
        .lean();
      return NextResponse.json({ routines });
    }

    // Coach: get all assigned routines
    const { searchParams } = new URL(req.url);
    const clientId = searchParams.get("clientId");
    const filter: Record<string, unknown> = { coachId: user.id };
    if (clientId) filter.clientId = clientId;

    const routines = await ClientRoutine.find(filter).sort({ assignedDate: -1 }).lean();
    return NextResponse.json({ routines });
  } catch (error) {
    console.error("Routines GET error:", error);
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
    const { templateId, clientId } = await req.json();

    if (!templateId || !clientId) {
      return NextResponse.json({ error: "Template and client are required" }, { status: 400 });
    }

    const template = await MasterTemplate.findOne({ _id: templateId, coachId: user.id });
    if (!template) {
      return NextResponse.json({ error: "Template not found" }, { status: 404 });
    }

    const routine = await ClientRoutine.create({
      clientId,
      templateId,
      templateName: template.name,
      coachId: user.id,
      status: "ACTIVE",
      exercises: template.exercises.map((ex) => ({
        exerciseId: ex.exerciseId,
        exerciseName: ex.exerciseName,
        order: ex.order,
        defaultSets: ex.defaultSets,
        targetReps: ex.targetReps,
        targetRPE: ex.targetRPE,
        restTimeSeconds: ex.restTimeSeconds,
      })),
    });

    return NextResponse.json({ routine }, { status: 201 });
  } catch (error) {
    console.error("Routine POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
