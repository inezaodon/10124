"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Fades and lifts its children into place the first time they scroll into view.
 * Always renders the same element on server and client; <MotionProvider> turns the
 * lift into a plain fade for people who ask for reduced motion.
 */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
