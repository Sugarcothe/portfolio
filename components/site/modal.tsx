"use client";

import { useEffect, useRef, type ReactNode } from "react";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Extra classes for the <dialog>, e.g. "palette" or "sheet" for its placement. */
  className?: string;
  labelledBy?: string;
  label?: string;
};

/**
 * A native modal <dialog>: focus trapping, Escape, the top layer and focus
 * return come from the browser. Clicking the backdrop closes it.
 */
export function Modal({ open, onClose, children, className = "", labelledBy, label }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedOnBackdrop = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`modal ${className}`}
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : label}
      onClose={onClose}
      onPointerDown={(event) => {
        // Only a press that starts and ends on the backdrop closes the dialog,
        // so selecting text inside and releasing outside does not.
        pressedOnBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (pressedOnBackdrop.current && event.target === event.currentTarget) onClose();
        pressedOnBackdrop.current = false;
      }}
    >
      {children}
    </dialog>
  );
}
