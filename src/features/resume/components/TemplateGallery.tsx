"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { ActionLink, Button } from "@/components/ui/Action";
import { authPath } from "@/features/auth/auth-paths";
import { catalog, isTemplate, templateIds, type TemplateId } from "../catalog";
import TemplatePreview from "./TemplatePreview";

const filters = ["All", ...new Set(templateIds.map(id => catalog[id].category)), "Favorites"];

export default function TemplateGallery({ owner }: { owner?: string }) {
  const key = owner ? "templates:user:" + owner : "templates:guest";
  const [active, select] = useState("All");
  const [favorites, update] = useState<TemplateId[]>([]);
  const [temporary, setTemporary] = useState(false);
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(key) ?? "[]");
      update(Array.isArray(stored) ? stored.filter(isTemplate) : []);
    } catch { setTemporary(true); }
  }, [key]);

  function toggle(id: TemplateId) {
    const next = favorites.includes(id) ? favorites.filter(item => item !== id) : [...favorites, id];
    update(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setTemporary(false);
    } catch { setTemporary(true); }
  }

  const visible = templateIds.filter(id => active === "All" || active === catalog[id].category ||
    (active === "Favorites" && favorites.includes(id)));
  return (
    <section className="page-width py-10 sm:py-14">
      <h1 className="page-title">Compare résumé templates</h1>
      <p className="mt-2 text-muted">Compare the same example in {templateIds.length} layouts. Switch anytime without retyping your details.</p>
      <div className="my-5 flex flex-wrap gap-1" role="group" aria-label="Template filters">
        {filters.map(filter => <Button key={filter} variant="quiet" aria-pressed={active === filter}
          className="aria-pressed:bg-mint aria-pressed:text-teal" onClick={() => select(filter)}>{filter}</Button>)}
      </div>
      <p className="text-sm text-muted" role="status">
        {visible.length} of {templateIds.length} templates · {temporary ? "Storage unavailable. Favorites last until you leave this page." :
          owner ? "Favorites saved on this device for your account." : "Guest favorites are saved on this device only."}
      </p>
      {!visible.length && <div className="my-6 rounded-2xl bg-mint p-6">
        <h2 className="mb-2 text-lg font-semibold">No favorites yet</h2>
        <p>Use the heart beside a layout to add it here.</p>
        <Button className="mt-4" onClick={() => select("All")}>Browse all templates</Button>
      </div>}
      <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map(id => {
          const path = "/resumes/new?template=" + id;
          const href = owner ? path : authPath("/login", path);
          const { name, description } = catalog[id];
          const saved = favorites.includes(id);
          return <article key={id} className="flex min-w-0 flex-col rounded-2xl border border-line bg-surface p-3">
            <TemplatePreview id={id} href={href} />
            <div className="mt-2 flex items-center justify-between pl-1">
              <h2 className="text-lg font-semibold">{name}</h2>
              <Button variant="quiet" aria-label={`Favorite ${name}`} aria-pressed={saved} onClick={() => toggle(id)}>
                <Heart size={19} aria-hidden fill={saved ? "currentColor" : "none"} className={saved ? "text-teal" : ""} />
              </Button>
            </div>
            <p className="mb-4 flex-1 pl-1 text-sm text-muted">{description}</p>
            <ActionLink href={href} prefetch={false}>Use {name}</ActionLink>
          </article>;
        })}
      </div>
    </section>
  );
}
