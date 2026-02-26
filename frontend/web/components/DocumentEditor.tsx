"use client";

import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getDocumentAction,
  updateDocumentAction,
} from "@/lib/actions/documents.actions";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader } from "@/components/ui/loader";
import { toast } from "sonner";
import { Save, ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const formSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  content: z.string().optional(),
});

type EditorFormValues = z.infer<typeof formSchema>;

export function DocumentEditor({ docId }: { docId: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isSaved, setIsSaved] = useState(true);

  const {
    data: document,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["document", docId],
    queryFn: async () => await getDocumentAction(docId),
  });

  const form = useForm<EditorFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "", content: "" },
  });

  useEffect(() => {
    if (document) {
      form.reset({ title: document.title, content: document.content || "" });
    }
  }, [document, form]);

  useEffect(() => {
    const subscription = form.watch(() => setIsSaved(false));
    return () => subscription.unsubscribe();
  }, [form.watch]);

  const saveMutation = useMutation({
    mutationFn: (values: EditorFormValues) =>
      updateDocumentAction({ docId, ...values }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      queryClient.invalidateQueries({ queryKey: ["document", docId] });
      setIsSaved(true);
      toast.success("Document saved");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to save document");
    },
  });

  const onSubmit = (values: EditorFormValues) => {
    saveMutation.mutate(values);
  };

  if (isLoading) return <Loader fullScreen text="Loading document..." />;
  if (error || !document) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <h2 className="text-xl font-bold mb-4 text-zinc-800 dark:text-zinc-200">
          Document not found
        </h2>
        <Button onClick={() => router.push("/editor")}>
          Return to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] w-full max-w-5xl mx-auto px-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center flex-1 gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/editor")}
            className="shrink-0 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>

          <div className="flex-1">
            <Input
              {...form.register("title")}
              placeholder="Untitled Document"
              className="text-2xl font-bold border-transparent hover:border-zinc-200 dark:hover:border-zinc-800 focus-visible:ring-1 focus-visible:border-zinc-300 bg-transparent px-2 h-auto py-1 w-full md:max-w-md transition-colors shadow-none"
              onBlur={() => form.handleSubmit(onSubmit)()}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs text-zinc-400 font-medium mr-2 hidden sm:block">
            {saveMutation.isPending
              ? "Saving..."
              : isSaved
                ? "Saved to cloud"
                : "Unsaved changes"}
          </div>
          <Button
            onClick={form.handleSubmit(onSubmit)}
            disabled={saveMutation.isPending || isSaved}
            className="flex items-center gap-2 px-6"
          >
            <Save className="h-4 w-4" />
            <span className="hidden sm:inline">
              {saveMutation.isPending ? "Saving..." : "Save"}
            </span>
          </Button>
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex-1 flex flex-col bg-white dark:bg-zinc-950 rounded-xl shadow-sm border border-zinc-200/50 dark:border-zinc-800/50 p-8 md:p-12 overflow-y-auto w-full transition-colors focus-within:ring-2 focus-within:ring-zinc-200 dark:focus-within:ring-zinc-800">
        <Textarea
          {...form.register("content")}
          placeholder="Type here..."
          className="flex-1 w-full min-h-[500px] resize-none border-none bg-transparent shadow-none focus-visible:ring-0 p-0 text-zinc-800 dark:text-zinc-200 text-lg leading-relaxed placeholder:text-zinc-300 dark:placeholder:text-zinc-700 font-serif"
        />
      </div>
    </div>
  );
}
