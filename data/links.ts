import "server-only";
import { and, count, desc, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { linksTable } from "@/db/schema";

export type Link = typeof linksTable.$inferSelect;
export type NewLink = typeof linksTable.$inferInsert;

export async function getLinksByUserId(userId: string): Promise<Link[]> {
  return db
    .select()
    .from(linksTable)
    .where(eq(linksTable.userId, userId))
    .orderBy(desc(linksTable.createdAt));
}

export async function countLinksByUserId(userId: string): Promise<number> {
  const [row] = await db
    .select({ total: count() })
    .from(linksTable)
    .where(eq(linksTable.userId, userId));
  return row?.total ?? 0;
}

// Returns undefined when the short code is already taken.
export async function insertLink(values: NewLink): Promise<Link | undefined> {
  const [link] = await db
    .insert(linksTable)
    .values(values)
    .onConflictDoNothing({ target: linksTable.shortCode })
    .returning();
  return link;
}

export async function isShortCodeTaken(
  shortCode: string,
  excludeId?: number,
): Promise<boolean> {
  const [row] = await db
    .select({ id: linksTable.id })
    .from(linksTable)
    .where(
      excludeId === undefined
        ? eq(linksTable.shortCode, shortCode)
        : and(eq(linksTable.shortCode, shortCode), ne(linksTable.id, excludeId)),
    )
    .limit(1);
  return row !== undefined;
}

// Returns undefined when the link does not exist or belongs to someone else.
export async function updateLink(
  id: number,
  userId: string,
  values: Pick<NewLink, "originalUrl" | "shortCode">,
): Promise<Link | undefined> {
  const [link] = await db
    .update(linksTable)
    .set(values)
    .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)))
    .returning();
  return link;
}

export async function deleteLink(id: number, userId: string): Promise<boolean> {
  const deleted = await db
    .delete(linksTable)
    .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)))
    .returning({ id: linksTable.id });
  return deleted.length > 0;
}

export async function getLinkByShortCode(shortCode: string): Promise<Link | null> {
  const [link] = await db
    .select()
    .from(linksTable)
    .where(eq(linksTable.shortCode, shortCode))
    .limit(1);

  return link ?? null;
}
