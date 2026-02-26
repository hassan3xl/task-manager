import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoaderProps {
  className?: string;
  size?: number;
  text?: string;
  fullScreen?: boolean;
}

export function Loader({
  className,
  size = 24,
  text,
  fullScreen = false,
}: LoaderProps) {
  const content = (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3",
        className,
      )}
    >
      <Loader2 className="animate-spin text-zinc-500" size={size} />
      {text && (
        <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium animate-pulse">
          {text}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="w-full flex justify-center py-24 min-h-[50vh] items-center">
        {content}
      </div>
    );
  }

  return content;
}
