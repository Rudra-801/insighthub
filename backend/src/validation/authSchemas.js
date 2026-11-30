import { z } from 'zod';

const email = z.string().trim().toLowerCase().email();

export const registerRequest = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(60),
    email,
    password: z.string().min(8).max(72),
  }),
});

export const loginRequest = z.object({
  body: z.object({
    email,
    password: z.string().min(8),
  }),
});
