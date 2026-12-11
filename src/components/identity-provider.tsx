"use client";
import { createContext, useContext } from "react";
import type { Identity } from "@/lib/roles";

const IdentityContext = createContext<Identity | null>(null);
export function IdentityProvider({ value, children }: { value: Identity; children: React.ReactNode }) {
  return <IdentityContext.Provider value={value}>{children}</IdentityContext.Provider>;
}
export function useIdentity() {
  const value = useContext(IdentityContext);
  if (!value) throw new Error("Workspace identity is missing.");
  return value;
}
