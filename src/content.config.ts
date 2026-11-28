import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'zod';

const projectsCollection = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    featured: z.boolean().default(false),
    order: z.number().default(99),
    role: z.string(),
    period: z.string(),
    techStack: z.array(z.string()),
    githubUrl: z.url().optional(),
    liveUrl: z.url().optional(),
    image: z.string().optional(),
    metrics: z.array(z.string()).optional(),
  }),
});

const wikiCollection = defineCollection({
  loader: glob({ pattern: ['**/*.md', '!**/_*.md'], base: './src/content/wiki' }),
  schema: z.object({
    title: z.string(),
    project: z.string(),
    repoUrl: z.url(),
    summary: z.string(),
    publishedAt: z.string(),
    updatedAt: z.string().optional(),
    aiAssisted: z.boolean().default(true),
    stack: z.array(z.string()),
    status: z.enum(['complete', 'in-progress', 'archived']).default('complete'),
    order: z.number().default(99),
    projectSlug: z.string().optional(),
  }),
});

export const collections = {
  projects: projectsCollection,
  wiki: wikiCollection,
};
