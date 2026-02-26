"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createNoteAction,
  updateNoteAction,
} from "@/lib/actions/notes.actions";
import { toast } from "sonner";
import { NoteType } from "./NotesList";

const formSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(100, "Title cannot exceed 100 characters"),
  content: z.string().optional(),
});

type NoteFormValues = z.infer<typeof formSchema>;

interface NoteFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: NoteType | null;
}

export function NoteForm({ open, onOpenChange, initialData }: NoteFormProps) {
  const queryClient = useQueryClient();
  const isEditing = !!initialData;

  const form = useForm<NoteFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: initialData?.title || "",
      content: initialData?.content || "",
    },
  });

  // Reset form when initialData changes
  useState(() => {
    if (initialData) {
      form.reset({
        title: initialData.title,
        content: initialData.content || "",
      });
    } else {
      form.reset({ title: "", content: "" });
    }
  });

  const mutation = useMutation({
    mutationFn: (values: NoteFormValues) => {
      if (isEditing && initialData) {
        return updateNoteAction({ noteId: initialData.id, ...values });
      }
      return createNoteAction(values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
      toast.success(isEditing ? "Note updated" : "Note created");
      onOpenChange(false);
      form.reset();
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to save note");
    },
  });

  const onSubmit = (values: NoteFormValues) => {
    mutation.mutate(values);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl md:w-[600px] overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle>{isEditing ? "Edit Note" : "Create New Note"}</SheetTitle>
          <SheetDescription>
            {isEditing
              ? "Update your note details below."
              : "Jot down your thoughts instantly."}
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="E.g., Recipe Ideas" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel>Content</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Start typing your note here..."
                      className="min-h-[300px] resize-y"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending
                  ? "Saving..."
                  : isEditing
                    ? "Save Changes"
                    : "Create Note"}
              </Button>
            </div>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
