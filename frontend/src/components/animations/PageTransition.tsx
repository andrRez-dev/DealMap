import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

type PageTransitionProps = {
  children: ReactNode;
  duration?: number;
};

export default function PageTransition({
  children,
  duration = 0.25,
}: PageTransitionProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="h-full w-full min-w-0"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        transition: {
          duration: reduceMotion ? 0 : 0.15,
          ease: "easeIn",
        },
      }}
      transition={{
        duration: reduceMotion ? 0 : duration,
        ease: "easeOut",
      }}
    >
      {children}
    </motion.div>
  );
}