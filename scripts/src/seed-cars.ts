import { db, carsTable } from "@workspace/db";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const CURRENT_YEAR = 2026;
const CSV_PATH = resolve(
  process.cwd(),
  "../attached_assets/cardekho_dataset_1776874833946.csv",
);

type RawRow = {
  brand: string;
  model: string;
  vehicleAge: number;
  kmDriven: number;
  fuelType: string;
  transmission: string;
  mileage: number;
  price: number;
};

function parseCsv(text: string): RawRow[] {
  const lines = text.split(/\r?\n/);
  const header = lines[0]?.split(",") ?? [];
  const idx = (name: string) => header.indexOf(name);
  const iBrand = idx("brand");
  const iModel = idx("model");
  const iAge = idx("vehicle_age");
  const iKm = idx("km_driven");
  const iFuel = idx("fuel_type");
  const iTrans = idx("transmission_type");
  const iMileage = idx("mileage");
  const iPrice = idx("selling_price");

  const out: RawRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    const cols = line.split(",");
    const brand = cols[iBrand]?.trim();
    const model = cols[iModel]?.trim();
    const price = Number(cols[iPrice]);
    const age = Number(cols[iAge]);
    const km = Number(cols[iKm]);
    const mileage = Number(cols[iMileage]);
    const fuel = cols[iFuel]?.trim();
    const trans = cols[iTrans]?.trim();
    if (!brand || !model || !fuel || !trans) continue;
    if (!Number.isFinite(price) || !Number.isFinite(age) || !Number.isFinite(km) || !Number.isFinite(mileage)) continue;
    out.push({
      brand,
      model,
      vehicleAge: age,
      kmDriven: km,
      fuelType: fuel,
      transmission: trans,
      mileage,
      price,
    });
  }
  return out;
}

function computeResaleScores(rows: RawRow[]): Map<string, number> {
  const groups = new Map<string, RawRow[]>();
  for (const r of rows) {
    const key = `${r.brand}|${r.model}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  }
  const scores = new Map<string, number>();
  for (const [key, group] of groups) {
    const young = group.filter((g) => g.vehicleAge <= 3);
    const old = group.filter((g) => g.vehicleAge >= 7);
    let score = 65;
    if (young.length >= 2 && old.length >= 2) {
      const avgYoung = young.reduce((s, x) => s + x.price, 0) / young.length;
      const avgOld = old.reduce((s, x) => s + x.price, 0) / old.length;
      const retention = avgOld / avgYoung;
      score = Math.round(40 + retention * 60);
    } else {
      const avgMileage = group.reduce((s, x) => s + x.mileage, 0) / group.length;
      score = Math.round(50 + (avgMileage - 18) * 1.8);
    }
    scores.set(key, Math.max(40, Math.min(95, score)));
  }
  return scores;
}

async function main() {
  const existing = await db.$count(carsTable);
  if (existing > 0) {
    console.log(`cars table has ${existing} rows; clearing before reseed.`);
    await db.delete(carsTable);
  }

  const text = readFileSync(CSV_PATH, "utf8");
  const rows = parseCsv(text);
  console.log(`parsed ${rows.length} rows from CarDekho dataset.`);

  const resaleScores = computeResaleScores(rows);

  const records: (typeof carsTable.$inferInsert)[] = rows.map((r) => ({
    brand: r.brand,
    model: r.model,
    year: CURRENT_YEAR - r.vehicleAge,
    kmsDriven: r.kmDriven,
    fuelType: r.fuelType,
    transmission: r.transmission,
    ownerType: "First Owner",
    price: r.price,
    mileageKmpl: r.mileage,
    resaleScore: resaleScores.get(`${r.brand}|${r.model}`) ?? 65,
  }));

  const BATCH = 1000;
  for (let i = 0; i < records.length; i += BATCH) {
    await db.insert(carsTable).values(records.slice(i, i + BATCH));
    console.log(`inserted ${Math.min(i + BATCH, records.length)} / ${records.length}`);
  }
  console.log(`seeded ${records.length} cars from CarDekho dataset.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
