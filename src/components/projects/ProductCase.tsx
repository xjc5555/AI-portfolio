import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Project } from "@/lib/projects";
import { SceneMedia } from "./SceneMedia";

export type Scene = {
  title: string;
  intro: string;
  images: [name: string, alt: string, focus: number][];
  notes: [label: string, body: string][];
};

export type NextProject = { slug: string; title: string };

export function caseOverviewRows(
  project: Project,
  overview?: [label: string, body: string][],
): [string, string][] {
  if (overview && overview.length > 0) return overview;
  const subtitle = project.subtitle.trim();
  const category = project.category.trim();
  const paragraphs = project.content
    .trim()
    .split(/\n\s*\n/)
    .map((part) => part.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const primary = paragraphs[0] ?? "";
  const rest = paragraphs.slice(1).join(" ");
  return [
    ["场景与痛点", subtitle || primary || category],
    ["核心思路与取舍", primary || subtitle || category],
    ["AI 与交互边界", rest || category || primary || subtitle],
    ["当前状态", [category, rest || primary || subtitle].filter(Boolean).join("。")],
  ];
}

export function CaseSpecList({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="divide-y divide-line border-y border-line">
      {rows.map(([label, body]) => (
        <div key={label} className="grid gap-2 py-4 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-8">
          <dt className="font-semibold">{label}</dt>
          <dd className="leading-7 text-muted">{body}</dd>
        </div>
      ))}
    </dl>
  );
}

export function CaseChapterNav({ chapters }: { chapters: { id: string; title: string }[] }) {
  if (chapters.length === 0) return null;
  return (
    <nav aria-label="章节导览" className="flex flex-wrap gap-2">
      {chapters.map((chapter, index) => (
        <a
          key={chapter.id}
          href={`#${chapter.id}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-3 py-1.5 text-[13px] font-normal leading-5 text-ink transition-colors hover:border-line-hover"
        >
          <span className="font-mono text-muted">{String(index + 1).padStart(2, "0")}</span>
          {chapter.title}
        </a>
      ))}
    </nav>
  );
}

export function CasePager({ nextProject }: { nextProject?: NextProject }) {
  return (
    <nav aria-label="项目切换" className="mt-4 flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
      <Link href="/#projects" className="inline-flex items-center gap-2 text-[15px] font-normal text-accent">
        <ArrowLeft size={17} />
        返回项目经历
      </Link>
      {nextProject ? (
        <Link
          href={`/projects/${nextProject.slug}`}
          className="inline-flex items-center gap-2 text-[15px] font-normal text-accent"
        >
          下一个项目：{nextProject.title}
          <ArrowRight size={17} />
        </Link>
      ) : null}
    </nav>
  );
}

export function ProductCase({
  project,
  scenes,
  coverAlt,
  coverFocus = 50,
  overview,
  extraChapters,
  nextProject,
  children,
}: {
  project: Project;
  scenes: Scene[];
  coverAlt: string;
  coverFocus?: number;
  overview?: [label: string, body: string][];
  extraChapters?: { id: string; title: string }[];
  nextProject?: NextProject;
  children?: ReactNode;
}) {
  const rows = caseOverviewRows(project, overview);
  const chapters = [
    ...scenes.map((scene, index) => ({
      id: `scene-${String(index + 1).padStart(2, "0")}`,
      title: scene.title,
    })),
    ...(extraChapters ?? []),
  ];

  return (
    <article className="mx-auto max-w-[1080px] px-5 pt-8 pb-28 sm:px-10 sm:pt-32 sm:pb-24">
      <Link className="inline-flex items-center gap-2 text-sm text-muted hover:text-accent" href="/#projects">
        <ArrowLeft size={16} />
        项目经历
      </Link>
      <header className="mt-8 mb-9">
        <h1 className="text-5xl font-semibold tracking-[-0.05em] sm:text-7xl">{project.title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted sm:text-xl">{project.subtitle}</p>
      </header>
      <div className="bg-gradient-to-br from-[#e6f2ff] to-[#bdcde9] p-[4%] dark:from-[#27354b] dark:to-[#182132]">
        <SceneMedia slug={project.slug} images={[["cover", coverAlt, coverFocus]]} />
      </div>
      <div className="mt-8">
        <CaseSpecList rows={rows} />
      </div>
      <div className="mt-12 mb-6 sm:mt-16">
        <CaseChapterNav chapters={chapters} />
      </div>
      {scenes.map((scene, index) => {
        const sceneId = `scene-${String(index + 1).padStart(2, "0")}`;
        return (
          <section key={scene.title} id={sceneId} className="scroll-mt-20 border-t border-line py-12 sm:scroll-mt-28 sm:py-16">
            <h2 className="flex items-baseline gap-3 text-[22px] font-semibold leading-snug tracking-tight sm:gap-5 sm:text-[34px]">
              <span className="shrink-0 font-mono tabular-nums text-muted">{String(index + 1).padStart(2, "0")}</span>
              <span>{scene.title}</span>
            </h2>
            <p className="mt-4 mb-7 text-base leading-8 text-muted sm:text-lg">{scene.intro}</p>
            <SceneMedia slug={project.slug} images={scene.images} />
            <div className="mt-6 grid gap-5 md:grid-cols-2 md:gap-10">
              {scene.notes.map(([label, body], noteIndex) => (
                <div key={label}>
                  <h3 className="font-semibold">
                    <span className="mr-2 text-accent">{noteIndex === 0 ? "①" : "②"}</span>
                    {label}
                  </h3>
                  <p className="mt-2 text-[15px] leading-7 text-muted">{body}</p>
                </div>
              ))}
            </div>
          </section>
        );
      })}
      {children}
      <CasePager nextProject={nextProject} />
    </article>
  );
}
