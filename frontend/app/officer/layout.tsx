import React from "react";
import { RoleGuard } from "@/components/RoleGuard";

export default function OfficerLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={["OFFICER", "ADMIN", "SUPER_ADMIN"]}>{children}</RoleGuard>;
}
