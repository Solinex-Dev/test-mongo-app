import mongoose, { type InferSchemaType } from "mongoose";

const TodoSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

export type Todo = InferSchemaType<typeof TodoSchema> & {
  _id: mongoose.Types.ObjectId;
};

export default (mongoose.models.Todo as mongoose.Model<Todo>) ||
  mongoose.model<Todo>("Todo", TodoSchema);
