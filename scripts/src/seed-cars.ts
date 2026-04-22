import { db, carsTable } from "@workspace/db";

type Seed = {
  brand: string;
  model: string;
  basePrice: number;
  fuelType: string;
  transmission: string;
  mileage: number;
  resale: number;
};

const SEEDS: Seed[] = [
  { brand: "Maruti Suzuki", model: "Swift", basePrice: 700000, fuelType: "Petrol", transmission: "Manual", mileage: 22, resale: 82 },
  { brand: "Maruti Suzuki", model: "Baleno", basePrice: 800000, fuelType: "Petrol", transmission: "Manual", mileage: 21, resale: 80 },
  { brand: "Maruti Suzuki", model: "Dzire", basePrice: 850000, fuelType: "Petrol", transmission: "Manual", mileage: 23, resale: 78 },
  { brand: "Maruti Suzuki", model: "Brezza", basePrice: 1100000, fuelType: "Petrol", transmission: "Automatic", mileage: 18, resale: 79 },
  { brand: "Maruti Suzuki", model: "Alto", basePrice: 450000, fuelType: "Petrol", transmission: "Manual", mileage: 24, resale: 75 },
  { brand: "Hyundai", model: "i20", basePrice: 950000, fuelType: "Petrol", transmission: "Manual", mileage: 20, resale: 74 },
  { brand: "Hyundai", model: "Creta", basePrice: 1500000, fuelType: "Diesel", transmission: "Automatic", mileage: 18, resale: 76 },
  { brand: "Hyundai", model: "Verna", basePrice: 1300000, fuelType: "Petrol", transmission: "Automatic", mileage: 19, resale: 70 },
  { brand: "Hyundai", model: "Venue", basePrice: 1100000, fuelType: "Petrol", transmission: "Manual", mileage: 18, resale: 72 },
  { brand: "Tata", model: "Nexon", basePrice: 1200000, fuelType: "Petrol", transmission: "Manual", mileage: 17, resale: 70 },
  { brand: "Tata", model: "Punch", basePrice: 800000, fuelType: "Petrol", transmission: "Manual", mileage: 19, resale: 71 },
  { brand: "Tata", model: "Harrier", basePrice: 1900000, fuelType: "Diesel", transmission: "Automatic", mileage: 16, resale: 65 },
  { brand: "Tata", model: "Nexon EV", basePrice: 1700000, fuelType: "Electric", transmission: "Automatic", mileage: 30, resale: 68 },
  { brand: "Mahindra", model: "Scorpio", basePrice: 1700000, fuelType: "Diesel", transmission: "Manual", mileage: 14, resale: 78 },
  { brand: "Mahindra", model: "XUV700", basePrice: 2200000, fuelType: "Diesel", transmission: "Automatic", mileage: 15, resale: 75 },
  { brand: "Mahindra", model: "Thar", basePrice: 1600000, fuelType: "Diesel", transmission: "Manual", mileage: 15, resale: 86 },
  { brand: "Mahindra", model: "XUV300", basePrice: 1100000, fuelType: "Diesel", transmission: "Manual", mileage: 18, resale: 70 },
  { brand: "Honda", model: "City", basePrice: 1300000, fuelType: "Petrol", transmission: "Automatic", mileage: 18, resale: 72 },
  { brand: "Honda", model: "Amaze", basePrice: 850000, fuelType: "Petrol", transmission: "Manual", mileage: 20, resale: 70 },
  { brand: "Honda", model: "Elevate", basePrice: 1250000, fuelType: "Petrol", transmission: "Manual", mileage: 17, resale: 68 },
  { brand: "Toyota", model: "Innova", basePrice: 2400000, fuelType: "Diesel", transmission: "Manual", mileage: 13, resale: 88 },
  { brand: "Toyota", model: "Fortuner", basePrice: 4200000, fuelType: "Diesel", transmission: "Automatic", mileage: 12, resale: 90 },
  { brand: "Toyota", model: "Glanza", basePrice: 800000, fuelType: "Petrol", transmission: "Manual", mileage: 22, resale: 78 },
  { brand: "Kia", model: "Seltos", basePrice: 1500000, fuelType: "Petrol", transmission: "Automatic", mileage: 17, resale: 73 },
  { brand: "Kia", model: "Sonet", basePrice: 1100000, fuelType: "Petrol", transmission: "Manual", mileage: 18, resale: 71 },
  { brand: "Kia", model: "Carens", basePrice: 1450000, fuelType: "Petrol", transmission: "Manual", mileage: 17, resale: 68 },
  { brand: "Volkswagen", model: "Polo", basePrice: 850000, fuelType: "Petrol", transmission: "Manual", mileage: 17, resale: 65 },
  { brand: "Volkswagen", model: "Virtus", basePrice: 1400000, fuelType: "Petrol", transmission: "Automatic", mileage: 18, resale: 64 },
  { brand: "Skoda", model: "Slavia", basePrice: 1450000, fuelType: "Petrol", transmission: "Automatic", mileage: 19, resale: 63 },
  { brand: "Skoda", model: "Kushaq", basePrice: 1500000, fuelType: "Petrol", transmission: "Manual", mileage: 17, resale: 62 },
  { brand: "Renault", model: "Kwid", basePrice: 500000, fuelType: "Petrol", transmission: "Manual", mileage: 22, resale: 58 },
  { brand: "Renault", model: "Kiger", basePrice: 850000, fuelType: "Petrol", transmission: "Manual", mileage: 19, resale: 58 },
  { brand: "Nissan", model: "Magnite", basePrice: 800000, fuelType: "Petrol", transmission: "Manual", mileage: 20, resale: 60 },
  { brand: "MG", model: "Hector", basePrice: 1900000, fuelType: "Petrol", transmission: "Automatic", mileage: 14, resale: 60 },
  { brand: "MG", model: "ZS EV", basePrice: 2300000, fuelType: "Electric", transmission: "Automatic", mileage: 28, resale: 62 },
  { brand: "BMW", model: "3 Series", basePrice: 5500000, fuelType: "Petrol", transmission: "Automatic", mileage: 12, resale: 60 },
  { brand: "BMW", model: "X1", basePrice: 4800000, fuelType: "Diesel", transmission: "Automatic", mileage: 14, resale: 62 },
  { brand: "Mercedes-Benz", model: "C-Class", basePrice: 6200000, fuelType: "Petrol", transmission: "Automatic", mileage: 11, resale: 58 },
  { brand: "Mercedes-Benz", model: "GLA", basePrice: 5000000, fuelType: "Petrol", transmission: "Automatic", mileage: 13, resale: 60 },
  { brand: "Audi", model: "A4", basePrice: 5800000, fuelType: "Petrol", transmission: "Automatic", mileage: 12, resale: 56 },
];

const OWNER_TYPES = ["First Owner", "Second Owner", "Third Owner"];
const CURRENT_YEAR = 2026;

function jitter(value: number, pct: number, rng: () => number): number {
  const delta = (rng() * 2 - 1) * pct;
  return value * (1 + delta);
}

function depreciate(year: number): number {
  const age = Math.max(0, CURRENT_YEAR - year);
  return Math.pow(0.88, age);
}

function kmsAdj(kms: number): number {
  if (kms <= 20000) return 1.05;
  if (kms <= 50000) return 1.0;
  if (kms <= 80000) return 0.92;
  if (kms <= 120000) return 0.82;
  return 0.7;
}

const ownerFactor: Record<string, number> = {
  "First Owner": 1.0,
  "Second Owner": 0.9,
  "Third Owner": 0.78,
};

function rngFromSeed(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

async function main() {
  const existing = await db.$count(carsTable);
  if (existing > 0) {
    console.log(`cars table already has ${existing} rows; skipping seed.`);
    return;
  }
  const rows: (typeof carsTable.$inferInsert)[] = [];
  const rng = rngFromSeed(42);
  for (const seed of SEEDS) {
    for (let i = 0; i < 6; i++) {
      const year = 2014 + Math.floor(rng() * 12);
      const owner = OWNER_TYPES[Math.floor(rng() * OWNER_TYPES.length)] ?? "First Owner";
      const kms = Math.round((CURRENT_YEAR - year) * (8000 + rng() * 9000));
      const factor = depreciate(year) * kmsAdj(kms) * (ownerFactor[owner] ?? 0.95);
      const price = Math.round(jitter(seed.basePrice * factor, 0.1, rng));
      rows.push({
        brand: seed.brand,
        model: seed.model,
        year,
        kmsDriven: kms,
        fuelType: seed.fuelType,
        transmission: seed.transmission,
        ownerType: owner,
        price,
        mileageKmpl: Math.round(jitter(seed.mileage, 0.08, rng) * 10) / 10,
        resaleScore: Math.max(40, Math.min(95, Math.round(jitter(seed.resale, 0.05, rng)))),
      });
    }
  }
  await db.insert(carsTable).values(rows);
  console.log(`seeded ${rows.length} cars across ${SEEDS.length} models`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
