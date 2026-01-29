// src/components/auth/ProtectedRoute.tsx
import { Navigate } from "react-router-dom";
import type { UserRole } from "@/types";
import { getToken, getUser, getDashboardPathByRole } from "@/lib/auth";

export function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: JSX.Element;
  allowedRoles?: Array<Exclude<UserRole, "guest">>;
}) {
  const token = getToken();
  const user = getUser();

  if (!token || !user) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPathByRole(user.role)} replace />;
  }

  return children;
}
