import { NextResponse } from "next/server";
import { connectToMongo } from "@/lib/mongodb";
import TodoModel from "@/models/Todo";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(_request: Request, { params }: Params) {
  await connectToMongo();
  const { id } = await params;

  const todo = await TodoModel.findById(id);
  if (!todo) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  todo.completed = !todo.completed;
  await todo.save();

  return NextResponse.json({ todo });
}
