import { z } from 'zod';

export const projectSchema = z.object({
  titleRu: z.string().min(2, 'Минимум 2 символа').max(200),
  titleEn: z.string().max(200).optional().or(z.literal('')),
  titleKg: z.string().max(200).optional().or(z.literal('')),
  descriptionRu: z.string().min(5, 'Минимум 5 символов').max(5000),
  descriptionEn: z.string().max(5000).optional().or(z.literal('')),
  descriptionKg: z.string().max(5000).optional().or(z.literal('')),
  cityRu: z.string().min(2, 'Минимум 2 символа').max(100),
  cityEn: z.string().max(100).optional().or(z.literal('')),
  cityKg: z.string().max(100).optional().or(z.literal('')),
  year: z.string().max(10).optional().or(z.literal('')),
  coverImage: z.string().min(1, 'Обложка обязательна'),
  categoryId: z.string().optional().or(z.literal('')),
  gallery: z.array(z.string()).default([]),
});

export const serviceSchema = z.object({
  titleRu: z.string().min(2, 'Минимум 2 символа').max(200),
  titleEn: z.string().max(200).optional().or(z.literal('')),
  titleKg: z.string().max(200).optional().or(z.literal('')),
  descRu: z.string().min(5, 'Минимум 5 символов').max(2000),
  descEn: z.string().max(2000).optional().or(z.literal('')),
  descKg: z.string().max(2000).optional().or(z.literal('')),
  detailsRu: z.string().max(5000).optional().or(z.literal('')),
  detailsEn: z.string().max(5000).optional().or(z.literal('')),
  detailsKg: z.string().max(5000).optional().or(z.literal('')),
  iconName: z.string().min(1).max(50).default('Map'),
  imageUrl: z.string().max(500).optional().or(z.literal('')),
  category: z.string().min(1).max(50).default('Classic'),
});

export const categorySchema = z.object({
  nameRu: z.string().min(2, 'Минимум 2 символа').max(100),
  nameEn: z.string().max(100).optional().or(z.literal('')),
  nameKg: z.string().max(100).optional().or(z.literal('')),
});

export const leadSchema = z.object({
  name: z.string().min(2, 'Минимум 2 символа').max(100),
  phone: z.string().min(7, 'Слишком короткий номер').max(20),
  comment: z.string().max(1000).optional(),
});

export const testimonialSchema = z.object({
  nameRu: z.string().min(2).max(100),
  nameKg: z.string().max(100).optional().or(z.literal('')),
  textRu: z.string().min(5).max(2000),
  textKg: z.string().max(2000).optional().or(z.literal('')),
  role: z.string().max(100).optional().or(z.literal('')),
  avatar: z.string().max(500).optional().or(z.literal('')),
  order: z.number().int().min(0).default(0),
});

export const faqSchema = z.object({
  questionRu: z.string().min(5).max(500),
  questionKg: z.string().max(500).optional().or(z.literal('')),
  answerRu: z.string().min(5).max(3000),
  answerKg: z.string().max(3000).optional().or(z.literal('')),
  order: z.number().int().min(0).default(0),
});

export type ProjectInput = z.infer<typeof projectSchema>;
export type ServiceInput = z.infer<typeof serviceSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type LeadInput = z.infer<typeof leadSchema>;
export type TestimonialInput = z.infer<typeof testimonialSchema>;
export type FaqInput = z.infer<typeof faqSchema>;
