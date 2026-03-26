import { z } from 'zod';

export const GitHubCallbackSchema = z.object({
  code: z.string().min(1, 'Code is required'),
});