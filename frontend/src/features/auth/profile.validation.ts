import { z } from 'zod';

const techStacks = [
  'JavaScript',
  'TypeScript',
  'React',
  'Vue',
  'Angular',
  'Svelte',
  'Node.js',
  'Python',
  'Django',
  'FastAPI',
  'Java',
  'Spring',
  'Go',
  'Rust',
  'C++',
  'C#',
  'PHP',
  'Ruby',
  'Rails',
  'PostgreSQL',
  'MongoDB',
  'MySQL',
  'Redis',
  'Docker',
  'Kubernetes',
  'AWS',
  'Azure',
  'GCP',
  'Git',
  'GraphQL',
  'REST API',
  'WebSockets',
  'Mobile',
  'iOS',
  'Android',
  'Flutter',
  'React Native',
];

export const profileCompletionSchema = z.object({
  bio: z.string().max(500, 'Bio must be at most 500 characters').optional().or(z.literal('')),
  avatar: z.string().url('Invalid Avatar URL').optional().or(z.literal('')),
  avatarPublicId: z.string().optional().or(z.literal('')),
  skills: z.array(z.string()).optional(),
  experienceLevel: z
    .enum(['beginner', 'intermediate', 'advanced', 'expert'])
    .optional(),
  socialLinks: z
    .object({
      github: z.string().url('Invalid GitHub URL').optional().or(z.literal('')),
      linkedin: z.string().url('Invalid LinkedIn URL').optional().or(z.literal('')),
      twitter: z.string().url('Invalid Twitter URL').optional().or(z.literal('')),
      portfolio: z.string().url('Invalid Portfolio URL').optional().or(z.literal('')),
    })
    .optional(),
});

export type ProfileCompletionData = z.infer<typeof profileCompletionSchema>;

export { techStacks };
