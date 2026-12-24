"use client";

import { useEffect, useState } from "react";
import type { Snapshot } from "./selection";
import Published from "./Published";

export default function PrivateView() {
  const [data, setData] = useState<Snapshot | null>();
  useEffect(() => {
    let controller: AbortController;
    function load() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      setData(undefined);
      const token = location.hash.slice(1);
      if (!token) return setData(null);
      fetch("/api/shared", { method: "POST", body: JSON.stringify({ token }), signal,
        credentials: "omit", cache: "no-store", headers: { "Content-Type": "application/json" } })
        .then(response => response.ok ? response.json() : null)
        .then(value => { if (!signal.aborted) setData(value); })
        .catch(() => { if (!signal.aborted) setData(null); });
    }
    load();
    window.addEventListener("hashchange", load);
    window.addEventListener("pageshow", load);
    return () => {
      controller?.abort();
      window.removeEventListener("hashchange", load);
      window.removeEventListener("pageshow", load);
    };
  }, []);
  if (!data) return <p role="status" className="page-width py-12">
    {data === undefined ? "Opening résumé…" : "This link is unavailable or has been revoked."}
  </p>;
  return <Published kind="private" snapshot={data} />;
}
