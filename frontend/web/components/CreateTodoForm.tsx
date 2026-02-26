"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";

interface CreateTodoFormProps {
  onCreate: (title: string, description: string) => Promise<void>;
}

export function CreateTodoForm({ onCreate }: CreateTodoFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsLoading(true);
    try {
      await onCreate(title, description);
      setTitle("");
      setDescription("");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 w-full bg-card border border-border p-5 rounded-xl shadow-sm"
    >
      <h2 className="font-semibold text-lg text-zinc-900">Create New Todo</h2>
      <Input
        placeholder="Todo Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        disabled={isLoading}
        required
      />
      <Input
        placeholder="Description (Optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        disabled={isLoading}
      />
      <Button
        type="submit"
        disabled={isLoading || !title.trim()}
        className="mt-1"
      >
        <Plus className="h-4 w-4 mr-2" />
        Add Todo
      </Button>
    </form>
  );
}
