import { Router } from "express";
import { db } from "@workspace/db";
import { medicinesTable, brandsTable } from "@workspace/db";
import { eq, ilike, or, sql } from "drizzle-orm";
import {
  ListMedicinesQueryParams,
  GetMedicineParams,
  GetMedicineBrandsParams,
  CompareBrandsBody,
} from "@workspace/api-zod";

const router = Router();

function computeCostEffectiveness(brands: Array<{ pricePerUnit: number }>) {
  if (brands.length === 0) return [];
  const prices = brands.map((b) => b.pricePerUnit);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const range = maxPrice - minPrice || 1;

  return brands.map((brand) => {
    const score = Math.round(100 - ((brand.pricePerUnit - minPrice) / range) * 80);
    let rating: string;
    if (score >= 85) rating = "Excellent";
    else if (score >= 65) rating = "Good";
    else if (score >= 40) rating = "Average";
    else rating = "Expensive";

    const savingsVsBestBrand =
      maxPrice > 0 ? Math.round(((maxPrice - brand.pricePerUnit) / maxPrice) * 100) : 0;

    return { ...brand, costEffectivenessScore: score, costEffectivenessRating: rating, savingsVsBestBrand };
  });
}

router.get("/medicines", async (req, res) => {
  const parsed = ListMedicinesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }
  const { q, category, limit = 20, offset = 0 } = parsed.data;

  const conditions = [];
  if (q) {
    conditions.push(
      or(
        ilike(medicinesTable.name, `%${q}%`),
        ilike(medicinesTable.composition, `%${q}%`),
        ilike(medicinesTable.category, `%${q}%`)
      )
    );
  }
  if (category) {
    conditions.push(ilike(medicinesTable.category, `%${category}%`));
  }

  const whereClause = conditions.length > 0 ? conditions[0] : undefined;
  const allMedicines = await db.select().from(medicinesTable).where(whereClause).limit(limit).offset(offset);
  const total = await db.select({ count: sql<number>`count(*)` }).from(medicinesTable).where(whereClause);

  const medicinesWithStats = await Promise.all(
    allMedicines.map(async (med) => {
      const brands = await db.select().from(brandsTable).where(eq(brandsTable.medicineId, med.id));
      const prices = brands.map((b) => b.pricePerUnit);
      const lowestPrice = prices.length > 0 ? Math.min(...prices) : 0;
      const highestPrice = prices.length > 0 ? Math.max(...prices) : 0;
      const maxSavingsPercent =
        highestPrice > 0 ? Math.round(((highestPrice - lowestPrice) / highestPrice) * 100) : 0;
      return {
        id: med.id,
        name: med.name,
        composition: med.composition,
        category: med.category,
        brandCount: brands.length,
        lowestPrice,
        highestPrice,
        maxSavingsPercent,
      };
    })
  );

  res.json({ medicines: medicinesWithStats, total: Number(total[0].count) });
});

router.get("/medicines/:id", async (req, res) => {
  const parsed = GetMedicineParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const medicine = await db.select().from(medicinesTable).where(eq(medicinesTable.id, parsed.data.id));
  if (medicine.length === 0) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const med = medicine[0];
  const brands = await db.select().from(brandsTable).where(eq(brandsTable.medicineId, med.id));
  const prices = brands.map((b) => b.pricePerUnit);
  const lowestPrice = prices.length > 0 ? Math.min(...prices) : 0;
  const highestPrice = prices.length > 0 ? Math.max(...prices) : 0;
  const maxSavingsPercent =
    highestPrice > 0 ? Math.round(((highestPrice - lowestPrice) / highestPrice) * 100) : 0;

  res.json({
    id: med.id,
    name: med.name,
    composition: med.composition,
    category: med.category,
    description: med.description,
    uses: med.uses ?? [],
    sideEffects: med.sideEffects ?? [],
    drugInteractions: med.drugInteractions ?? [],
    brandCount: brands.length,
    lowestPrice,
    highestPrice,
    maxSavingsPercent,
  });
});

router.get("/medicines/:id/brands", async (req, res) => {
  const parsed = GetMedicineBrandsParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const medicine = await db.select().from(medicinesTable).where(eq(medicinesTable.id, parsed.data.id));
  if (medicine.length === 0) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const med = medicine[0];
  const rawBrands = await db.select().from(brandsTable).where(eq(brandsTable.medicineId, med.id));
  const brands = computeCostEffectiveness(rawBrands);

  const prices = brands.map((b) => b.pricePerUnit);
  const bestValueBrand = brands.reduce((a, b) => (a.costEffectivenessScore > b.costEffectivenessScore ? a : b));
  const mostExpensiveBrand = brands.reduce((a, b) => (a.pricePerUnit > b.pricePerUnit ? a : b));
  const averagePrice = prices.length > 0 ? prices.reduce((a, b) => a + b, 0) / prices.length : 0;
  const potentialSavings =
    brands.length > 0 ? mostExpensiveBrand.pricePerUnit - bestValueBrand.pricePerUnit : 0;

  res.json({
    medicineId: med.id,
    medicineName: med.name,
    composition: med.composition,
    brands,
    bestValueBrandId: bestValueBrand.id,
    mostExpensiveBrandId: mostExpensiveBrand.id,
    averagePrice: Math.round(averagePrice * 100) / 100,
    potentialSavings: Math.round(potentialSavings * 100) / 100,
  });
});

router.post("/brands/compare", async (req, res) => {
  const parsed = CompareBrandsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }
  const { brandIds } = parsed.data;

  const rawBrands = await db.select().from(brandsTable).where(
    sql`${brandsTable.id} = ANY(${sql.raw(`ARRAY[${brandIds.join(",")}]::int[]`)})`
  );

  if (rawBrands.length === 0) {
    res.status(404).json({ error: "No brands found" });
    return;
  }

  const medicineId = rawBrands[0].medicineId;
  const medicine = await db.select().from(medicinesTable).where(eq(medicinesTable.id, medicineId));
  const med = medicine[0];

  const brands = computeCostEffectiveness(rawBrands);
  const prices = brands.map((b) => b.pricePerUnit);
  const bestValueBrand = brands.reduce((a, b) => (a.costEffectivenessScore > b.costEffectivenessScore ? a : b));
  const mostExpensiveBrand = brands.reduce((a, b) => (a.pricePerUnit > b.pricePerUnit ? a : b));
  const averagePrice = prices.reduce((a, b) => a + b, 0) / prices.length;
  const potentialSavings = mostExpensiveBrand.pricePerUnit - bestValueBrand.pricePerUnit;

  res.json({
    medicineId: med.id,
    medicineName: med.name,
    composition: med.composition,
    brands,
    bestValueBrandId: bestValueBrand.id,
    mostExpensiveBrandId: mostExpensiveBrand.id,
    averagePrice: Math.round(averagePrice * 100) / 100,
    potentialSavings: Math.round(potentialSavings * 100) / 100,
  });
});

router.get("/categories", async (_req, res) => {
  const cats = await db
    .select({ category: medicinesTable.category, count: sql<number>`count(*)` })
    .from(medicinesTable)
    .groupBy(medicinesTable.category);
  res.json({ categories: cats.map((c) => ({ name: c.category, count: Number(c.count) })) });
});

router.get("/analytics/summary", async (_req, res) => {
  const [medsCount] = await db.select({ count: sql<number>`count(*)` }).from(medicinesTable);
  const [brandsCount] = await db.select({ count: sql<number>`count(*)` }).from(brandsTable);
  const [genericsCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(brandsTable)
    .where(eq(brandsTable.isGeneric, true));
  const [janCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(brandsTable)
    .where(eq(brandsTable.janAushadhi, true));
  const topCatRow = await db
    .select({ category: medicinesTable.category, count: sql<number>`count(*)` })
    .from(medicinesTable)
    .groupBy(medicinesTable.category)
    .orderBy(sql`count(*) desc`)
    .limit(1);

  const totalBrands = Number(brandsCount.count);
  const totalGenerics = Number(genericsCount.count);
  const genericVsBrandedRatio = totalBrands > 0 ? Math.round((totalGenerics / totalBrands) * 100) / 100 : 0;

  // Compute real average savings across all medicines
  const allMeds = await db.select().from(medicinesTable);
  let totalSavings = 0;
  let medicinesWithMultipleBrands = 0;
  for (const med of allMeds) {
    const brnds = await db.select({ p: brandsTable.pricePerUnit }).from(brandsTable).where(eq(brandsTable.medicineId, med.id));
    if (brnds.length < 2) continue;
    const prices = brnds.map(b => b.p);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    if (max > 0) {
      totalSavings += Math.round(((max - min) / max) * 100);
      medicinesWithMultipleBrands++;
    }
  }
  const averageSavingsPercent = medicinesWithMultipleBrands > 0
    ? Math.round(totalSavings / medicinesWithMultipleBrands)
    : 0;

  res.json({
    totalMedicines: Number(medsCount.count),
    totalBrands,
    averageSavingsPercent,
    genericVsBrandedRatio,
    topCategory: topCatRow[0]?.category ?? "N/A",
    janAushadhiBrands: Number(janCount.count),
  });
});

router.get("/analytics/trending", async (_req, res) => {
  // Return all medicines with stats, sorted by savings desc, limit to top 8
  const allMeds = await db.select().from(medicinesTable);
  const medicinesWithStats = await Promise.all(
    allMeds.map(async (med) => {
      const brands = await db.select().from(brandsTable).where(eq(brandsTable.medicineId, med.id));
      const prices = brands.map((b) => b.pricePerUnit);
      const lowestPrice = prices.length > 0 ? Math.min(...prices) : 0;
      const highestPrice = prices.length > 0 ? Math.max(...prices) : 0;
      const maxSavingsPercent =
        highestPrice > 0 ? Math.round(((highestPrice - lowestPrice) / highestPrice) * 100) : 0;
      return {
        id: med.id,
        name: med.name,
        composition: med.composition,
        category: med.category,
        brandCount: brands.length,
        lowestPrice,
        highestPrice,
        maxSavingsPercent,
      };
    })
  );
  // Sort by savings descending, return top 8
  const sorted = medicinesWithStats.sort((a, b) => b.maxSavingsPercent - a.maxSavingsPercent).slice(0, 8);
  res.json({ medicines: sorted });
});

router.get("/analytics/top-savings", async (_req, res) => {
  const categories = await db
    .select({ category: medicinesTable.category })
    .from(medicinesTable)
    .groupBy(medicinesTable.category);

  const result = await Promise.all(
    categories.map(async (catRow) => {
      const meds = await db.select().from(medicinesTable).where(eq(medicinesTable.category, catRow.category));
      let maxSavings = 0;
      let topMedicine = "";

      const savingsPerMed = await Promise.all(
        meds.map(async (med) => {
          const brands = await db.select().from(brandsTable).where(eq(brandsTable.medicineId, med.id));
          const prices = brands.map((b) => b.pricePerUnit);
          if (prices.length < 2) return { savings: 0, name: med.name };
          const min = Math.min(...prices);
          const max = Math.max(...prices);
          return { savings: max > 0 ? Math.round(((max - min) / max) * 100) : 0, name: med.name };
        })
      );

      for (const s of savingsPerMed) {
        if (s.savings > maxSavings) {
          maxSavings = s.savings;
          topMedicine = s.name;
        }
      }

      const avgSavings =
        savingsPerMed.length > 0
          ? Math.round(savingsPerMed.reduce((a, b) => a + b.savings, 0) / savingsPerMed.length)
          : 0;

      return {
        category: catRow.category,
        avgSavingsPercent: avgSavings,
        maxSavingsPercent: maxSavings,
        topMedicine,
      };
    })
  );

  res.json({ categories: result.sort((a, b) => b.avgSavingsPercent - a.avgSavingsPercent) });
});

export default router;
