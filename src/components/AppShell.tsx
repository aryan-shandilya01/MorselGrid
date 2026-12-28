"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import RoleSwitcher from "./RoleSwitcher";
import ToastHost from "./ToastHost";

/**
 * Client shell: hydrates the Zustand store from the backend once, then keeps
 * the persistent floating role switcher + toast host mounted across every route.
 */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const bootstrap = useStore((s) => s.bootstrap);
  const bootstrapped = useStore((s) => s.bootstrapped);

  useEffect(() => {
    if (!bootstrapped) void bootstrap();
  }, [bootstrap, bootstrapped]);

  // Liveness: the KDS / rider portals mutate the DB directly, so every portal
  // quietly re-syncs its identity + catalog view on a slow poll.
  useEffect(() => {
    const interval = setInterval(() => {
      const state = useStore.getState();
      if (state.bootstrapped) void state.refreshUser();
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {children}
      <RoleSwitcher />
      <ToastHost />
    </>
  );
}
