import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function KeyExample({ text, keyValue }: { text: string; keyValue: string }) {
  return (
    <div className="rounded-lg border border-border bg-secondary px-2.5 py-2 font-mono text-xs">
      {text}
      <span className="text-muted-foreground">{"  → key: "}</span>
      <span className="text-placeholder-chip-foreground">{keyValue}</span>
    </div>
  );
}

export function KeyPathHelpTooltip() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger
          render={
            <span className="inline-flex size-4 shrink-0 cursor-help items-center justify-center rounded-full bg-help-chip text-[10px] font-semibold text-help-chip-foreground">
              ?
            </span>
          }
        />
        <TooltipContent
          className="flex w-[26rem] max-w-none flex-col items-stretch gap-2 bg-background p-4 text-left text-foreground"
          arrowClassName="bg-background fill-background"
        >
          <span className="font-semibold text-foreground">
            What is a key?
          </span>
          <span>
            The key is the translation&apos;s ID. The app asks for the text
            by this ID.
          </span>

          <span>
            <strong className="text-foreground">On:</strong> the key is the
            English text itself. This is how most keys in DCR UI look.
          </span>
          <KeyExample
            text="Add a Teaching Guide"
            keyValue="Add a Teaching Guide"
          />

          <span>
            <strong className="text-foreground">Off:</strong> you type a
            short code name for the key yourself. Use it for long texts, or
            to group related texts by section (segments are separated
            by&nbsp;<span className="text-sm font-semibold">›</span>).
          </span>
          <div className="rounded-lg border border-border bg-secondary px-2.5 py-2 font-mono text-xs">
            <div>
              <span className="text-muted-foreground">You type the key: </span>
              <span className="text-placeholder-chip-foreground">
                validation › addTeachingGuide › existingTeachingGuide
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">English text: </span>
              There is already a Theme scheduled for this day.
            </div>
          </div>
          <span className="text-muted-foreground">
            The app asks for{" "}
            <code className="rounded-md bg-muted px-1 font-mono text-foreground">
              validation.addTeachingGuide.existingTeachingGuide
            </code>
            , and the user sees the English or Spanish text.
          </span>

          <span className="text-muted-foreground">
            The key is set once and cannot be renamed later. Editing the
            English text afterwards does not change it. Formatting (bold,
            links) is not part of the key.
          </span>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
