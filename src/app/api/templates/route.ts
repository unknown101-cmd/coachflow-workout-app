import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import MasterTemplate from "@/models/Template";
import ClientRoutine from "@/models/ClientRoutine";
import { getAuthUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = getAuthUser(req);
    if (!user || user.role !== "COACH") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const templates = await MasterTemplate.find({ coachId: user.id })
      .sort({ updatedAt: -1 })
      .lean();
    return NextResponse.json({ templates });
  } catch (error) {
    console.error("Templates GET error:", error);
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
    const { name, description, exercises } = await req.json();

    if (!name) {
      return NextResponse.json({ error: "Template name is required" }, { status: 400 });
    }

    const template = await MasterTemplate.create({
      coachId: user.id,
      name,
      description: description || "",
      exercises: exercises || [],
    });

    return NextResponse.json({ template }, { status: 201 });
  } catch (error) {
    console.error("Template POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = getAuthUser(req);
    if (!user || user.role !== "COACH") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { id, name, description, exercises } = await req.json();

    const template = await MasterTemplate.findOneAndUpdate(
      { _id: id, coachId: user.id },
      { name, description, exercises },
      { new: true }
    );

    if (!template) {
      return NextResponse.json({ error: "Template not found" }, { status: 404 });
    }

    return NextResponse.json({ template });
  } catch (error) {
    console.error("Template PUT error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = getAuthUser(req);
    if (!user || user.role !== "COACH") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    await connectDB();
    await MasterTemplate.findOneAndDelete({ _id: id, coachId: user.id });
    await ClientRoutine.deleteMany({ templateId: id, coachId: user.id });

    return NextResponse.json({ message: "Template deleted" });
  } catch (error) {
    console.error("Template DELETE error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
