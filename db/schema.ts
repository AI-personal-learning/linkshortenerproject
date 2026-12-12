import { defineRelations } from "drizzle-orm";
import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const linksTable = pgTable(
  "links",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    // Clerk user id of the link owner
    userId: varchar({ length: 255 }).notNull(),
    originalUrl: text().notNull(),
    // Generated short code or a user-chosen custom alias
    shortCode: varchar({ length: 32 }).notNull().unique(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("links_user_id_idx").on(table.userId)],
);

export const clicksTable = pgTable(
  "clicks",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    linkId: integer()
      .notNull()
      .references(() => linksTable.id, { onDelete: "cascade" }),
    clickedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    referrer: text(),
    userAgent: text(),
    country: varchar({ length: 2 }),
  },
  (table) => [index("clicks_link_id_idx").on(table.linkId)],
);

export const relations = defineRelations(
  { linksTable, clicksTable },
  (r) => ({
    linksTable: {
      clicks: r.many.clicksTable({
        from: r.linksTable.id,
        to: r.clicksTable.linkId,
      }),
    },
    clicksTable: {
      link: r.one.linksTable({
        from: r.clicksTable.linkId,
        to: r.linksTable.id,
      }),
    },
  }),
);

export type Link = typeof linksTable.$inferSelect;
export type NewLink = typeof linksTable.$inferInsert;
export type Click = typeof clicksTable.$inferSelect;
export type NewClick = typeof clicksTable.$inferInsert;
