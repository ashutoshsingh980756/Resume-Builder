"use client";

import { useState } from "react";
import { ArrowRight, Check, Palette, Upload } from "lucide-react";
import { ActionLink } from "@/components/ui/Action";
import { authPath } from "@/features/auth/auth-paths";
import { catalog, type TemplateId } from "@/features/resume/catalog";
import { defaults } from "@/features/resume/design";
import type { Accent } from "@/features/resume/accents";
import ScaledSample from "@/features/resume/components/ScaledSample";
import ResumeViewer from "@/features/resume/components/ResumeViewer";
import TemplateThumbnail from "@/features/resume/library/TemplateThumbnail";
import { resumeMockData } from "@/features/resume/sample";

const colors = { Teal: "#126d72", Blue: "#195cba", Navy: "#193454", Plum: "#682c5b", Rust: "#a94d3d", Forest: "#115740" };

export default function HeroSection({ signedIn }: { signedIn: boolean }) {
  const [template, choose] = useState<TemplateId>("modern");
  const [accent, tint] = useState<Accent>("Teal");
  const destination = (path: string) => signedIn ? path : authPath("/login", path);
  return (
    <section className="page-width grid items-center gap-8 py-9 lg:grid-cols-[.94fr_1.06fr] lg:gap-12 lg:py-14">
      <div className="text-center lg:text-left">
        <h1 className="text-[clamp(2rem,5vw,4rem)] leading-[1.09] font-bold tracking-[-.045em]">
          Build a résumé<br />for <span className="text-teal">your next job.</span>
        </h1>
        <p className="mx-auto my-5 max-w-md leading-relaxed text-muted sm:text-lg lg:mx-0">
          Start with a template or import your résumé. Tailor a copy for each role and track your applications in one place.
        </p>
        <div className="flex flex-wrap justify-center gap-2 max-sm:[&>a]:px-2 max-sm:[&>a]:text-xs lg:justify-start">
          <ActionLink href="/templates">Create a résumé <ArrowRight size={17} aria-hidden /></ActionLink>
          <ActionLink variant="secondary" href={destination("/upload")}><Upload size={16} aria-hidden />Import a résumé</ActionLink>
        </div>
        <p className="mt-4 flex flex-wrap justify-center gap-x-2 gap-y-1 text-xs sm:gap-x-4 sm:text-sm text-muted lg:justify-start">
          {["8 templates", "PDF and Word downloads"].map(t => <span key={t} className="flex items-center gap-1"><Check size={16} className="text-teal" aria-hidden />{t}</span>)}
        </p>
      </div>
      <div className="mx-auto w-full max-w-xl min-w-0 overflow-hidden rounded-2xl border border-line shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-1 border-b border-line px-2 py-2 text-xs sm:text-sm font-semibold">
          <span className="flex items-center gap-2"><Palette size={17} className="text-teal" aria-hidden />Live preview</span>
          <ActionLink className="bg-brand-soft px-2 text-brand-hover max-sm:text-xs" variant="quiet" prefetch={false}
            href={destination(`/resumes/new?template=${template}&accent=${accent}`)}>Use this design <ArrowRight size={16} aria-hidden /></ActionLink>
        </div>
        <div className="flex flex-col-reverse sm:flex-row">
          <div className="flex shrink-0 flex-col justify-center gap-2 bg-canvas p-2 sm:w-28">
            <div role="group" aria-label="Layout" className="flex flex-wrap justify-center sm:flex-col">
              {(["modern","classic","creative"] as const).map(id => (
                <button key={id} aria-pressed={id === template} onClick={() => choose(id)}
                  className="flex min-h-11 flex-col items-center justify-center gap-2 rounded-lg border border-transparent px-2 py-2 text-xs font-medium hover:bg-mint aria-pressed:border-teal aria-pressed:bg-mint aria-pressed:text-teal">
                  <span className="hidden h-16 sm:block"><TemplateThumbnail template={id} /></span>{catalog[id].name}
                </button>
              ))}
            </div>
            <div role="group" aria-label="Heading color" className="flex flex-wrap justify-center">
              {Object.entries(colors).map(([name, color]) => (
                <button key={name} title={name} aria-label={name} aria-pressed={name === accent}
                  onClick={() => tint(name as Accent)} className="grid size-10 place-items-center rounded-full sm:size-8">
                  <span style={{ background: color }} className="grid size-6 place-items-center rounded-full text-white">
                    {name === accent && <Check size={16} aria-hidden />}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="grid min-w-0 flex-1 grid-cols-1 place-items-center bg-mint p-4 sm:p-6">
            <div className="w-full max-w-[340px]">
              <ScaledSample>
                <ResumeViewer template={template} data={{ ...resumeMockData, design: { ...defaults, accent } }} />
              </ScaledSample>
            </div>
            <span className="sr-only" role="status">{catalog[template].name} template with {accent} headings</span>
          </div>
        </div>
      </div>
    </section>
  );
}
