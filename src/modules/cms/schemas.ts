import { z } from "zod";

export const createCourseSchema = z.object({
  title: z.string().min(4, "Judul minimal 4 karakter").max(120),
  slug: z.string().min(2).max(140).optional(),
  summary: z.string().min(10, "Ringkasan minimal 10 karakter").max(300),
  description: z.string().min(15, "Deskripsi minimal 15 karakter"),
  priceIdr: z.coerce.number().int().min(0, "Harga tidak boleh negatif"),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  categoryId: z.string().min(1, "Pilih kategori"),
  thumbnailUrl: z.string().url("URL thumbnail tidak valid").optional().or(z.literal("")),
  topicKeyword: z.string().max(100).optional(),
  durationLabel: z.string().max(40).optional(),
  featured: z.boolean().optional(),
});

export const updateCourseSchema = createCourseSchema.partial();

export const createCategorySchema = z.object({
  name: z.string().min(2, "Nama kategori minimal 2 karakter").max(60),
  description: z.string().max(200).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Gunakan format hex #RRGGBB").default("#4f46e5"),
});

export const createModuleSchema = z.object({
  title: z.string().min(3, "Judul modul minimal 3 karakter").max(100),
  position: z.coerce.number().int().min(1).optional(),
});

export const createLessonSchema = z.object({
  title: z.string().min(3, "Judul materi minimal 3 karakter").max(120),
  type: z.enum(["ARTICLE", "VIDEO", "QUIZ"]).default("ARTICLE"),
  content: z.string().min(5, "Konten materi wajib diisi"),
  videoUrl: z.string().url("URL video tidak valid").optional().or(z.literal("")),
  durationMinutes: z.coerce.number().int().min(1).max(600).default(10),
  isPreview: z.boolean().optional(),
  position: z.coerce.number().int().min(1).optional(),
});
