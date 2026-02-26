"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchNotesAction,
  deleteNoteAction,
} from "@/lib/actions/notes.actions";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, StickyNote, Edit } from "lucide-react";
import { toast } from "sonner";
import { Loader } from "@/components/ui/loader";
import { NoteForm } from "./NoteForm";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export type NoteType = {
  id: number;
  title: string;
  content: string;
  created_at: string;
};

export function NotesList() {
  const queryClient = useQueryClient();
  const router = useRouter();

  const {
    data: notes = [],
    isLoading,
    error,
  } = useQuery<NoteType[]>({
    queryKey: ["notes"],
    queryFn: async () => {
      return await fetchNotesAction();
    },
  });

  const [formOpen, setFormOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<NoteType | null>(null);

  const openNewNote = () => {
    setEditingNote(null);
    setFormOpen(true);
  };

  const openEditNote = (note: NoteType) => {
    setEditingNote(note);
    setFormOpen(true);
  };

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteNoteAction(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
      toast.success("Note deleted successfully");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete note");
    },
  });

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id);
  };

  if (isLoading) {
    return <Loader fullScreen text="Loading notes..." />;
  }

  if (error) {
    return (
      <div className="w-full flex items-center justify-center py-24 text-red-500">
        Failed to load notes. Please try again later.
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col pb-12">
      <div className="w-full flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight">My Notes</h1>
        <Button onClick={openNewNote}>
          <Plus className="h-4 w-4 mr-2" />
          New Note
        </Button>
      </div>

      {notes.length === 0 ? (
        <div className="flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-900/50 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 p-12 text-center h-64">
          <StickyNote className="h-12 w-12 text-zinc-400 mb-4" />
          <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-100 mb-1">
            No notes yet
          </h3>
          <p className="text-sm text-zinc-500 max-w-sm">
            You haven't created any notes. Click "New Note" to jot down your
            thoughts.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {notes.map((note) => (
            <div
              key={note.id}
              className="bg-card border border-border rounded-xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col group relative"
            >
              <h3 className="font-semibold text-lg text-zinc-900 dark:text-zinc-100 mb-2 truncate pr-6">
                {note.title}
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 flex-1 line-clamp-4">
                {note.content || (
                  <span className="italic opacity-50">Empty note...</span>
                )}
              </p>
              <div className="mt-4 pt-4 border-t border-border/50 flex items-center justify-between text-xs text-zinc-500">
                <span>{new Date(note.created_at).toLocaleDateString()}</span>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity"
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Note</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this note? This action
                        cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(note.id)}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-zinc-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/50 absolute top-3 right-11 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => openEditNote(note)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <NoteForm
        open={formOpen}
        onOpenChange={setFormOpen}
        initialData={editingNote}
      />
    </div>
  );
}
