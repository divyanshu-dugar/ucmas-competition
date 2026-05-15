export type Formula =
  | "Without Formula"
  | "+SF"
  | "+/- SF"
  | "+BF"
  | "Mixed Family"
  | "Free";

export type Mode = "Mental" | "Abacus" | "Mental OR Abacus" | "Abacus Only";

export interface Round {
  index: number;
  digits: number;
  rowOptions: number[];
  formula?: Formula;
}

export interface CategoryGroup {
  id: string;
  name: string;
  letters: string;
  description: string;
  mode: Mode;
  formulas?: string;
  rounds: Round[];
}

export const CATEGORIES: CategoryGroup[] = [
  {
    id: "pre-foundation",
    name: "Pre-Foundation",
    letters: "U, Z",
    description: "Current Junior1, Junior2, Basic",
    mode: "Abacus Only",
    formulas: "+/- Small Friend (from 2026)",
    rounds: [
      { index: 1, digits: 1, rowOptions: [3, 5, 7], formula: "Without Formula" },
      { index: 2, digits: 1, rowOptions: [9, 12, 15], formula: "Without Formula" },
      { index: 3, digits: 1, rowOptions: [5, 7, 9], formula: "+SF" },
      { index: 4, digits: 1, rowOptions: [12, 15], formula: "+SF" },
      { index: 5, digits: 1, rowOptions: [7, 9, 12], formula: "+/- SF" },
      { index: 6, digits: 2, rowOptions: [3, 5, 7], formula: "+SF" },
      { index: 7, digits: 2, rowOptions: [3, 5, 7], formula: "+/- SF" },
      { index: 8, digits: 2, rowOptions: [9, 12, 15], formula: "+/- SF" },
      { index: 9, digits: 2, rowOptions: [17, 20], formula: "+/- SF" },
    ],
  },
  {
    id: "foundation",
    name: "Foundation",
    letters: "A, V, B",
    description: "Junior 3, Elementary A & Elementary B",
    mode: "Mental OR Abacus",
    formulas: "+/- Small Friend, +Big Friend, +Mixed Family (from 2026)",
    rounds: [
      { index: 1, digits: 1, rowOptions: [3, 5, 7], formula: "+/- SF" },
      { index: 2, digits: 1, rowOptions: [9, 12, 15], formula: "+/- SF" },
      { index: 3, digits: 2, rowOptions: [3, 5, 7], formula: "+/- SF" },
      { index: 4, digits: 1, rowOptions: [20, 25], formula: "+BF" },
      { index: 5, digits: 2, rowOptions: [9, 12, 15], formula: "+BF" },
      { index: 6, digits: 2, rowOptions: [20, 25], formula: "+BF" },
      { index: 7, digits: 3, rowOptions: [3, 5, 7], formula: "Mixed Family" },
      { index: 8, digits: 3, rowOptions: [9, 12, 15], formula: "Mixed Family" },
      { index: 9, digits: 3, rowOptions: [17, 20, 22, 25], formula: "Mixed Family" },
    ],
  },
  {
    id: "construction",
    name: "Construction",
    letters: "C, D, E",
    description: "Intermediate A & B, Higher A",
    mode: "Mental",
    rounds: buildAdvancedRounds(),
  },
  {
    id: "advance",
    name: "Advance",
    letters: "F, G, H, I",
    description: "Higher B, Advance & Graduate",
    mode: "Mental",
    rounds: buildAdvancedRounds(),
  },
];

function buildAdvancedRounds(): Round[] {
  return [
    { index: 1, digits: 1, rowOptions: [5, 7, 9, 12, 15], formula: "Free" },
    { index: 2, digits: 2, rowOptions: [5, 7], formula: "Free" },
    { index: 3, digits: 1, rowOptions: [17, 20], formula: "Free" },
    { index: 4, digits: 2, rowOptions: [9, 12, 15], formula: "Free" },
    { index: 5, digits: 3, rowOptions: [5, 7], formula: "Free" },
    { index: 6, digits: 2, rowOptions: [17, 20], formula: "Free" },
    { index: 7, digits: 3, rowOptions: [9, 12, 50], formula: "Free" },
    { index: 8, digits: 4, rowOptions: [5, 7], formula: "Free" },
    { index: 9, digits: 3, rowOptions: [15, 17, 20], formula: "Free" },
    { index: 10, digits: 4, rowOptions: [9, 12, 15, 17], formula: "Free" },
    { index: 11, digits: 4, rowOptions: [20, 25], formula: "Free" },
    { index: 12, digits: 5, rowOptions: [5, 7, 9], formula: "Free" },
  ];
}

export function findCategory(id: string) {
  return CATEGORIES.find((c) => c.id === id);
}
