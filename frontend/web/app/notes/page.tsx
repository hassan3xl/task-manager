import {
  HydrationBoundary,
  QueryClient,
  dehydrate,
} from "@tanstack/react-query";
import { getAccessToken } from "@/lib/actions/auth.actions";
import { fetchNotesAction } from "@/lib/actions/notes.actions";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { NotesList } from "@/components/NotesList";

export default async function NotesPage() {
  const token = await getAccessToken();

  if (!token) {
    redirect("/");
  }

  const queryClient = new QueryClient();

  // Prefetch Notes on the server
  await queryClient.prefetchQuery({
    queryKey: ["notes"],
    queryFn: async () => {
      try {
        return await fetchNotesAction();
      } catch (err: any) {
        if (err.message === "Unauthorized") {
          return [];
        }
        throw err;
      }
    },
  });

  return (
    <AppShell>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <NotesList />
      </HydrationBoundary>
    </AppShell>
  );
}
