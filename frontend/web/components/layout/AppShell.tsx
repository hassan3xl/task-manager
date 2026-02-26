import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";
import { getSessionUser } from "@/lib/actions/auth.actions";

export async function AppShell({
  children,
  hideSidebar = false,
}: {
  children: React.ReactNode;
  hideSidebar?: boolean;
}) {
  const user = await getSessionUser();

  return (
    <div className="flex bg-white dark:bg-zinc-950 w-full min-h-screen">
      {!hideSidebar && <Sidebar />}
      <div className="flex flex-col flex-1 w-full min-w-0 transition-all">
        <Navbar user={user} />
        <main className="flex-1 overflow-x-hidden p-6 w-full max-w-7xl mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
