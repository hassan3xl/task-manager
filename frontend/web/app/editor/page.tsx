import {
  HydrationBoundary,
  QueryClient,
  dehydrate,
} from "@tanstack/react-query";
import { getAccessToken } from "@/lib/actions/auth.actions";
import { fetchDocumentsAction } from "@/lib/actions/documents.actions";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { EditorView } from "@/components/EditorView";

export default async function EditorPage() {
  const token = await getAccessToken();

  if (!token) {
    redirect("/");
  }

  const queryClient = new QueryClient();

  // Prefetch Documents on the server
  await queryClient.prefetchQuery({
    queryKey: ["documents"],
    queryFn: async () => {
      try {
        return await fetchDocumentsAction();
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
        <EditorView />
      </HydrationBoundary>
    </AppShell>
  );
}
