import { z } from 'zod';

/**
 * Shared between the admin forms and the server actions.
 * The server re-validates every payload — client validation is UX only.
 */

const optionalText = z.string().trim().max(5000).optional().or(z.literal(''));
const optionalUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((v) => v === '' || /^(https?:\/\/|\/|mailto:|tel:|#)/i.test(v), {
    message: 'Must be a URL, mailto:, tel:, or a path starting with /',
  })
  .optional()
  .or(z.literal(''));

export const heroSchema = z.object({
  greeting: optionalText,
  heading_line_1: z.string().trim().min(1, 'Required').max(120),
  heading_line_2: optionalText,
  subtitle: optionalText,
  description: optionalText,
  primary_button_text: optionalText,
  secondary_button_text: optionalText,
  secondary_button_url: optionalUrl,
});

export const aboutSchema = z.object({
  headline_line_1: z.string().trim().max(120).optional().or(z.literal('')),
  headline_line_2: z.string().trim().max(120).optional().or(z.literal('')),
  headline_highlight: z.string().trim().max(120).optional().or(z.literal('')),
  description: optionalText,
  image_url: optionalUrl,
});

export const skillSchema = z.object({
  name: z.string().trim().min(1, 'Required').max(80),
  icon: optionalText,
  display_order: z.coerce.number().int().min(0),
  is_visible: z.boolean(),
});

export const projectSchema = z.object({
  title: z.string().trim().min(1, 'Required').max(160),
  slug: z
    .string()
    .trim()
    .min(1, 'Required')
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Lowercase letters, numbers and dashes only'),
  short_description: optionalText,
  description: optionalText,
  image_url: optionalUrl,
  gallery: z.array(z.string()).default([]),
  technologies: z.array(z.string()).default([]),
  category: optionalText,
  github_url: optionalUrl,
  live_url: optionalUrl,
  status: optionalText,
  platform: optionalText,
  version: optionalText,
  featured: z.boolean(),
  display_order: z.coerce.number().int().min(0),
  is_visible: z.boolean(),
});

export const experienceSchema = z
  .object({
    role: z.string().trim().min(1, 'Required').max(160),
    company_name: optionalText,
    start_date: z.string().trim().optional().or(z.literal('')),
    end_date: z.string().trim().optional().or(z.literal('')),
    is_current: z.boolean(),
    description: optionalText,
    display_order: z.coerce.number().int().min(0),
    is_visible: z.boolean(),
  })
  .refine((v) => v.is_current || !v.start_date || !v.end_date || v.end_date >= v.start_date, {
    message: 'End date cannot be before the start date',
    path: ['end_date'],
  });

export const testimonialSchema = z.object({
  client_name: z.string().trim().min(1, 'Required').max(120),
  client_role: optionalText,
  company_name: optionalText,
  client_image: optionalUrl,
  testimonial: z.string().trim().min(1, 'Required').max(2000),
  rating: z.coerce.number().int().min(1).max(5),
  /** Sample copy stays labelled until this is explicitly turned off. */
  is_placeholder: z.boolean(),
  display_order: z.coerce.number().int().min(0),
  is_visible: z.boolean(),
});

export const aboutStatSchema = z.object({
  value: z.string().trim().min(1, 'Required').max(20),
  label: z.string().trim().min(1, 'Required').max(80),
  display_order: z.coerce.number().int().min(0),
  is_visible: z.boolean(),
});

export const educationSchema = z.object({
  college_name: optionalText,
  university: optionalText,
  degree: optionalText,
  branch: optionalText,
  // Free text on purpose: "8.5", "8.5/10" and "First Class" are all answers
  // a real transcript gives.
  cgpa: z.string().trim().max(40).optional().or(z.literal('')),
  semester: z.string().trim().max(40).optional().or(z.literal('')),
  start_year: z.string().trim().max(20).optional().or(z.literal('')),
  end_year: z.string().trim().max(20).optional().or(z.literal('')),
  location: optionalText,
  description: optionalText,
  logo_url: optionalUrl,
  achievements: z.array(z.string()).default([]),
  activities: z.array(z.string()).default([]),
});

export const certificateSchema = z.object({
  title: z.string().trim().min(1, 'Required').max(200),
  issuer: optionalText,
  // The date input sends '' when cleared; the column is nullable.
  issue_date: z.string().trim().optional().or(z.literal('')),
  category: optionalText,
  credential_id: z.string().trim().max(160).optional().or(z.literal('')),
  verification_url: optionalUrl,
  description: optionalText,
  skills: z.array(z.string()).default([]),
  image_url: optionalUrl,
  thumbnail_url: optionalUrl,
  pdf_url: optionalUrl,
  featured: z.boolean(),
  display_order: z.coerce.number().int().min(0),
  is_visible: z.boolean(),
});

export const socialLinkSchema = z.object({
  platform: z.string().trim().min(1, 'Required').max(60),
  url: z.string().trim().min(1, 'Required').max(2048),
  icon: optionalText,
  display_order: z.coerce.number().int().min(0),
  is_visible: z.boolean(),
});

export const siteSettingsSchema = z.object({
  site_name: optionalText,
  site_title: optionalText,
  site_description: optionalText,
  keywords: optionalText,
  favicon_url: optionalUrl,
  og_image_url: optionalUrl,
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type HeroInput = z.infer<typeof heroSchema>;
export type AboutInput = z.infer<typeof aboutSchema>;
export type SkillInput = z.infer<typeof skillSchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
export type ExperienceInput = z.infer<typeof experienceSchema>;
export type TestimonialInput = z.infer<typeof testimonialSchema>;
export type SocialLinkInput = z.infer<typeof socialLinkSchema>;
export type AboutStatInput = z.infer<typeof aboutStatSchema>;
export type EducationInput = z.infer<typeof educationSchema>;
export type CertificateInput = z.infer<typeof certificateSchema>;
export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
