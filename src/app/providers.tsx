import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/app/ThemeProvider";
import { ToastProvider } from "@/components/ui/Toast";
import { AuthHydrator } from "@/features/auth/AuthHydrator";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <AuthHydrator>{children}</AuthHydrator>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
