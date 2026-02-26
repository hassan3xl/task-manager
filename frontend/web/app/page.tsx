import {
  HydrationBoundary,
  QueryClient,
  dehydrate,
} from "@tanstack/react-query";
import { getAccessToken } from "@/lib/actions/auth.actions";
import { fetchTodosAction } from "@/lib/actions/todo.actions";
import { AuthScreen } from "@/components/AuthScreen";
import { TodoList } from "@/components/TodoList";
import { AppShell } from "@/components/layout/AppShell";

export default async function Home() {
  const token = await getAccessToken();

  if (!token) {
    return <AuthScreen />;
  }

  const queryClient = new QueryClient();

  // Prefetch data on the server
  await queryClient.prefetchQuery({
    queryKey: ["todos"],
    queryFn: async () => {
      try {
        return await fetchTodosAction();
      } catch (err: any) {
        if (err.message === "Unauthorized") {
          return []; // This will be handled on the client if hydration executes with unauthorized error
        }
        throw err;
      }
    },
  });

  return (
    <AppShell>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <TodoList />
      </HydrationBoundary>
    </AppShell>
  );
}
