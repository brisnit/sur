import type { MenuItem, ModifierGroup } from "@/lib/types";

/**
 * Demonstration café menu.
 * Sur's café menu and prices are not published on surcoffee.com; ordering runs on Square Online.
 * In production, menu items and modifiers sync from the Square Catalog API and the ids below map
 * to `squareItemId` / modifier list ids. All prices here are illustrative.
 */
export const modifierGroups: Record<string, ModifierGroup> = {
  size: {
    id: "size",
    label: "Size",
    type: "single",
    options: [
      { id: "8oz", label: "8 oz", price: 0 },
      { id: "12oz", label: "12 oz", price: 0.75 },
      { id: "16oz", label: "16 oz", price: 1.5 },
    ],
    default: "12oz",
  },
  milk: {
    id: "milk",
    label: "Milk",
    type: "single",
    options: [
      { id: "whole", label: "Whole", price: 0 },
      { id: "nonfat", label: "Nonfat", price: 0 },
      { id: "oat", label: "Oat", price: 0.85 },
      { id: "almond", label: "Almond", price: 0.85 },
      { id: "coconut", label: "Coconut", price: 0.85 },
      { id: "none", label: "No milk", price: 0 },
    ],
    default: "whole",
  },
  shots: {
    id: "shots",
    label: "Espresso shots",
    type: "stepper",
    options: [{ id: "shot", label: "Extra shot", price: 1.25 }],
    default: 2,
    min: 1,
    max: 5,
  },
  sweetness: {
    id: "sweetness",
    label: "Sweetness",
    type: "single",
    options: [
      { id: "none", label: "Unsweetened", price: 0 },
      { id: "light", label: "Light", price: 0 },
      { id: "regular", label: "Regular", price: 0 },
      { id: "extra", label: "Extra", price: 0 },
    ],
    default: "regular",
  },
  syrups: {
    id: "syrups",
    label: "Syrups",
    type: "multi",
    options: [
      { id: "vanilla", label: "House vanilla", price: 0.75 },
      { id: "honey", label: "Local honey", price: 0.75 },
      { id: "brown-sugar", label: "Brown sugar", price: 0.75 },
      { id: "lavender", label: "Lavender", price: 0.75 },
      { id: "mocha", label: "Dark mocha", price: 0.75 },
    ],
    default: [],
  },
  ice: {
    id: "ice",
    label: "Ice",
    type: "single",
    options: [
      { id: "light", label: "Light ice", price: 0 },
      { id: "regular", label: "Regular", price: 0 },
      { id: "extra", label: "Extra ice", price: 0 },
    ],
    default: "regular",
  },
  temp: {
    id: "temp",
    label: "Temperature",
    type: "single",
    options: [
      { id: "warm", label: "Warm", price: 0 },
      { id: "regular", label: "Regular", price: 0 },
      { id: "extra-hot", label: "Extra hot", price: 0 },
    ],
    default: "regular",
  },
  warm: {
    id: "warm",
    label: "Warmed",
    type: "single",
    options: [
      { id: "warmed", label: "Warmed", price: 0 },
      { id: "as-is", label: "As is", price: 0 },
    ],
    default: "warmed",
  },
};

const espressoMods = ["size", "milk", "shots", "sweetness", "syrups", "ice", "temp"];

export const menuCategories = [
  "Espresso",
  "Hot Coffee",
  "Iced Coffee",
  "Cold Brew",
  "Matcha",
  "Tea",
  "Specialty",
  "Seasonal",
  "Pastries",
  "Breakfast",
  "Grab & Go",
  "Whole Bean",
] as const;

export const menu: MenuItem[] = [
  { id: "latte", name: "Latte", category: "Espresso", description: "Uppers espresso, steamed milk, thin microfoam.", price: 5.25, temps: ["hot", "iced"], modifiers: espressoMods, image: "coffee-rosetta", popular: true },
  { id: "cortado", name: "Cortado", category: "Espresso", description: "Equal parts espresso and warm milk. Small and serious.", price: 4.5, temps: ["hot"], modifiers: ["milk", "shots", "temp"], image: "coffee-cortado-top" },
  { id: "cappuccino", name: "Cappuccino", category: "Espresso", description: "Espresso under a deep cap of foam.", price: 4.95, temps: ["hot"], modifiers: ["size", "milk", "shots", "sweetness", "syrups", "temp"], image: "coffee-rosetta" },
  { id: "americano", name: "Americano", category: "Espresso", description: "Two shots, hot water, nothing to hide.", price: 3.95, temps: ["hot", "iced"], modifiers: ["size", "shots", "ice", "temp"], image: "coffee-tamp" },
  { id: "espresso", name: "Espresso", category: "Espresso", description: "A double of the Uppers Blend.", price: 3.5, temps: ["hot"], modifiers: ["shots"], image: "coffee-tamp" },
  { id: "mocha", name: "Dark Mocha", category: "Espresso", description: "Espresso, house dark chocolate, steamed milk.", price: 5.75, temps: ["hot", "iced"], modifiers: espressoMods, image: "coffee-cortado-top" },
  { id: "drip", name: "Drip Coffee", category: "Hot Coffee", description: "Gaviota House Blend, brewed fresh all morning.", price: 3.25, temps: ["hot"], modifiers: ["size", "milk"], image: "coffee-pourover-bar", popular: true },
  { id: "pourover", name: "Pour Over", category: "Hot Coffee", description: "Today's single origin, brewed by hand. Ask what's on.", price: 5.5, temps: ["hot"], modifiers: ["milk"], image: "coffee-pourover-counter" },
  { id: "iced-latte", name: "Iced Latte", category: "Iced Coffee", description: "Espresso poured over cold milk and ice.", price: 5.5, temps: ["iced"], modifiers: espressoMods, image: "coffee-iced-terrace", popular: true },
  { id: "iced-americano", name: "Iced Americano", category: "Iced Coffee", description: "Two shots over ice and cold water.", price: 4.25, temps: ["iced"], modifiers: ["size", "shots", "ice", "sweetness"], image: "coffee-iced-to-go" },
  { id: "cold-brew", name: "Cold Brew", category: "Cold Brew", description: "Dawn Patrol steeped eighteen hours. Smooth and strong.", price: 4.75, temps: ["iced"], modifiers: ["size", "milk", "sweetness", "ice"], image: "coffee-iced-to-go", popular: true },
  { id: "honey-cold-brew", name: "Honey Oat Cold Brew", category: "Cold Brew", description: "Cold brew, local honey, a pour of oat milk.", price: 5.95, temps: ["iced"], modifiers: ["size", "sweetness", "ice"], image: "coffee-iced-terrace" },
  { id: "matcha-latte", name: "Matcha Latte", category: "Matcha", description: "Ceremonial-grade matcha whisked to order.", price: 5.75, temps: ["hot", "iced"], modifiers: ["size", "milk", "sweetness", "syrups", "ice"], image: "coffee-matcha-art", popular: true },
  { id: "lavender-matcha", name: "Lavender Matcha", category: "Matcha", description: "Matcha, house lavender, oat milk.", price: 6.25, temps: ["hot", "iced"], modifiers: ["size", "milk", "sweetness", "ice"], image: "coffee-matcha-art" },
  { id: "chai", name: "Chai Latte", category: "Tea", description: "Spiced black tea concentrate with steamed milk.", price: 5.25, temps: ["hot", "iced"], modifiers: ["size", "milk", "sweetness", "ice"], image: "coffee-cortado-top" },
  { id: "tea", name: "Loose Leaf Tea", category: "Tea", description: "Earl grey, jasmine green or chamomile.", price: 3.5, temps: ["hot", "iced"], modifiers: ["size", "sweetness"], image: "coffee-drip-bag" },
  { id: "dawn-patrol-shot", name: "The Dawn Patrol", category: "Specialty", description: "Two shots, brown sugar, oat milk, over ice. Built for the parking lot.", price: 6.25, temps: ["iced"], modifiers: espressoMods, image: "coffee-iced-terrace", tags: ["House signature"] },
  { id: "salted-honey-latte", name: "Salted Honey Latte", category: "Specialty", description: "Local honey, a pinch of sea salt, espresso and milk.", price: 6.25, temps: ["hot", "iced"], modifiers: espressoMods, image: "coffee-rosetta", tags: ["House signature"] },
  { id: "crooked-tree-latte", name: "Crooked Tree Latte", category: "Seasonal", description: "Salted caramel, brown sugar and our holiday blend.", price: 6.5, temps: ["hot", "iced"], modifiers: espressoMods, image: "coffee-cortado-top", seasonal: true },
  { id: "spiced-cold-foam", name: "Spiced Cold Foam Cold Brew", category: "Seasonal", description: "Cold brew under cinnamon-nutmeg cold foam.", price: 6.25, temps: ["iced"], modifiers: ["size", "sweetness", "ice"], image: "coffee-iced-to-go", seasonal: true },
  { id: "croissant", name: "Butter Croissant", category: "Pastries", description: "Laminated, flaky, delivered from a local bakery every morning.", price: 4.5, temps: [], modifiers: ["warm"], image: undefined },
  { id: "banana-bread", name: "Banana Bread", category: "Pastries", description: "Brown butter, walnuts, thick slice.", price: 4.25, temps: [], modifiers: ["warm"] },
  { id: "morning-bun", name: "Cardamom Morning Bun", category: "Pastries", description: "Orange zest and cardamom sugar.", price: 4.75, temps: [], modifiers: ["warm"] },
  { id: "breakfast-burrito", name: "Breakfast Burrito", category: "Breakfast", description: "Eggs, potato, cheddar, salsa roja. Veg option available.", price: 11.5, temps: [], modifiers: ["warm"], popular: true },
  { id: "avocado-toast", name: "Avocado Toast", category: "Breakfast", description: "Sourdough, avocado, chili crunch, lemon.", price: 10.5, temps: [], modifiers: [] },
  { id: "overnight-oats", name: "Overnight Oats", category: "Grab & Go", description: "Oats, chia, coconut yogurt, berries.", price: 7.5, temps: [], modifiers: [] },
  { id: "energy-bar", name: "Trail Bar", category: "Grab & Go", description: "Dates, almonds, cacao. For the pocket of your wetsuit-adjacent jacket.", price: 3.75, temps: [], modifiers: [] },
  { id: "bean-gaviota", name: "Gaviota — 12 oz bag", category: "Whole Bean", description: "Take the house blend home. Ground to order at the bar.", price: 19, temps: [], modifiers: [] },
  { id: "bean-dawn-patrol", name: "Dawn Patrol — 12 oz bag", category: "Whole Bean", description: "Dark roast, whole bean.", price: 18, temps: [], modifiers: [] },
];

export const menuItemById = (id: string) => menu.find((m) => m.id === id);

/** Items not offered at a given café (demo availability rules). */
export const unavailableAt: Record<string, string[]> = {
  bashams: ["breakfast-burrito", "avocado-toast", "pourover", "overnight-oats"],
  "ob-beans": ["lavender-matcha"],
};
