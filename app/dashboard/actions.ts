"use server";

import { auth } from "@clerk/nextjs/server";
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  deleteLink as deleteLinkRecord,
  insertLink,
  isShortCodeTaken,
  updateLink as updateLinkRecord,
} from "@/data/links";
import {
  createLinkSchema,
  deleteLinkSchema,
  updateLinkSchema,
  type ActionResult,
  type CreateLinkInput,
  type DeleteLinkInput,
  type UpdateLinkInput,
} from "./schemas";

const MAX_GENERATION_ATTEMPTS = 5;
const SHORT_CODE_TAKEN = "This short code is already taken";

function generateShortCode(): string {
  return randomBytes(6).toString("base64url").slice(0, 7);
}

function invalid(error: z.ZodError): ActionResult {
  return {
    success: false,
    error: "Please fix the highlighted fields",
    fieldErrors: z.flattenError(error).fieldErrors,
  };
}

export async function createLink(input: CreateLinkInput): Promise<ActionResult> {
  const { userId } = await auth.protect();

  const parsed = createLinkSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { originalUrl, shortCode } = parsed.data;

  if (shortCode) {
    const link = await insertLink({ userId, originalUrl, shortCode });
    if (!link) {
      return {
        success: false,
        error: SHORT_CODE_TAKEN,
        fieldErrors: { shortCode: [SHORT_CODE_TAKEN] },
      };
    }
  } else {
    let created = false;
    for (let i = 0; i < MAX_GENERATION_ATTEMPTS && !created; i++) {
      const link = await insertLink({
        userId,
        originalUrl,
        shortCode: generateShortCode(),
      });
      created = link !== undefined;
    }
    if (!created) {
      return {
        success: false,
        error: "Could not generate a unique short code, please try again",
      };
    }
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateLink(input: UpdateLinkInput): Promise<ActionResult> {
  const { userId } = await auth.protect();

  const parsed = updateLinkSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { id, originalUrl, shortCode } = parsed.data;

  if (await isShortCodeTaken(shortCode, id)) {
    return {
      success: false,
      error: SHORT_CODE_TAKEN,
      fieldErrors: { shortCode: [SHORT_CODE_TAKEN] },
    };
  }

  const link = await updateLinkRecord(id, userId, { originalUrl, shortCode });
  if (!link) return { success: false, error: "Link not found" };

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteLink(input: DeleteLinkInput): Promise<ActionResult> {
  const { userId } = await auth.protect();

  const parsed = deleteLinkSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const deleted = await deleteLinkRecord(parsed.data.id, userId);
  if (!deleted) return { success: false, error: "Link not found" };

  revalidatePath("/dashboard");
  return { success: true };
}
