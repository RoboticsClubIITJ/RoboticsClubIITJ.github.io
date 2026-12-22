'use client';
import { MotionConfig } from 'framer-motion';

/** Makes every framer-motion animation respect the visitor's reduced-motion setting. */
export function MotionPreference({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
