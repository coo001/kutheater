import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// 공연 — 정기공연 / 워크샵 아카이브 (폴더형, .md)
const performances = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/performances' }),
  schema: z.object({
    title: z.string(),
    category: z.enum(['정기공연', '워크샵']).default('정기공연'),
    round: z.number().optional(), // 회차 (예: 102)
    date: z.coerce.date(),
    dateEnd: z.coerce.date().optional(),
    venue: z.string().optional(),
    poster: z.string().optional(), // public 경로 (예: /uploads/poster.jpg)
    featured: z.boolean().default(false),
    // 전환·상세 깊이 필드 (모두 optional)
    logline: z.string().optional(),   // 35자 한 줄 소개
    synopsis: z.string().optional(),  // 2~3줄 시놉시스
    admission: z.string().default('무료 관람'),
    running: z.string().optional(),   // 러닝타임 (예: "90분")
    ctaUrl: z.string().optional(),    // 예매/안내 외부 링크
    notice: z.string().optional(),    // 관람 안내
    gallery: z.array(z.string()).default([]),
    cast: z.array(z.string()).default([]),
    staff: z.array(z.object({ role: z.string(), name: z.string() })).default([]),
  }),
});

// 공지 / 소식 (폴더형, .md)
const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    thumbnail: z.string().optional(),
    pinned: z.boolean().default(false),
  }),
});

export const collections = { performances, news };
