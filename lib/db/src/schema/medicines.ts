import { pgTable, text, serial, integer, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const medicinesTable = pgTable("medicines", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  composition: text("composition").notNull(),
  category: text("category").notNull(),
  description: text("description"),
  uses: text("uses").array(),
  sideEffects: text("side_effects").array(),
  drugInteractions: text("drug_interactions").array(),
});

export const brandsTable = pgTable("brands", {
  id: serial("id").primaryKey(),
  medicineId: integer("medicine_id").notNull().references(() => medicinesTable.id),
  brandName: text("brand_name").notNull(),
  manufacturer: text("manufacturer").notNull(),
  composition: text("composition").notNull(),
  packSize: text("pack_size").notNull(),
  packPrice: real("pack_price").notNull(),
  pricePerUnit: real("price_per_unit").notNull(),
  isGeneric: boolean("is_generic").notNull().default(false),
  availability: text("availability").notNull().default("Available"),
  janAushadhi: boolean("jan_aushadhi").notNull().default(false),
});

export const insertMedicineSchema = createInsertSchema(medicinesTable).omit({ id: true });
export const insertBrandSchema = createInsertSchema(brandsTable).omit({ id: true });

export type InsertMedicine = z.infer<typeof insertMedicineSchema>;
export type InsertBrand = z.infer<typeof insertBrandSchema>;
export type Medicine = typeof medicinesTable.$inferSelect;
export type Brand = typeof brandsTable.$inferSelect;
