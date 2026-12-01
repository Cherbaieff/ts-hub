import type { ReactNode } from "react";
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockLine,
} from "@/components/ui/code-block";

const STRING_TOKEN = /"(?:\\.|[^"\\])*"/g;

function highlightLine(line: string, lineKey: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let tokenIndex = 0;
  let match: RegExpExecArray | null;

  STRING_TOKEN.lastIndex = 0;
  while ((match = STRING_TOKEN.exec(line))) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    parts.push(
      <span
        key={`${lineKey}-${tokenIndex++}`}
        className="text-emerald-600 dark:text-emerald-400"
      >
        {match[0]}
      </span>,
    );
    lastIndex = STRING_TOKEN.lastIndex;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }

  return parts;
}

type BaseJsonCodeBlockProps = {
  value: unknown;
  maxLines?: number;
  className?: string;
};

export function BaseJsonCodeBlock({
  value,
  maxLines,
  className,
}: BaseJsonCodeBlockProps) {
  const formatted = JSON.stringify(value, null, 2) ?? "";
  const allLines = formatted.split("\n");
  const isTruncated = maxLines !== undefined && allLines.length > maxLines;
  const lines = isTruncated ? allLines.slice(0, maxLines) : allLines;

  return (
    <CodeBlock size="sm" className={className}>
      <CodeBlockContent lineNumbers wrap>
        {lines.map((line, index) => (
          <CodeBlockLine key={index}>
            {highlightLine(line, String(index))}
          </CodeBlockLine>
        ))}
        {isTruncated && <CodeBlockLine>{"…"}</CodeBlockLine>}
      </CodeBlockContent>
    </CodeBlock>
  );
}
