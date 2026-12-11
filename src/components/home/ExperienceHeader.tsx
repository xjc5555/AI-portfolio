import { LogoMark } from "@/components/home/LogoMark";
import type { ExperienceItem } from "@/data/experience";

const transparentLogo = "overflow-visible rounded-none border-0 bg-transparent dark:bg-transparent";

export function ExperienceHeader({ item }: { item: ExperienceItem }) {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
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
        <span className="inline-flex items-center gap-2">
          {item.subLogo ? (
            <LogoMark
              src={item.subLogo}
              alt={`${item.company}云`}
              width={96}
              height={22}
              className={`h-7 ${transparentLogo}`}
              imageClassName="h-auto w-20 sm:w-24 dark:brightness-0 dark:invert"
            />
          ) : null}
          <span className="text-[13px] font-normal tracking-[-0.01em] text-muted">{item.department}</span>
        </span>
        <h3 className="text-[20px] font-semibold leading-[1.24] tracking-[-0.015em] text-ink sm:text-[22px]">
          {item.role}
        </h3>
      </div>
      <span className="whitespace-nowrap font-mono text-[14px] font-normal tabular-nums text-muted sm:ml-auto sm:text-[16px]">
        {item.period}
      </span>
    </header>
  );
}
