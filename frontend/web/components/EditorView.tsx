"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchDocumentsAction,
  createDocumentAction,
  deleteDocumentAction,
} from "@/lib/actions/documents.actions";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Loader } from "@/components/ui/loader";
import { toast } from "sonner";
import { Plus, Trash2, FileText, UserPlus, FileEdit } from "lucide-react";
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

export type DocumentType = {
  id: number;
  title: string;
  content: string;
  created_at: string;
};

export function EditorView() {
  const queryClient = useQueryClient();
  const router = useRouter();

  const { data: documents = [], isLoading } = useQuery<DocumentType[]>({
    queryKey: ["documents"],
    queryFn: async () => await fetchDocumentsAction(),
  });

  const createMutation = useMutation({
    mutationFn: (title: string) => createDocumentAction({ title, content: "" }),
    onSuccess: (newDoc) => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Document created");
      if (newDoc?.id) {
        router.push(`/editor/${newDoc.id}`);
      }
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to create document");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteDocumentAction(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Document deleted");
    },
  });

  const handleCreateNew = () => {
    let title = "Untitled Document";
    let counter = 1;
    while (documents.some((d) => d.title === title)) {
      title = `Untitled Document ${counter}`;
      counter++;
    }
    createMutation.mutate(title);
  };

  if (isLoading) return <Loader fullScreen text="Loading documents..." />;

  return (
    <div className="w-full h-full flex flex-col pb-12">
      <div className="w-full flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Documents</h1>
        <Button onClick={handleCreateNew} disabled={createMutation.isPending}>
          <Plus className="h-4 w-4 mr-2" />
          {createMutation.isPending ? "Creating..." : "New Document"}
        </Button>
      </div>

      {documents.length === 0 ? (
        <div className="flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-900/50 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 p-12 text-center h-64">
          <FileText className="h-12 w-12 text-zinc-400 mb-4" />
          <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-100 mb-1">
            No documents yet
          </h3>
          <p className="text-sm text-zinc-500 max-w-sm">
            You haven't created any text documents. Click "New Document" to get
            started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-4">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="bg-card border border-border rounded-xl shadow-sm hover:shadow-md transition-all flex flex-col group relative overflow-hidden h-64"
            >
              <div
                className="flex-1 p-5 cursor-pointer bg-zinc-50 dark:bg-zinc-900/50"
                onClick={() => router.push(`/editor/${doc.id}`)}
              >
                <div className="text-xs text-zinc-400 mb-2 format-date">
                  {new Date(doc.created_at).toLocaleDateString()}
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-6 opacity-60">
                  {doc.content || "Empty document..."}
                </p>
              </div>
              <div className="border-t border-border bg-white dark:bg-zinc-950 p-4 flex items-center justify-between">
                <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 truncate pr-4">
                  {doc.title}
                </h3>

                <div className="flex items-center gap-1 opacity-100 xl:opacity-0 xl:group-hover:opacity-100 transition-opacity bg-white dark:bg-zinc-950">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-zinc-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50"
                    onClick={() => toast.info("Sharing features coming soon!")}
                    title="Invite"
                  >
                    <UserPlus className="h-4 w-4" />
                  </Button>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    onClick={() => router.push(`/editor/${doc.id}`)}
                    title="Edit"
                  >
                    <FileEdit className="h-4 w-4" />
                  </Button>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-zinc-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50"
                        disabled={deleteMutation.isPending}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Document</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete "{doc.title}"? This
                          action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deleteMutation.mutate(doc.id)}
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
