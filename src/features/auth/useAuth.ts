import { useCallback, useEffect, useState } from "react";
import {
  getSessionUser,
  login as loginService,
  logout as logoutService,
  signup as signupService,
} from "@/services/authService";
import { useAuthStore } from "@/store/authStore";
import type { LoginInput, SignupInput } from "@/types/inputs";
import type { User } from "@/types/models";

export function useAuth() {
  const user = useAuthStore((state) => state.user);
  const role = useAuthStore((state) => state.role);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const setUser = useAuthStore((state) => state.setUser);
  const clear = useAuthStore((state) => state.clear);
  const [pending, setPending] = useState(false);

  const login = useCallback(
    async (input: LoginInput): Promise<User> => {
      setPending(true);
      try {
        const nextUser = await loginService(input);
        setUser(nextUser);
        return nextUser;
      } finally {
        setPending(false);
      }
    },
    [setUser],
  );

  const signup = useCallback(
    async (input: SignupInput): Promise<User> => {
      setPending(true);
      try {
        const nextUser = await signupService(input);
        setUser(nextUser);
        return nextUser;
      } finally {
        setPending(false);
      }
    },
    [setUser],
  );

  const logout = useCallback(async (): Promise<void> => {
    setPending(true);
    try {
      await logoutService();
      clear();
    } finally {
      setPending(false);
    }
  }, [clear]);

  return { user, role, isHydrated, pending, login, signup, logout };
}

/** Loads the persisted mock session into the auth store once per app boot. */
export function useAuthBootstrap(): void {
  const setUser = useAuthStore((state) => state.setUser);
  const setHydrated = useAuthStore((state) => state.setHydrated);

  useEffect(() => {
    let active = true;
    getSessionUser()
      .then((user) => {
        if (!active) return;
        setUser(user);
        setHydrated(true);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, [setHydrated, setUser]);
}
