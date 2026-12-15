import type { Food } from "./schemas";

// CLAUDE.md rule 7: never present a number as checked when it isn't.
// cp03 starter list: rough per-portion estimates for everyday food, so search has something to find.
// None has a checked source yet, so every item is `source: null, verified: false` and the app labels it "estimate".
// Sources (TKPI or product labels) come in CP05; a person checks them in CP10.
const estimate = { source: null, verified: false, price_idr: null } as const;

export const foods: Food[] = [
  { id: "nasi_putih", name: "Nasi putih", place: "warteg", portion: "1 plate", grams: 150, kcal: 270, protein_g: 4.5, lighter_version: "Half rice", ...estimate },
  { id: "nasi_putih_half", name: "Nasi putih, half", place: "warteg", portion: "half plate", grams: 75, kcal: 135, protein_g: 2.3, lighter_version: null, ...estimate },
  { id: "tempe_goreng", name: "Tempe goreng", place: "warteg", portion: "1 piece", grams: 40, kcal: 130, protein_g: 8, lighter_version: "Tempe bacem or orek", ...estimate },
  { id: "tahu_goreng", name: "Tahu goreng", place: "warteg", portion: "1 piece", grams: 40, kcal: 60, protein_g: 4, lighter_version: "Steamed tofu", ...estimate },
  { id: "telur_rebus", name: "Telur rebus", place: "rumah", portion: "1 egg", grams: 55, kcal: 85, protein_g: 7, lighter_version: null, ...estimate },
  { id: "telur_dadar", name: "Telur dadar", place: "warteg", portion: "1 egg", grams: 60, kcal: 150, protein_g: 7, lighter_version: "Boiled egg", ...estimate },
  { id: "ayam_goreng", name: "Ayam goreng", place: "warteg", portion: "1 piece (thigh)", grams: 80, kcal: 230, protein_g: 18, lighter_version: "Grilled or boiled chicken, skin off", ...estimate },
  { id: "ayam_bakar", name: "Ayam bakar / rebus", place: "warteg", portion: "1 piece (thigh)", grams: 80, kcal: 160, protein_g: 20, lighter_version: null, ...estimate },
  { id: "sayur_bening", name: "Sayur bening", place: "warteg", portion: "1 bowl", grams: 150, kcal: 40, protein_g: 2, lighter_version: null, ...estimate },
  { id: "tumis_kangkung", name: "Tumis kangkung", place: "warteg", portion: "1 portion", grams: 100, kcal: 90, protein_g: 3, lighter_version: "Sayur bening", ...estimate },
  { id: "pisang", name: "Pisang", place: "minimarket", portion: "1 banana", grams: 100, kcal: 92, protein_g: 1, lighter_version: null, ...estimate },
  { id: "susu_uht", name: "Susu UHT", place: "minimarket", portion: "1 box, 200 ml", grams: 200, kcal: 130, protein_g: 6, lighter_version: "Low-fat UHT milk", ...estimate },
  { id: "es_teh_manis", name: "Es teh manis", place: "kaki_lima", portion: "1 glass", grams: 250, kcal: 100, protein_g: 0, lighter_version: "Es teh tawar (no sugar)", ...estimate },
  { id: "gorengan", name: "Gorengan (bakwan, tahu isi)", place: "kaki_lima", portion: "1 piece", grams: 40, kcal: 140, protein_g: 2, lighter_version: null, ...estimate },
];
