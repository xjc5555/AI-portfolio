import { cache } from "react";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";

const projectSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string(),
  slot: z.string().min(1),
  category: z.string(),
  period: z.string(),
  featured: z.boolean(),
  isPlaceholder: z.boolean(),
  metrics: z.array(z.string()),
  tags: z.array(z.string()),
  demoUrl: z.string().optional(),
});

export interface Project {
  slug: string;
  title: string;
  subtitle: string;
  slot: string;
  category: string;
  period: string;
  featured: boolean;
  isPlaceholder: boolean;
  metrics: string[];
  tags: string[];
  demoUrl: string;
  content: string;
}

const projectsDirectory = path.join(process.cwd(), "content", "projects");

function readProjects(): Project[] {
  if (!fs.existsSync(projectsDirectory)) {
    throw new Error(`未找到项目目录：${projectsDirectory}`);
  }

  const files = fs
    .readdirSync(projectsDirectory)
    .filter((file) => file.endsWith(".mdx"))
    .sort();

  const projects = files.map((file) => {
    const fullPath = path.join(projectsDirectory, file);
    const raw = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(raw);
    const parsed = projectSchema.safeParse(data);

    if (!parsed.success) {
      const message = parsed.error.issues
        .map((issue) => `${issue.path.join(".") || "frontmatter"}: ${issue.message}`)
        .join("; ");
      throw new Error(`${file} frontmatter 校验失败：${message}`);
    }

    return {
      ...parsed.data,
      demoUrl: parsed.data.demoUrl ?? "",
      content,
    } satisfies Project;
  });

  projects.sort((a, b) => a.slot.localeCompare(b.slot, "en", { numeric: true }));

  const slugs = new Set<string>();
  for (const project of projects) {
    if (slugs.has(project.slug)) {
      throw new Error(`项目 slug 重复：${project.slug}`);
    }
    slugs.add(project.slug);
  }

  return projects;
}

export const getAllProjects = cache(readProjects);

export function getProjectBySlug(slug: string): Project | null {
  return getAllProjects().find((project) => project.slug === slug) ?? null;
}
