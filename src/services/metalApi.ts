const API_KEY = "DBF3MWUCKN1ZPMMDGUYQ439MDGUYQ";
const BASE_URL = "https://api.metals.dev/v1";
const USE_MOCK = false;

export type MetalKey = "gold" | "silver" | "platinum" | "palladium";

export interface LatestMetalsResponse {
  status: string;
  currency: string;
  unit: string;
  metals: Record<string, number>;
  timestamps: { metal: string; currency: string };
}

export interface SpotRate {
  price: number;
  ask: number;
  bid: number;
  high: number;
  low: number;
  change: number;
  change_percent: number;
}

export interface SpotResponse {
  status: string;
  timestamp: string;
  currency: string;
  unit: string;
  metal: string;
  rate: SpotRate;
}

export interface MetalData {
  key: MetalKey;
  currency: string;
  price: number;
  price_gram_24k: number;
  price_gram_22k: number;
  price_gram_18k: number;
  ask: number;
  bid: number;
  high: number;
  low: number;
  change: number;
  change_pct: number;
  prev_close: number;
  open: number;
  timestamp: string;
  date: string;
  time: string;
}

export interface MetalMeta {
  key: MetalKey;
  label: string;
  symbol: string;
  color: string;
  bg: string;
  icon: string;
}

export const METALS: MetalMeta[] = [
  {
    key: "gold",
    label: "Gold",
    symbol: "XAU",
    color: "#F4A820",
    bg: "#1E1608",
    icon: "🥇",
  },
  {
    key: "silver",
    label: "Silver",
    symbol: "XAG",
    color: "#C0C0C0",
    bg: "#161819",
    icon: "🥈",
  },
  {
    key: "platinum",
    label: "Platinum",
    symbol: "XPT",
    color: "#7EC8E3",
    bg: "#0A1720",
    icon: "💎",
  },
  {
    key: "palladium",
    label: "Palladium",
    symbol: "XPD",
    color: "#D4A96A",
    bg: "#1A1208",
    icon: "⚗️",
  },
];

// Grams per troy ounce
const TROY_OZ_TO_GRAM = 31.1035;

function computeGramPrices(pricePerToz: number) {
  return {
    price_gram_24k: parseFloat((pricePerToz / TROY_OZ_TO_GRAM).toFixed(2)),
    price_gram_22k: parseFloat(
      ((pricePerToz / TROY_OZ_TO_GRAM) * (22 / 24)).toFixed(2),
    ),
    price_gram_18k: parseFloat(
      ((pricePerToz / TROY_OZ_TO_GRAM) * (18 / 24)).toFixed(2),
    ),
  };
}

function formatDateTime(isoString: string) {
  const d = new Date(isoString);
  return {
    date: d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    time: d.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
  };
}

const MOCK_DELAYS: Record<MetalKey, number> = {
  gold: 900,
  silver: 1500,
  platinum: 2000,
  palladium: 2600,
};

const MOCK_SPOT: Record<MetalKey, SpotRate> = {
  gold: {
    price: 275800,
    ask: 275850,
    bid: 275750,
    high: 277000,
    low: 274500,
    change: 1250,
    change_percent: 0.46,
  },
  silver: {
    price: 2760,
    ask: 2762,
    bid: 2758,
    high: 2785,
    low: 2740,
    change: 28,
    change_percent: 1.02,
  },
  platinum: {
    price: 81200,
    ask: 81250,
    bid: 81150,
    high: 81800,
    low: 80600,
    change: 600,
    change_percent: 0.74,
  },
  palladium: {
    price: 86800,
    ask: 86860,
    bid: 86740,
    high: 87900,
    low: 85900,
    change: 550,
    change_percent: 0.64,
  },
};

function buildMockData(key: MetalKey): MetalData {
  const spot = MOCK_SPOT[key];
  const now = new Date().toISOString();
  const { date, time } = formatDateTime(now);
  const jitter = (v: number) =>
    parseFloat((v * (1 + (Math.random() - 0.5) * 0.003)).toFixed(2));
  const livePrice = jitter(spot.price);
  return {
    key,
    currency: "INR",
    price: livePrice,
    ...computeGramPrices(livePrice),
    ask: jitter(spot.ask),
    bid: jitter(spot.bid),
    high: spot.high,
    low: spot.low,
    change: parseFloat((livePrice - (livePrice - spot.change)).toFixed(2)),
    change_pct: spot.change_percent,
    prev_close: parseFloat((livePrice - spot.change).toFixed(2)),
    open: spot.bid,
    timestamp: now,
    date,
    time,
  };
}

export async function fetchAllMetals(): Promise<Record<MetalKey, number>> {
  if (USE_MOCK) {
    const res: Record<MetalKey, number> = {} as any;
    METALS.forEach((m) => {
      res[m.key] = MOCK_SPOT[m.key].price;
    });
    return res;
  }

  const url = `${BASE_URL}/latest?api_key=${API_KEY}&currency=INR&unit=toz`;
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error_message ?? `HTTP ${response.status}`);
  }

  const json: LatestMetalsResponse = await response.json();
  if (json.status !== "success") throw new Error("API returned failure status");

  return {
    gold: json.metals["gold"] ?? 0,
    silver: json.metals["silver"] ?? 0,
    platinum: json.metals["platinum"] ?? 0,
    palladium: json.metals["palladium"] ?? 0,
  };
}

export async function fetchMetalSpot(key: MetalKey): Promise<MetalData> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, MOCK_DELAYS[key]));
    if (Math.random() < 0.05) throw new Error("Network timeout. Tap to retry.");
    return buildMockData(key);
  }

  const url = `${BASE_URL}/metal/spot?api_key=${API_KEY}&metal=${key}&currency=INR`;
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error_message ?? `HTTP ${response.status}`);
  }

  const json: SpotResponse = await response.json();
  if (json.status !== "success") throw new Error("API returned failure status");

  const { rate, timestamp } = json;
  const { date, time } = formatDateTime(timestamp);

  return {
    key,
    currency: "INR",
    price: rate.price,
    ...computeGramPrices(rate.price),
    ask: rate.ask,
    bid: rate.bid,
    high: rate.high,
    low: rate.low,
    change: rate.change,
    change_pct: rate.change_percent,
    prev_close: parseFloat((rate.price - rate.change).toFixed(2)),
    open: rate.bid,
    timestamp,
    date,
    time,
  };
}

export function priceToMetalData(key: MetalKey, price: number): MetalData {
  const now = new Date().toISOString();
  const { date, time } = formatDateTime(now);
  return {
    key,
    currency: "INR",
    price,
    ...computeGramPrices(price),
    ask: price,
    bid: price,
    high: price,
    low: price,
    change: 0,
    change_pct: 0,
    prev_close: price,
    open: price,
    timestamp: now,
    date,
    time,
  };
}
