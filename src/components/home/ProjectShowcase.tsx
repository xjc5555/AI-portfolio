"use client";

import useEmblaCarousel from "embla-carousel-react";
import { useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BentoCard } from "@/components/bento/BentoCard";
import { CaseImage } from "@/components/projects/CaseImage";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

export function ProjectShowcase({ projects }: { projects: Project[] }) {
  const reduce = useReducedMotion() === true;
  const shouldLoop = projects.length > 1;
  const [activeIndex, setActiveIndex] = useState(0);
  const wheelAccumRef = useRef(0);
  const wheelCooldownUntilRef = useRef(0);
  const lastWheelTimeRef = useRef(0);
  const lastAbsDeltaRef = useRef(0);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: shouldLoop,
    align: "center",
    containScroll: false,
    dragFree: false,
    duration: reduce ? 0 : 24,
  });

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setActiveIndex(emblaApi.selectedScrollSnap());
    };

    const rafId = window.requestAnimationFrame(onSelect);
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);

    return () => {
      window.cancelAnimationFrame(rafId);
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi || !shouldLoop) return;
    const root = emblaApi.rootNode();

    const onWheel = (event: WheelEvent) => {
      const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 100 : 1;
      const deltaX = event.deltaX * multiplier;
      const deltaY = event.deltaY * multiplier;
      const horizontal =
        Math.abs(deltaX) > Math.abs(deltaY)
          ? deltaX
          : event.shiftKey && Math.abs(deltaY) > 0
            ? deltaY
            : 0;

      if (horizontal === 0) return;

      event.preventDefault();
      const now = performance.now();
      if (now - lastWheelTimeRef.current > 160) {
        wheelAccumRef.current = 0;
      }
      lastWheelTimeRef.current = now;

      const absDelta = Math.abs(horizontal);
      if (now < wheelCooldownUntilRef.current) {
        if (absDelta > lastAbsDeltaRef.current + 14 && absDelta >= 24) {
          wheelCooldownUntilRef.current = 0;
        } else {
          lastAbsDeltaRef.current = absDelta;
          return;
        }
      }

      lastAbsDeltaRef.current = absDelta;
      wheelAccumRef.current += horizontal;

      if (Math.abs(wheelAccumRef.current) >= 32) {
        if (wheelAccumRef.current > 0) {
          emblaApi.scrollNext();
        } else {
          emblaApi.scrollPrev();
        }
        wheelAccumRef.current = 0;
        wheelCooldownUntilRef.current = now + 340;
      }
    };

    root.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      root.removeEventListener("wheel", onWheel);
    };
  }, [emblaApi, shouldLoop]);

  return (
    <>
      <div className="mx-auto flex w-full max-w-[1080px] items-center justify-between gap-4 px-4 sm:px-6">
        <h2 className="text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[40px]">
          项目经历
        </h2>
        {shouldLoop && (
          <div className="hidden items-center gap-2 sm:flex" role="group" aria-label="切换项目">
            <button
              type="button"
              aria-label="上一个项目"
              onClick={() => emblaApi?.scrollPrev()}
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-ink"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="下一个项目"
              onClick={() => emblaApi?.scrollNext()}
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-ink"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div
        ref={emblaRef}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="项目画廊"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            emblaApi?.scrollPrev();
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            emblaApi?.scrollNext();
          }
        }}
        className="apple-showcase-track relative mx-auto mt-2 w-full max-w-[1800px] cursor-grab overflow-hidden pt-5 pb-4 select-none focus-visible:outline-none active:cursor-grabbing"
      >
        <div className="-ml-5 flex touch-pan-y md:-ml-6">
          {projects.map((project) => (
            <div key={project.slug} className="shrink-0 pl-5 md:pl-6">
              <Link
                href={`/projects/${project.slug}`}
                draggable={false}
                onDragStart={(event) => event.preventDefault()}
                className="group flex h-full w-(--project-card-width) flex-col transition-transform duration-150 active:scale-[0.985]"
              >
                <BentoCard className="apple-showcase-card h-full w-full flex-1">
                  <ShowcaseCard project={project} />
                </BentoCard>
              </Link>
            </div>
          ))}
        </div>
      </div>

      {projects.length > 1 && (
        <div className="mx-auto flex w-fit items-center" role="group" aria-label="项目分页">
          {projects.map((project, index) => {
            const active = activeIndex === index;
            return (
              <button
                key={project.slug}
                type="button"
                aria-label={`跳到${project.title}`}
                aria-current={active || undefined}
                onClick={() => emblaApi?.scrollTo(index)}
                className="project-page-dot group grid size-11 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-2 rounded-full transition-[width,background-color] duration-200 motion-reduce:transition-none",
                    active ? "w-7 bg-ink/85" : "w-2 bg-muted/65 group-hover:bg-muted",
                  )}
                />
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}

const previewMotionClass =
  "apple-showcase-preview h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]";

function ProjectPreview({ project }: { project: Project }) {
  const isVideo = project.slug === "thickening";
  const isCyberTaoke = project.slug === "cyber-taoke";
  const cover = isVideo
    ? "/images/thickening.jpg"
    : isCyberTaoke
      ? "/images/cyber-taoke/themes/light/cover.webp"
      : `/images/${project.slug}/cover.webp`;
  const alt = isVideo
    ? "浓密池三维监控画面和助手对底流浓度的分析"
    : isCyberTaoke
      ? "赛博淘客的二手商品搜索界面"
      : project.slug === "finbuddy"
        ? "财搭子的预算总览、心愿进度和风险对话"
        : project.slug === "gym-partner"
          ? "Gym Partner 项目的训练日程、逐组记录和动作菜单"
          : "Mini Codex 工作台，左侧调整需求，右侧试用周末骑行报名页";
  return (
    <div
      className={cn(
        previewMotionClass,
        "grid place-items-center bg-gradient-to-br from-[#e6f2ff] to-[#bdcde9] dark:from-[#27354b] dark:to-[#182132]",
      )}
    >
      <CaseImage
        src={cover}
        darkSrc={isCyberTaoke ? "/images/cyber-taoke/themes/dark/cover.webp" : undefined}
        alt={alt}
        width={isVideo ? 1280 : 1920}
        height={isVideo ? 720 : isCyberTaoke ? 1500 : 1200}
        sizes="(max-width: 640px) 84vw, 480px"
        className="w-[90%] rounded-none shadow-[0_10px_24px_-6px_#15295370]"
      />
    </div>
  );
}

function ShowcaseCard({ project }: { project: Project }) {
  const isVideo = project.slug === "thickening";

  return (
    <div className="flex h-full min-h-full flex-1 flex-col p-5 sm:p-6">
      <div
        className={cn(
          "aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[12px] border border-line bg-parchment",
          project.isPlaceholder && "border-dashed",
        )}
      >
        {!project.isPlaceholder ? (
          <ProjectPreview project={project} />
        ) : (
          <div
            className={cn(
              previewMotionClass,
              "flex flex-col items-center justify-center gap-2 px-4 text-center text-muted",
            )}
          >
            <ImageIcon className="size-5" strokeWidth={1.5} aria-hidden="true" />
            <span className="text-[12px] font-normal leading-5">项目 {project.slot} · 待填充</span>
          </div>
        )}
      </div>

      <h3 className="mt-4 text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-ink sm:text-[24px]">
        {project.isPlaceholder ? project.title.split("项目位")[0] : project.title}
      </h3>
      <p className="mt-2 mb-4 text-[15px] leading-[1.5] text-muted sm:text-[16px]">
        {project.isPlaceholder ? project.category : project.subtitle}
      </p>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line/70 pt-4">
        <span className="text-[15px] font-normal tracking-[-0.016em] text-accent">
          {isVideo ? "观看演示视频" : project.isPlaceholder ? "查看项目" : "查看产品设计"}
        </span>
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-parchment text-ink transition-[background-color,border-color,color,transform] duration-200 group-hover:border-accent group-hover:bg-accent group-hover:text-white">
          <ArrowUpRight className="apple-showcase-arrow size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </div>
  );
}
