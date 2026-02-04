import { NextResponse } from "next/server";
import { connectToMongo } from "@/lib/mongodb";
import TodoModel from "@/models/Todo";

export async function GET() {
  await connectToMongo();
  const todos = await TodoModel.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json({ todos });
}

export async function POST(request: Request) {
  await connectToMongo();
  const body = (await request.json()) as { text?: string };

  const text = body?.text?.trim();
  if (!text) {
    return NextResponse.json({ error: "Text is required" }, { status: 400 });
  }

  const todo = await TodoModel.create({ text, completed: false });
  return NextResponse.json({ todo }, { status: 201 });
}
