"use client";

import { useEffect, useMemo, useState } from "react";

type Todo = {
  _id: string;
  text: string;
  completed: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newText, setNewText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [deleteModalId, setDeleteModalId] = useState<string | null>(null);

  const remainingCount = useMemo(
    () => todos.filter((t) => !t.completed).length,
    [todos],
  );

  async function loadTodos() {
    setError(null);
    try {
      const res = await fetch("/api/todos", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load todos");
      const data = (await res.json()) as { todos: Todo[] };
      setTodos(data.todos);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadTodos();
  }, []);

  async function addTodo() {
    const text = newText.trim();
    if (!text) return;

    setError(null);
    const res = await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? "Failed to add todo");
      return;
    }

    const data = (await res.json()) as { todo: Todo };
    setTodos((prev) => [data.todo, ...prev]);
    setNewText("");
  }

  async function toggleTodo(id: string) {
    setError(null);
    const res = await fetch(`/api/todos/${id}/toggle`, { method: "PATCH" });
    if (!res.ok) {
      setError("Failed to update todo");
      return;
    }
    const data = (await res.json()) as { todo: Todo };
    setTodos((prev) => prev.map((t) => (t._id === id ? data.todo : t)));
  }

  async function deleteTodo(id: string) {
    setError(null);
    const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Failed to delete todo");
      return;
    }
    setTodos((prev) => prev.filter((t) => t._id !== id));
    setDeleteModalId(null);
  }

  function startEdit(todo: Todo) {
    setEditingId(todo._id);
    setEditingText(todo.text);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingText("");
  }

  async function saveEdit(id: string) {
    const text = editingText.trim();
    if (!text) {
      setError("Text cannot be empty");
      return;
    }

    setError(null);
    const res = await fetch(`/api/todos/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? "Failed to edit todo");
      return;
    }

    const data = (await res.json()) as { todo: Todo };
    setTodos((prev) => prev.map((t) => (t._id === id ? data.todo : t)));
    cancelEdit();
  }

  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto flex w-full max-w-xl flex-col gap-8 px-5 py-16">
        <header className="flex flex-col gap-2">
          <h1 className="text-4xl font-light tracking-tight text-black">Todos</h1>
          <p className="text-sm text-black">
            {loading ? "Loading…" : `${remainingCount} remaining`}
          </p>
        </header>

        <section className="flex gap-3">
          <input
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void addTodo();
            }}
            placeholder="Add a new task…"
            className="h-12 w-full rounded-lg border border-gray-200 px-4 text-sm text-black placeholder:text-black outline-none transition-colors focus:ring-2 focus:ring-gray-300 focus:border-transparent"
          />
          <button
            type="button"
            onClick={() => void addTodo()}
            className="h-12 shrink-0 rounded-lg bg-gray-950 px-6 text-sm font-medium text-white transition-colors hover:bg-gray-800 active:scale-[0.98]"
          >
            Add
          </button>
        </section>

        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        ) : null}

        <section className="flex flex-col gap-3">
          {todos.map((todo) => {
            const isEditing = editingId === todo._id;
            return (
              <div
                key={todo._id}
                className="flex items-start justify-between gap-4 rounded-xl border border-gray-200 px-4 py-3 transition-shadow hover:shadow-sm"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => void toggleTodo(todo._id)}
                    className="mt-0.5 h-5 w-5 rounded border-gray-300 text-black focus:ring-gray-300"
                  />

                  {isEditing ? (
                    <input
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") void saveEdit(todo._id);
                        if (e.key === "Escape") cancelEdit();
                      }}
                      className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm text-black placeholder:text-black outline-none transition-colors focus:ring-2 focus:ring-gray-300 focus:border-transparent"
                      autoFocus
                    />
                  ) : (
                    <span
                      className={`text-sm leading-relaxed ${
                        todo.completed ? "text-black line-through" : "text-black"
                      }`}
                      title={todo.text}
                    >
                      {todo.text}
                    </span>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        onClick={() => void saveEdit(todo._id)}
                        className="h-10 rounded-lg border border-gray-200 px-4 text-sm font-medium text-black transition-colors hover:bg-gray-50 active:scale-[0.98]"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="h-10 rounded-lg border border-gray-200 px-4 text-sm font-medium text-black transition-colors hover:bg-gray-50 active:scale-[0.98]"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => startEdit(todo)}
                        className="h-10 rounded-lg border border-gray-200 px-4 text-sm font-medium text-black transition-colors hover:bg-gray-50 active:scale-[0.98]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteModalId(todo._id)}
                        className="h-10 rounded-lg border border-gray-200 px-4 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 active:scale-[0.98]"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      </main>

      {deleteModalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">
          <div className="mx-5 max-w-sm rounded-xl border border-gray-200 bg-white p-6 shadow-lg">
            <h2 className="text-lg font-medium text-black">เจ้ายืนยันที่จะลบอิหลี่ติ</h2>
            <p className="mt-2 text-sm text-black">
              แน่ใจที่จะลบอิหลี่ตินี้?
            </p>
            <div className="mt-6 flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setDeleteModalId(null)}
                className="h-10 rounded-lg border border-gray-200 px-4 text-sm font-medium text-black transition-colors hover:bg-gray-50 active:scale-[0.98]"
              >
                บ่ลบ
              </button>
              <button
                type="button"
                onClick={() => void deleteTodo(deleteModalId)}
                className="h-10 rounded-lg bg-red-600 px-4 text-sm font-medium text-white transition-colors hover:bg-red-700 active:scale-[0.98]"
              >
                ลบทิ้งโลด
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
