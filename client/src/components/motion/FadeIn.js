"use client";

import { motion, MotionConfig } from "motion/react";

// Fades a block in and moves it up a little when it scrolls into view
export default function FadeIn({ children, delay = 0, className = "" }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={className}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, delay }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}