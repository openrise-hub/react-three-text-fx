import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog";
import { Maximize2, X } from "lucide-react";
import { TextEffectCanvas } from "@/components/playground/TextEffectCanvas";
import type { PlaygroundState } from "@/lib/presets";

export type FullscreenPreviewDialogProps = {
  state: PlaygroundState;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function FullscreenPreviewDialog({
  state,
  open,
  onOpenChange,
}: FullscreenPreviewDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => onOpenChange(next)}>
      <DialogTrigger className="brutal-press inline-flex min-h-[44px] cursor-pointer items-center gap-2 border-2 border-[#000000] bg-[var(--primary)] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]">
        <Maximize2 className="h-4 w-4" aria-hidden="true" />
        Fullscreen
      </DialogTrigger>
      <DialogBackdrop />
      <DialogContent className="grid h-[90vh] w-[92vw] max-w-6xl grid-rows-[auto_minmax(0,1fr)] overflow-hidden border-2 border-[var(--border)] bg-[var(--card)] text-[var(--card-foreground)] shadow-[var(--shadow-lg)]">
        <div className="flex items-center justify-between gap-4 border-b-2 border-[#000000] bg-[var(--primary)] px-4 py-3 text-[var(--primary-foreground)]">
          <div>
            <DialogTitle className="font-[var(--font-head)] text-base uppercase">
              Fullscreen preview
            </DialogTitle>
            <DialogDescription className="text-xs font-semibold uppercase opacity-85">
              {state.effect} effect · {state.text.trim() || "TEXT FX"}
            </DialogDescription>
          </div>
          <DialogClose
            aria-label="Close fullscreen preview"
            className="brutal-press inline-flex h-11 w-11 cursor-pointer items-center justify-center border-2 border-[#000000] bg-[#ffffff] text-[#000000] hover:bg-[#f4f4f0]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </DialogClose>
        </div>
        <div className="min-h-0 w-full">
          {open ? <TextEffectCanvas state={state} cameraZ={620} className="h-full w-full" /> : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
