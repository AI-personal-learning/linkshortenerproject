import { z } from "zod";

const originalUrl = z
  .string()
  .trim()
  .max(2048, "The URL is too long")
  .pipe(z.url({ protocol: /^https?$/, error: "Enter a valid http(s) URL" }));

const shortCode = z
  .string()
  .trim()
  .regex(
    /^[A-Za-z0-9_-]{3,32}$/,
    "Use 3–32 letters, numbers, dashes or underscores",
  );

export const createLinkSchema = z.object({
  originalUrl,
  shortCode: shortCode.optional(),
});

export const updateLinkSchema = z.object({
  id: z.number().int().positive(),
  originalUrl,
  shortCode,
});

export const deleteLinkSchema = z.object({
  id: z.number().int().positive(),
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;
export type UpdateLinkInput = z.infer<typeof updateLinkSchema>;
export type DeleteLinkInput = z.infer<typeof deleteLinkSchema>;

export type FieldErrors = {
  originalUrl?: string[];
  shortCode?: string[];
};

export type ActionResult =
  | { success: true }
  | { success: false; error: string; fieldErrors?: FieldErrors };
