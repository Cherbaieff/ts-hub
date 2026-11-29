import { useEffect, useMemo, useRef, useState } from "react";
import { unfoldAll } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { ChevronsDownUp, ChevronsUpDown, Copy, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { createEditorExtensions } from "./createEditorExtensions";
import { foldNestedKeys } from "./foldNestedKeys";
import { countLeafStrings, formatByteSize } from "./jsonStats";

type BaseJsonViewerProps = {
  data: Record<string, unknown> | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  namespace: string;
  locale: string;
  className?: string;
};

export function BaseJsonViewer({
  data,
  isLoading,
  isError,
  onRetry,
  namespace,
  locale,
  className,
}: BaseJsonViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const formattedJson = useMemo(
    () => JSON.stringify(data ?? {}, null, 2),
    [data],
  );
  const keyCount = useMemo(() => countLeafStrings(data ?? {}), [data]);
  const sizeLabel = useMemo(
    () => formatByteSize(formattedJson),
    [formattedJson],
  );

  const isEmpty =
    !isLoading && !isError && Object.keys(data ?? {}).length === 0;
  const showEditor = !isLoading && !isError;

  useEffect(() => {
    if (!showEditor || !containerRef.current || viewRef.current) return;

    const view = new EditorView({
      state: EditorState.create({
        doc: formattedJson,
        extensions: createEditorExtensions(),
      }),
      parent: containerRef.current,
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showEditor]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;

    const current = view.state.doc.toString();
    if (current === formattedJson) return;

    view.dispatch({
      changes: { from: 0, to: current.length, insert: formattedJson },
    });
    setIsCollapsed(false);
  }, [formattedJson]);

  const handleToggleFold = () => {
    const view = viewRef.current;
    if (!view) return;

    if (isCollapsed) {
      unfoldAll(view);
      setIsCollapsed(false);
    } else {
      const didFold = foldNestedKeys(view);
      setIsCollapsed(didFold);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(formattedJson);
    toast.success("Copied");
  };

  const baseName = namespace.replace(/\.json$/i, "");
  const headerLabel = `${baseName}.${locale}.json · whole file · ${keyCount} key${
    keyCount === 1 ? "" : "s"
  } · ${sizeLabel}`;

  return (
    <div
      className={cn(
        "flex h-full min-h-80 flex-col overflow-hidden rounded-lg border border-border bg-card",
        className,
      )}
    >
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-card-header px-4 py-2 text-xs text-card-header-foreground">
        <span className="truncate font-mono">{headerLabel}</span>
        <TooltipProvider>
          <div className="flex shrink-0 items-center gap-1">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={isCollapsed ? "Expand all" : "Collapse all"}
                    onClick={handleToggleFold}
                    disabled={!showEditor}
                  >
                    {isCollapsed ? <ChevronsUpDown /> : <ChevronsDownUp />}
                  </Button>
                }
              />
              <TooltipContent>
                {isCollapsed ? "Expand all" : "Collapse all"}
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Copy JSON"
                    onClick={handleCopy}
                    disabled={!showEditor}
                  >
                    <Copy />
                  </Button>
                }
              />
              <TooltipContent>Copy JSON</TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>
      </div>

      <div className="min-h-0 flex-1">
        {isLoading && (
          <div className="flex h-full flex-col gap-2 p-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <Skeleton
                key={index}
                className="h-4"
                style={{ width: `${70 - index * 4}%` }}
              />
            ))}
          </div>
        )}

        {isError && (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
            <p className="text-sm text-muted-foreground">
              Couldn&apos;t load the JSON preview for this file.
            </p>
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              <RotateCcw />
              Retry
            </Button>
          </div>
        )}

        {showEditor && (
          <div className="flex h-full flex-col">
            {isEmpty && (
              <p className="shrink-0 px-4 pt-2 text-xs text-muted-foreground-subtle">
                No {locale} values in this file yet
              </p>
            )}
            <div ref={containerRef} className="min-h-0 flex-1" />
          </div>
        )}
      </div>
    </div>
  );
}
