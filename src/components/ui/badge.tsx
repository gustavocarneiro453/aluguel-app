import { cn } from "@/lib/utils";

type Tone = "success" | "warning" | "danger" | "neutral";

const tones: Record<Tone, string> = {
  success:
    "bg-accent text-accent-foreground ring-primary/25 dark:bg-accent dark:text-accent-foreground",
  warning:
    "bg-muted text-foreground ring-chart-4/35 dark:bg-muted dark:text-foreground",
  danger:
    "bg-destructive/15 text-destructive ring-destructive/35 dark:bg-destructive/20",
  neutral: "bg-muted text-muted-foreground ring-border",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
