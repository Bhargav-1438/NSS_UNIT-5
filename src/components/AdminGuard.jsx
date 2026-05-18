import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";

export default function AdminGuard({ children }) {
  const navigate = useNavigate();
  const { role, isLoadingAuth } = useAuth();

  useEffect(() => {
    if (!isLoadingAuth && role !== "admin") {
      navigate("/Portal");
    }
  }, [navigate, role, isLoadingAuth]);

  if (isLoadingAuth || role !== "admin") return null;
  return children;
}