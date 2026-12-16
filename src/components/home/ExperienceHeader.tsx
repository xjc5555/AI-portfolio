import { LogoMark } from "@/components/home/LogoMark";
import type { ExperienceItem } from "@/data/experience";

const transparentLogo = "overflow-visible rounded-none border-0 bg-transparent dark:bg-transparent";

export function ExperienceHeader({ item }: { item: ExperienceItem }) {
  return (
    <header className="flex flex-col gap-2 [container-type:inline-size] sm:flex-row sm:flex-wrap sm:items-center sm:justify-start sm:gap-x-3 sm:gap-y-2">
      <div className="flex min-w-0 flex-col items-start gap-1.5 sm:contents">
        <LogoMark
          src={item.logo}
          alt={item.company}
          width={208}
          height={48}
          className={`h-12 w-40 sm:w-52 ${transparentLogo}`}
          imageClassName={`h-10 w-full object-left sm:h-12 ${
            item.company === "美团" ? "dark:invert dark:hue-rotate-180" : "dark:brightness-0 dark:invert"
          }`}
        />
        <span className="hidden h-6 w-px bg-line sm:block" aria-hidden="true" />
        <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
          {item.subLogo ? (
            <LogoMark
              src={item.subLogo}
              alt={`${item.company}云`}
              width={96}
              height={22}
              className={`h-7 ${transparentLogo}`}
              imageClassName="h-auto w-20 sm:w-24 dark:brightness-0 dark:invert"
            />
          ) : item.subBrand ? (
            <span className="whitespace-nowrap text-[16px] font-semibold leading-7 tracking-[-0.015em] text-ink-muted-80 sm:text-[18px]">
              {item.subBrand}
            </span>
          ) : null}
          {!item.subLogo && item.subBrand && item.department ? (
            <span className="h-3.5 w-px bg-line" aria-hidden="true" />
          ) : null}
          {item.department ? (
            <span className="whitespace-nowrap text-[13px] font-normal tracking-[-0.01em] text-muted">
              {item.department}
            </span>
          ) : null}
        </span>
      </div>
      <div className="flex min-w-0 items-center justify-between gap-2 sm:contents">
        <h3 className="whitespace-nowrap text-[clamp(15px,5.6cqi,20px)] font-semibold leading-[1.24] tracking-[-0.015em] text-ink sm:text-[22px]">
          {item.role}
        </h3>
        <span className="inline-flex w-fit shrink-0 items-center whitespace-nowrap rounded-full border border-black/[0.1] bg-canvas px-2.5 py-1 text-[clamp(11px,4cqi,13.5px)] font-semibold leading-5 tracking-[-0.01em] text-ink tabular-nums shadow-[0_1px_2.5px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] sm:ml-auto sm:px-4 sm:py-1.5 sm:text-[15px] dark:border-white/[0.13] dark:bg-white/[0.07] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
          {item.period}
        </span>
      </div>
    </header>
  );
}
