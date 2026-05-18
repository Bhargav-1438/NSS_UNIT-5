import React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

/**
 * Reusable confirmation dialog.
 * Props:
 *   open: boolean
 *   onClose: () => void
 *   onConfirm: () => void
 *   title: string
 *   message: string
 *   confirmLabel?: string  (default "Confirm")
 *   danger?: boolean       (default true — red confirm button)
 *   warning?: string       (optional secondary warning line)
 */
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  danger = true,
  warning,
}) {
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="sm:max-w-sm mx-4 p-0 overflow-hidden rounded-2xl">
        <div className="p-6 space-y-4">
          {/* Icon + Title */}
          <div className="flex items-start gap-3">
            <div className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center ${danger ? "bg-red-50" : "bg-amber-50"}`}>
              <AlertTriangle className={`w-5 h-5 ${danger ? "text-red-500" : "text-amber-500"}`} />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 text-base leading-snug">{title}</h3>
              <p className="text-sm text-slate-500 mt-1 leading-relaxed">{message}</p>
              {warning && (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
                  ⚠ {warning}
                </p>
              )}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-2 pt-1">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              className={`flex-1 text-white font-medium ${danger ? "bg-red-500 hover:bg-red-600" : ""}`}
              style={!danger ? { background: "#2D2D8E" } : {}}
              onClick={() => { onConfirm(); onClose(); }}
            >
              {confirmLabel}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}