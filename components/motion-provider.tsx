"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/** Respect the visitor's reduced-motion setting everywhere: transforms are skipped, fades stay. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
