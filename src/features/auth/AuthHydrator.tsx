import type { ReactNode } from "react";
import { useAuthBootstrap } from "@/features/auth/useAuth";

export function AuthHydrator({ children }: { children: ReactNode }) {
  useAuthBootstrap();
  return <>{children}</>;
}
