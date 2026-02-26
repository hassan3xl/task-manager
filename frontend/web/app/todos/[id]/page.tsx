import {
  HydrationBoundary,
  QueryClient,
  dehydrate,
} from "@tanstack/react-query";
import { getAccessToken } from "@/lib/actions/auth.actions";
import { getTodoAction } from "@/lib/actions/todo.actions";
import { redirect } from "next/navigation";
import { TodoKanbanView } from "@/components/TodoKanbanView";
import { AppShell } from "@/components/layout/AppShell";

export default async function TodoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const token = await getAccessToken();

  if (!token) {
    redirect("/");
  }

  const resolvedParams = await params;
  const todoId = resolvedParams.id;
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["todo", todoId],
    queryFn: async () => {
      try {
        return await getTodoAction(todoId);
      } catch (err: any) {
        if (err.message === "Unauthorized") {
          return null;
        }
        throw err;
      }
    },
  });

  return (
    <AppShell>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <TodoKanbanView todoId={todoId} />
      </HydrationBoundary>
    </AppShell>
  );
}
