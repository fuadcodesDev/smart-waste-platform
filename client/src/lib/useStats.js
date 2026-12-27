"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";

export function useStats(path) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        setData(await apiFetch(path));
      } catch (error) {
        toast.error(error.message);
      }

      setLoading(false);
    }

    loadStats();
  }, [path]);

  return { data, loading };
}