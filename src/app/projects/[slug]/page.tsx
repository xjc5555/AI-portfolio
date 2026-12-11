import { FinBuddyCase } from "@/components/projects/FinBuddyCase";
import { GymPartnerCase } from "@/components/projects/GymPartnerCase";
import { CyberTaokeCase } from "@/components/projects/CyberTaokeCase";
import { MiniCodexCase } from "@/components/projects/MiniCodexCase";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button-variants";
import { getAllProjects, getProjectBySlug } from "@/lib/projects";
import { cn } from "@/lib/utils";

export const dynamicParams = false;

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getAllProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return { title: "未找到项目" };
  }
  return {
    title: project.title,
    description: project.subtitle,
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();
  if (slug === "thickening") {
    return (
      <article className="mx-auto max-w-[1080px] px-5 pt-8 pb-28 sm:px-10 sm:pt-32 sm:pb-20">
        <Link className="inline-flex items-center gap-2 text-sm text-muted hover:text-accent" href="/#projects">
          <ArrowLeft size={16} />项目经历
        </Link>
        <h1 className="mt-8 text-4xl font-semibold tracking-tight sm:text-6xl">{project.title}</h1>
        <p className="mt-5 mb-8 text-lg leading-relaxed text-muted sm:text-xl">{project.subtitle}</p>
        <figure>
          <video className="aspect-video w-full bg-black" width={1280} height={720}
            aria-label="浓密脱水智能助手操作演示" controls playsInline preload="none"
            poster="/images/thickening.jpg" src={project.demoUrl} />
          <figcaption className="mt-3 flex justify-between gap-4 text-sm text-muted">
            <span>操作演示 · 1 分 07 秒 · 无声</span>
            <a className="text-accent" href={project.demoUrl}>单独打开视频</a>
          </figcaption>
        </figure>
        <section className="mt-10 grid gap-4 border-t border-line pt-8 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-8">
          <h2 className="text-2xl font-semibold">项目背景</h2>
          <p className="text-[17px] leading-8 text-muted">{project.content.trim()}</p>
        </section>
      </article>
    );
  }
  if (slug === "cyber-taoke") return <CyberTaokeCase project={project} />;
  if (slug === "finbuddy") return <FinBuddyCase project={project} />;
  if (slug === "gym-partner") return <GymPartnerCase project={project} />;
  if (slug === "mini-codex") return <MiniCodexCase project={project} />;

  return (
    <div className="min-h-screen bg-parchment pt-8 pb-28 sm:pt-28 sm:pb-20">
      <div className="mx-auto w-full max-w-[880px] px-4 sm:px-6">
        <Link href="/#projects" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "mb-6")}>
          <ArrowLeft className="size-4" />
          返回首页
        </Link>

        <article className="rounded-[18px] border border-line bg-surface px-6 py-8 sm:px-10 sm:py-12 md:px-14 md:py-14">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={project.isPlaceholder ? "dashed" : "accent"} mono>
              {project.isPlaceholder ? `槽位 ${project.slot} · 待填充` : `代表作 ${project.slot}`}
            </Badge>
            <span className="font-mono text-[12px] text-ink-muted-48">{project.period}</span>
          </div>

          <h1 className="mt-5 text-[34px] font-semibold leading-[1.15] tracking-[-0.02em] text-ink md:text-[40px]">
            {project.title}
          </h1>
          <p className="mt-4 text-[19px] font-light leading-[1.5] text-muted md:text-[21px]">
            {project.subtitle}
          </p>
          <p className="mt-2 text-[14px] font-normal text-ink-muted-48">{project.category}</p>

          {project.isPlaceholder ? (
            <p className="mt-6 rounded-[11px] bg-parchment px-4 py-3 text-[14px] font-normal leading-[1.5] text-muted">
              此页是五段式模板占位。核心指标与正文都待填充，不代表已经完成的项目成果。
            </p>
          ) : null}

          <section className="mt-8">
            <h2 className="text-[14px] font-semibold tracking-[-0.016em] text-muted">核心指标</h2>
            <ul className="mt-3 overflow-hidden rounded-[11px] border border-line">
              {project.metrics.map((metric) => (
                <li
                  key={metric}
                  className="border-b border-line px-4 py-3 font-mono text-[13px] leading-6 text-muted last:border-b-0"
                >
                  {metric}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="text-[14px] font-semibold tracking-[-0.016em] text-muted">技术标签</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <li key={tag}>
                  <Badge mono>{tag}</Badge>
                </li>
              ))}
            </ul>
          </section>

          {project.demoUrl ? (
            <p className="mt-6 text-[17px]">
              <a href={project.demoUrl} className="font-normal text-accent" rel="noreferrer" target="_blank">
                打开在线 Demo
              </a>
            </p>
          ) : null}

          <div className="project-mdx prose prose-neutral dark:prose-invert mt-12 max-w-none prose-headings:scroll-mt-20 prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-ink prose-p:text-[17px] prose-p:leading-[1.55] prose-li:text-[17px] prose-li:leading-[1.55] prose-a:text-accent prose-strong:font-semibold prose-strong:text-ink prose-code:font-mono prose-code:text-accent">
            <MDXRemote
              source={project.content}
              options={{
                mdxOptions: {
                  remarkPlugins: [remarkGfm],
                },
              }}
            />
          </div>
        </article>
      </div>
    </div>
  );
}
