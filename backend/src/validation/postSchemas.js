import { z } from 'zod';

export const postBody = z.object({
  title: z.string().trim().min(5).max(140),
  excerpt: z.string().min(20).max(320),
  content: z.string().min(50),
  coverImage: z
    .string()
    .url()
    .regex(/^https?:\/\//i, 'Use an HTTP or HTTPS URL')
    .or(z.string().regex(/^\/media\/covers\/[a-f0-9]{64}$/))
    .or(z.literal(''))
    .optional(),
  category: z.string().trim().min(2).max(50),
  tags: z.array(z.string().min(1).max(30)).max(10).optional(),
  status: z.enum(['draft', 'published']).optional(),
  featured: z.boolean().optional(),
});
export const listQuery = z.object({
  page: z.coerce.number().int().min(1).max(1000000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(9),
  status: z.enum(['draft', 'published']).optional(),
  category: z.string().trim().min(1).max(50).optional(),
  tag: z.string().trim().min(1).max(30).optional(),
  search: z.string().trim().max(200).optional(),
  featured: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),
  sort: z.enum(['newest', 'oldest', 'popular', 'title']).default('newest'),
});
