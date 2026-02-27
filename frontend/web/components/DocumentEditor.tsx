"use client";

import { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Collaboration from "@tiptap/extension-collaboration";
import * as Y from "yjs";
import { HocuspocusProvider } from "@hocuspocus/provider";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getDocumentApi, updateDocumentApi } from "@/lib/api/documents.api";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader } from "@/components/ui/loader";
import { toast } from "sonner";
import { Save, ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { MenuBar } from "./editor/MenuBar";
const formSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
});
type EditorFormValues = z.infer<typeof formSchema>;

export function DocumentEditor({
  docId,
  token,
}: {
  docId: number;
  token: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isSaved, setIsSaved] = useState(true);
  const [provider, setProvider] = useState<HocuspocusProvider | null>(null);

  const {
    data: document,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["document", docId],
    queryFn: async () => await getDocumentApi(docId),
  });

  const form = useForm<EditorFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "" },
  });

  useEffect(() => {
    if (document) {
      form.reset({ title: document.title });
    }
  }, [document, form]);

  useEffect(() => {
    const subscription = form.watch(() => setIsSaved(false));
    return () => subscription.unsubscribe();
  }, [form.watch]);

  const saveMutation = useMutation({
    mutationFn: (values: EditorFormValues) =>
      updateDocumentApi({ docId, title: values.title }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      queryClient.invalidateQueries({ queryKey: ["document", docId] });
      setIsSaved(true);
      toast.success("Title saved");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to save title");
    },
  });

  const onSubmit = (values: EditorFormValues) => {
    saveMutation.mutate(values);
  };

  // Setup Yjs and Tiptap
  const editor = useEditor(
    {
      immediatelyRender: false,
      extensions: [
        StarterKit.configure({
          // @ts-expect-error - history is handled by Yjs and Tiptap docs recommend this
          history: false,
        }),
      ],
      editorProps: {
        attributes: {
          class: "focus:outline-none w-full h-full min-h-[500px]",
        },
      },
      onUpdate: () => {
        setIsSaved(false);
        // In a real app we might want to debounce a "saving..." indicator
      },
    },
    [],
  ); // Only initialize once

  useEffect(() => {
    if (!editor || !document) return;

    let providerInstance: HocuspocusProvider | null = null;
    let ydocInstance: Y.Doc | null = null;

    const setupCollab = async () => {
      // Initialize Yjs
      const ydoc = new Y.Doc();
      ydocInstance = ydoc;

      // Connect to Hocuspocus
      const newProvider = new HocuspocusProvider({
        url: "ws://127.0.0.1:1234/collaboration",
        name: `${docId}`, // Use document ID as the unique room name
        document: ydoc,
        token: token || "",
        onAuthenticationFailed: () => {
          toast.error(
            "Real-time collaboration connection failed to authenticate.",
          );
        },
        onSynced: () => {
          setIsSaved(true);
        },
      });
      providerInstance = newProvider;

      setProvider(newProvider);

      // Attach collaboration extension to Tiptap dynamically
      editor.commands.insertContent(""); // Trick to force editor refresh if needed
      editor.extensionManager.extensions.push(
        Collaboration.configure({
          document: ydoc,
        }),
      );
      editor.view.updateState(editor.state); // Apply new extension
    };

    setupCollab();

    return () => {
      if (providerInstance) providerInstance.destroy();
      if (ydocInstance) ydocInstance.destroy();
    };
  }, [editor, document, docId]);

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
    <div className="flex flex-col h-[calc(100vh-4rem)] w-full">
      {/* Top Bar */}
      <div className="flex items-center justify-between py-3 px-4 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
        <div className="flex items-center flex-1 gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/editor")}
            className="shrink-0 text-zinc-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:text-blue-400 dark:hover:bg-blue-950/50"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>

          <div className="flex-1">
            <Input
              {...form.register("title")}
              placeholder="Untitled Document"
              className="text-xl font-medium border-transparent hover:border-zinc-200 dark:hover:border-zinc-800 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-transparent bg-transparent px-2 h-8 w-full max-w-[300px] transition-colors shadow-none"
              onBlur={() => form.handleSubmit(onSubmit)()}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs text-zinc-400 font-medium mr-2 hidden sm:block">
            {saveMutation.isPending || (provider && !provider.isSynced)
              ? "Saving..."
              : isSaved
                ? "Saved to cloud"
                : "Unsaved changes"}
          </div>
          <Button
            onClick={form.handleSubmit(onSubmit)}
            disabled={
              saveMutation.isPending || !!(provider && !provider.isSynced)
            }
            className="flex items-center gap-2 px-6"
          >
            <Save className="h-4 w-4" />
            <span className="hidden sm:inline">
              {saveMutation.isPending ? "Saving..." : "Save"}
            </span>
          </Button>
        </div>
      </div>
      {/* Menu Bar */}
      <MenuBar editor={editor} />

      {/* Editor Area */}
      <div className="flex-1 bg-zinc-100 dark:bg-zinc-900 overflow-y-auto p-4 md:p-8 flex justify-center">
        {/* The "Paper" */}
        <div className="w-full max-w-[816px] bg-white dark:bg-zinc-950 min-h-[1056px] shadow-sm border border-zinc-200 dark:border-zinc-800 mb-12">
          {/* Document Content */}
          <div className="px-[1in] py-[1in] w-full h-full">
            <EditorContent editor={editor} />
          </div>
        </div>
      </div>
    </div>
  );
}
