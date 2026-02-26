"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CheckSquare, StickyNote, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

export const navigationLinks = [
  { name: "Todos", href: "/", icon: CheckSquare },
  { name: "Notes", href: "/notes", icon: StickyNote },
  { name: "Editor", href: "/editor", icon: FileText },
];

export function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <div
      className={cn(
        "pb-12 w-64 border-r bg-zinc-50/50 dark:bg-zinc-950/50 hidden md:flex flex-col",
        className,
      )}
    >
      <div className="space-y-4 py-4 w-full">
        <div className="px-3 py-2">
          <h2 className="mb-6 px-4 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Workn
          </h2>
          <div className="space-y-1">
            {navigationLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800",
                  pathname === item.href
                    ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
                    : "text-zinc-500 dark:text-zinc-400",
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
