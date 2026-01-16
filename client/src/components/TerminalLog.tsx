import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Terminal } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
}

interface TerminalLogProps {
  logs: LogEntry[];
}

export function TerminalLog({ logs }: TerminalLogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto-scroll to bottom
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="h-full flex flex-col font-mono text-sm border border-primary/30 bg-black/90 relative">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2 bg-primary/10 border-b border-primary/20">
        <Terminal className="w-4 h-4 text-primary" />
        <span className="uppercase tracking-wider text-xs font-bold text-primary/80">System Output</span>
        <div className="ml-auto flex gap-1">
          <div className="w-2 h-2 rounded-full bg-red-500/50" />
          <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
          <div className="w-2 h-2 rounded-full bg-green-500/50" />
        </div>
      </div>

      {/* Log Area */}
      <div 
        ref={scrollRef}
        className="flex-1 p-4 overflow-y-auto font-mono space-y-1 h-[300px] sm:h-auto"
      >
        {logs.length === 0 && (
          <div className="text-muted-foreground italic opacity-50">
            &gt; Waiting for input...
          </div>
        )}
        
        {logs.map((log) => (
          <div key={log.id} className="flex gap-2 animate-in fade-in slide-in-from-left-2 duration-300">
            <span className="text-muted-foreground shrink-0 select-none">[{log.timestamp}]</span>
            <span className={cn(
              "break-all",
              log.type === "info" && "text-primary/80",
              log.type === "success" && "text-green-400 font-bold",
              log.type === "warning" && "text-yellow-400",
              log.type === "error" && "text-red-500 font-bold bg-red-950/30 px-1"
            )}>
              {log.type === "info" && "> "}
              {log.type === "success" && "✓ "}
              {log.type === "warning" && "⚠ "}
              {log.type === "error" && "✖ "}
              {log.message}
            </span>
          </div>
        ))}
        {/* Blinking cursor at end */}
        <div className="w-2 h-4 bg-primary/50 animate-pulse mt-1" />
      </div>
    </div>
  );
}
