import {
  HydrationBoundary,
  QueryClient,
  dehydrate,
} from "@tanstack/react-query";
import { getAccessToken } from "@/lib/actions/auth.actions";
import { getDocumentAction } from "@/lib/actions/documents.actions";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { DocumentEditor } from "@/components/DocumentEditor";

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const token = await getAccessToken();

  if (!token) {
    redirect("/");
  }

  const queryClient = new QueryClient();
  const id = (await params).id;
  const docId = parseInt(id, 10);

  if (isNaN(docId)) {
    redirect("/editor");
  }

  // Prefetch the specific document
  await queryClient.prefetchQuery({
    queryKey: ["document", docId],
    queryFn: async () => {
      try {
        return await getDocumentAction(docId);
      } catch (err: any) {
        if (err.message === "Unauthorized") return null;
        throw err;
      }
    },
  });

  return (
    <AppShell>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <DocumentEditor docId={docId} />
      </HydrationBoundary>
    </AppShell>
  );
}
