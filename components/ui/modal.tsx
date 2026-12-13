"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Accessible name for the dialog. */
  label: string;
  children: ReactNode;
  /** "sheet" rises from the bottom and fills most of the screen; "center" is a smaller card. */
  variant?: "sheet" | "center";
  /** Extra classes for the panel (width etc.). */
  className?: string;
};

/** Open modals, innermost last: only the top one answers Escape and Tab. */
const stack: string[] = [];

/** Locks page scroll while any modal is open; counts nested modals. */
let lockCount = 0;
function lockScroll() {
  lockCount += 1;
  if (lockCount === 1) {
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.overflow = "hidden";
    document.documentElement.style.paddingRight = gap ? `${gap}px` : "";
  }
}
function unlockScroll() {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) {
    document.documentElement.style.overflow = "";
    document.documentElement.style.paddingRight = "";
  }
}

export function CloseButton({ onClick, label = "Close" }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="icon-btn">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
        <path d="M6 6l12 12M18 6 6 18" />
      </svg>
    </button>
  );
}

export function Modal({ open, onClose, label, children, variant = "sheet", className = "" }: Props) {
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    lockScroll();
    stack.push(titleId);
    const onKey = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== titleId) return;
      if (e.key === "Escape") {
        onClose();
      }
      // Keep Tab inside the dialog.
      if (e.key === "Tab" && panelRef.current) {
        const nodes = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), iframe, input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    const id = requestAnimationFrame(() => panelRef.current?.focus());
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("keydown", onKey);
      const at = stack.lastIndexOf(titleId);
      if (at >= 0) stack.splice(at, 1);
      unlockScroll();
      returnFocus.current?.focus?.();
    };
  }, [open, onClose, titleId]);

  if (typeof document === "undefined") return null;

  const sheet = variant === "sheet";

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[150] flex items-end justify-center sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
        >
          <button
            type="button"
            aria-label="Close"
            tabIndex={-1}
            className="absolute inset-0 h-full w-full cursor-default bg-black/80"
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            aria-describedby={titleId}
            tabIndex={-1}
            className={`relative z-10 w-full overflow-y-auto overscroll-contain bg-surface outline-none ${
              sheet
                ? "h-[94dvh] rounded-t-3xl sm:h-[90dvh] sm:max-w-5xl sm:rounded-3xl"
                : "max-h-[90dvh] rounded-t-3xl sm:max-w-3xl sm:rounded-3xl"
            } ${className}`}
            initial={reduce ? false : { y: 48, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { y: 32, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
          >
            <span id={titleId} className="sr-only">
              {label}
            </span>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
