import { NextResponse } from "next/server";
import { connectToMongo } from "@/lib/mongodb";
import TodoModel from "@/models/Todo";

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Params) {
  await connectToMongo();
  const { id } = await params;

  const body = (await request.json()) as { text?: string; completed?: boolean };

  const update: { text?: string; completed?: boolean } = {};
  if (typeof body.text === "string") {
    const trimmed = body.text.trim();
    if (!trimmed) {
      return NextResponse.json({ error: "Text cannot be empty" }, { status: 400 });
    }
    update.text = trimmed;
  }
  if (typeof body.completed === "boolean") {
    update.completed = body.completed;
  }

  const todo = await TodoModel.findByIdAndUpdate(id, update, {
    new: true,
    runValidators: true,
  });

  if (!todo) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ todo });
}

export async function DELETE(_request: Request, { params }: Params) {
  await connectToMongo();
  const { id } = await params;

  const todo = await TodoModel.findByIdAndDelete(id);
  if (!todo) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
