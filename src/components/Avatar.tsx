import { UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

export function CharAvatar({ src, name, className }: { src?: string; name: string; className?: string }) {
  return src ? (
    <img src={src} alt={name} className={cn("object-cover", className)} />
  ) : (
    <div className={cn("grid place-items-center bg-secondary text-secondary-foreground", className)}>
      <UserRound className="size-1/3 opacity-60" />
    </div>
  );
}
