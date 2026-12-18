import { useQuery } from "@tanstack/react-query";
import { Redirect } from "expo-router";
import type { ReactNode } from "react";
import { api } from "../api/endpoints";
import type { Role } from "../api/types";
import { allows } from "../api/preview";
import { Failure, Loading } from "./ui";

export function AccessGate({ role, children }: { role: Role; children: ReactNode }) {
  const me = useQuery({ queryKey: ["me"], queryFn: api.me, refetchOnMount: "always" });
  if (me.error) return <Failure error={me.error} />;
  if (!me.data || (me.isFetching && !me.isFetchedAfterMount)) return <Loading />;
  if (!allows(me.data, role)) return <Redirect href="/profile" />;
  return children;
}
