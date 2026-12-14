import type { Food } from "./schemas";

// CLAUDE.md rule 7: never present a number as checked when it isn't.
// Rough per-portion estimates for everyday food (CONTENT.md starter list). No source has been checked yet,
// so every item is `source: null, verified: false` and the app labels it "estimate".
// Prices are rough Jakarta estimates. A person checks sources in CP10 (ROADMAP M4).
const est = { source: null, verified: false } as const;

export const foods: Food[] = [
  // Warteg
  { id: "nasi_putih", name: "Nasi putih", place: "warteg", portion: "1 plate", grams: 150, kcal: 270, protein_g: 4.5, price_idr: 5000, lighter_version: "Half rice", ...est },
  { id: "nasi_putih_half", name: "Nasi putih, half", place: "warteg", portion: "half plate", grams: 75, kcal: 135, protein_g: 2.3, price_idr: 3000, lighter_version: null, ...est },
  { id: "tempe_goreng", name: "Tempe goreng", place: "warteg", portion: "1 piece", grams: 40, kcal: 130, protein_g: 8, price_idr: 2000, lighter_version: "Tempe orek or bacem", ...est },
  { id: "tempe_orek", name: "Tempe orek", place: "warteg", portion: "1 scoop", grams: 50, kcal: 150, protein_g: 8, price_idr: 3000, lighter_version: null, ...est },
  { id: "tahu_goreng", name: "Tahu goreng", place: "warteg", portion: "1 piece", grams: 40, kcal: 60, protein_g: 4, price_idr: 2000, lighter_version: "Steamed tofu", ...est },
  { id: "telur_dadar", name: "Telur dadar", place: "warteg", portion: "1 egg", grams: 60, kcal: 150, protein_g: 7, price_idr: 5000, lighter_version: "Boiled egg", ...est },
  { id: "telur_balado", name: "Telur balado", place: "warteg", portion: "1 egg", grams: 70, kcal: 140, protein_g: 7, price_idr: 6000, lighter_version: "Boiled egg", ...est },
  { id: "ayam_goreng", name: "Ayam goreng", place: "warteg", portion: "1 piece (thigh)", grams: 80, kcal: 230, protein_g: 18, price_idr: 12000, lighter_version: "Grilled or boiled chicken, skin off", ...est },
  { id: "ayam_bakar", name: "Ayam bakar / rebus", place: "warteg", portion: "1 piece (thigh)", grams: 80, kcal: 160, protein_g: 20, price_idr: 13000, lighter_version: null, ...est },
  { id: "ikan_goreng", name: "Ikan goreng", place: "warteg", portion: "1 piece", grams: 80, kcal: 180, protein_g: 18, price_idr: 10000, lighter_version: "Pepes or grilled fish", ...est },
  { id: "sayur_bening", name: "Sayur bening", place: "warteg", portion: "1 bowl", grams: 150, kcal: 40, protein_g: 2, price_idr: 4000, lighter_version: null, ...est },
  { id: "tumis_kangkung", name: "Tumis kangkung", place: "warteg", portion: "1 portion", grams: 100, kcal: 90, protein_g: 3, price_idr: 5000, lighter_version: "Sayur bening", ...est },
  { id: "sayur_asem", name: "Sayur asem", place: "warteg", portion: "1 bowl", grams: 150, kcal: 60, protein_g: 2, price_idr: 4000, lighter_version: null, ...est },
  { id: "kerupuk", name: "Kerupuk", place: "warteg", portion: "1 piece", grams: 10, kcal: 50, protein_g: 0.5, price_idr: 2000, lighter_version: "Skip it, or half", ...est },
  // Street food
  { id: "gorengan", name: "Gorengan (bakwan, tahu isi)", place: "kaki_lima", portion: "1 piece", grams: 40, kcal: 140, protein_g: 2, price_idr: 2000, lighter_version: "One piece, not three", ...est },
  { id: "gado_gado", name: "Gado-gado", place: "kaki_lima", portion: "1 plate, no lontong", grams: 300, kcal: 400, protein_g: 15, price_idr: 18000, lighter_version: "Less peanut sauce, extra egg", ...est },
  { id: "ketoprak", name: "Ketoprak", place: "kaki_lima", portion: "1 plate", grams: 350, kcal: 500, protein_g: 15, price_idr: 17000, lighter_version: "Half ketupat, less sauce", ...est },
  { id: "pecel", name: "Pecel", place: "kaki_lima", portion: "1 plate, no rice", grams: 250, kcal: 300, protein_g: 10, price_idr: 15000, lighter_version: "Less peanut sauce", ...est },
  { id: "soto_ayam", name: "Soto ayam", place: "kaki_lima", portion: "1 bowl, no rice", grams: 350, kcal: 250, protein_g: 18, price_idr: 18000, lighter_version: "Clear broth, no fried toppings", ...est },
  { id: "bubur_ayam", name: "Bubur ayam", place: "kaki_lima", portion: "1 bowl", grams: 350, kcal: 350, protein_g: 14, price_idr: 15000, lighter_version: "No cakwe or crackers, add egg", ...est },
  { id: "nasi_goreng", name: "Nasi goreng", place: "kaki_lima", portion: "1 plate", grams: 300, kcal: 600, protein_g: 18, price_idr: 20000, lighter_version: "Half portion with an egg and cucumber", ...est },
  { id: "mie_goreng", name: "Mie goreng", place: "kaki_lima", portion: "1 plate", grams: 300, kcal: 550, protein_g: 12, price_idr: 18000, lighter_version: "Mie rebus with extra vegetables", ...est },
  { id: "es_teh_manis", name: "Es teh manis", place: "kaki_lima", portion: "1 glass", grams: 250, kcal: 100, protein_g: 0, price_idr: 5000, lighter_version: "Es teh tawar (no sugar)", ...est },
  // Padang
  { id: "rendang", name: "Rendang", place: "padang", portion: "1 piece", grams: 50, kcal: 200, protein_g: 13, price_idr: 22000, lighter_version: "Ayam pop", ...est },
  { id: "ayam_pop", name: "Ayam pop", place: "padang", portion: "1 piece", grams: 80, kcal: 200, protein_g: 20, price_idr: 20000, lighter_version: null, ...est },
  { id: "daun_singkong", name: "Gulai daun singkong", place: "padang", portion: "1 portion", grams: 100, kcal: 80, protein_g: 3, price_idr: 6000, lighter_version: "Less gravy", ...est },
  // Minimarket
  { id: "roti_tawar", name: "Roti tawar", place: "minimarket", portion: "2 slices", grams: 50, kcal: 135, protein_g: 4, price_idr: 3000, lighter_version: null, ...est },
  { id: "pisang", name: "Pisang", place: "minimarket", portion: "1 banana", grams: 100, kcal: 92, protein_g: 1, price_idr: 3000, lighter_version: null, ...est },
  { id: "susu_uht", name: "Susu UHT", place: "minimarket", portion: "1 box, 200 ml", grams: 200, kcal: 130, protein_g: 6, price_idr: 6000, lighter_version: "Low-fat UHT milk", ...est },
  { id: "yogurt", name: "Yogurt drink", place: "minimarket", portion: "1 bottle, 150 ml", grams: 150, kcal: 120, protein_g: 4, price_idr: 10000, lighter_version: "Plain yogurt", ...est },
  // Ojol
  { id: "kopi_susu", name: "Kopi susu", place: "ojol", portion: "1 cup", grams: 250, kcal: 180, protein_g: 4, price_idr: 20000, lighter_version: "Less sugar, or black coffee", ...est },
  { id: "ayam_geprek", name: "Ayam geprek with rice", place: "ojol", portion: "1 portion", grams: 350, kcal: 650, protein_g: 28, price_idr: 25000, lighter_version: "Half rice, skip the skin", ...est },
  // Home
  { id: "telur_rebus", name: "Telur rebus", place: "rumah", portion: "1 egg", grams: 55, kcal: 85, protein_g: 7, price_idr: 2500, lighter_version: null, ...est },
];

/** CONTENT.md "Starter warteg packs". Values are summed from the foods above. */
export const wartegPacks = [
  { id: "pack_1", name: "Half rice, tempe, sayur bening, egg", food_ids: ["nasi_putih_half", "tempe_goreng", "sayur_bening", "telur_dadar"] },
  { id: "pack_2", name: "Half rice, tofu, kangkung, chicken", food_ids: ["nasi_putih_half", "tahu_goreng", "tumis_kangkung", "ayam_bakar"] },
  { id: "pack_3", name: "Half rice, tempe, sayur asem, fish", food_ids: ["nasi_putih_half", "tempe_goreng", "sayur_asem", "ikan_goreng"] },
];

/** CONTENT.md ordering tips. */
export const wartegTips = ["Half rice", "Little broth", "Pick sayur bening", "Fried batter snacks in moderation"];

/** CONTENT.md "Cheap home menus": one dish for the whole family, different portions. No numbers on purpose. */
export const homeMenus = [
  { id: "menu_1", name: "Vegetable omelette + tempe", dishes: ["Vegetable omelette", "Tempe"] },
  { id: "menu_2", name: "Chicken and vegetable soup + tofu", dishes: ["Chicken and vegetable soup", "Tofu"] },
  { id: "menu_3", name: "Grilled or fried fish + sayur asem + tempe", dishes: ["Grilled or fried fish", "Sayur asem", "Tempe"] },
];

export const plateGuide = { vegetables: "Half the plate", protein: "A quarter", rice: "A quarter" };
