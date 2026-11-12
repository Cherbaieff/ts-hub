import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

type BaseCopyCodeProps = {
  value: string;
  className?: string;
};

export function BaseCopyCode({ value, className }: BaseCopyCodeProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
        {value}
      </code>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label={copied ? "Copied" : "Copy"}
        onClick={handleCopy}
      >
        {copied ? (
          <Check className="text-emerald-500" />
        ) : (
          <Copy className="text-muted-foreground" />
        )}
      </Button>
    </span>
  );
}
