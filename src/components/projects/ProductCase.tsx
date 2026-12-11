import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Project } from "@/lib/projects";
import { ProductShot } from "./ProductShot";

export type Scene = {
  title: string;
  intro: string;
  images: [name: string, alt: string, focus: number][];
  notes: [label: string, body: string][];
};

export function ProductCase({ project, scenes, coverAlt, coverFocus = 50, children }: {
  project: Project;
  scenes: Scene[];
  coverAlt: string;
  coverFocus?: number;
  children?: ReactNode;
}) {
  return (
    <article className="mx-auto max-w-[1080px] px-5 pt-8 pb-28 sm:px-10 sm:pt-32 sm:pb-24">
      <Link className="inline-flex items-center gap-2 text-sm text-muted hover:text-accent" href="/#projects"><ArrowLeft size={16}/>项目经历</Link>
      <header className="mt-8 mb-9">
        <h1 className="text-5xl font-semibold tracking-[-0.05em] sm:text-7xl">{project.title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted sm:text-xl">{project.subtitle}</p>
      </header>
      <div className="bg-gradient-to-br from-[#e6f2ff] to-[#bdcde9] p-[4%] dark:from-[#27354b] dark:to-[#182132]">
        <ProductShot slug={project.slug} name="cover" alt={coverAlt} focus={coverFocus}/>
      </div>
      <section className="grid gap-5 py-14 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-8 sm:py-20">
        <h2 className="text-2xl font-semibold">项目背景</h2>
        <div className="space-y-3 text-[17px] leading-8 text-muted">{project.content.trim().split(/\n\s*\n/).map(line=><p key={line}>{line}</p>)}</div>
      </section>
      {scenes.map(({title,intro,images:[[name,alt,focus], ...extras],notes}, index)=>(
        <section key={title} className="border-t border-line py-12 sm:py-16">
          <h2 className="flex items-baseline gap-3 text-[22px] font-semibold leading-snug tracking-tight sm:gap-5 sm:text-[34px]">
            <span className="shrink-0 tabular-nums text-[#66717f] dark:text-[#a4afbd]">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span>{title}</span>
          </h2>
          <p className="mt-4 mb-7 text-base leading-8 text-muted sm:text-lg">{intro}</p>
          <ProductShot slug={project.slug} name={name} alt={alt} focus={focus}/>
          <div className="mt-6 grid gap-5 md:grid-cols-2 md:gap-10">
            {notes.map(([label,body],j)=><div key={label}>
              <h3 className="font-semibold"><span className="mr-2 text-accent">{j===0?"①":"②"}</span>{label}</h3>
              <p className="mt-2 text-[15px] leading-7 text-muted">{body}</p>
            </div>)}
          </div>
          {extras.map(([name,alt,focus])=><details key={name} className="mt-5">
            <summary className="mb-4 cursor-pointer text-sm leading-6 text-accent">{alt}</summary>
            <ProductShot slug={project.slug} name={name} alt={alt} focus={focus}/>
          </details>)}
        </section>
      ))}
      {children}
      <Link href="/#projects" className="inline-flex items-center gap-2 text-accent"><ArrowLeft size={17}/>返回项目经历</Link>
    </article>
  );
}
