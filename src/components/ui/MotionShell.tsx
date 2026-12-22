import type { ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';

interface MotionShellProps {
  children: ReactNode;
}

export function MotionShell({ children }: MotionShellProps) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
