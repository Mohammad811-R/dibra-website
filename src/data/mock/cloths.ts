import type { Cloth } from "@/domain/catalog/types";

export const CLOTHS: Cloth[] = [
  { id: "pearl-royal", colour: "pearl", name: { en: "Pearl Royal", ar: "اللؤلؤ الملكي" }, mill: "japan", season: "all", addOn: 0, available: true, material: "satin", dark: false, image: "/img/cloth-pearl.jpg" },
  { id: "pearl-fine", colour: "pearl", name: { en: "Pearl Fine", ar: "اللؤلؤ الناعم" }, mill: "japan", season: "summer", addOn: 90, available: true, material: "satin", dark: false, image: "/img/cloth-pearl.jpg" },
  { id: "ivory-cotton", colour: "ivory", name: { en: "Ivory Cotton", ar: "العاج قطن" }, mill: "england", season: "cotton", addOn: 160, available: true, material: "cotton", dark: false, image: "/img/cloth-ivory.jpg" },
  { id: "sand", colour: "sand", name: { en: "Sand", ar: "الرمل" }, mill: "korea", season: "all", addOn: 60, available: true, material: "poly", dark: false, image: "/img/cloth-sand.jpg" },
  { id: "cloud", colour: "cloud", name: { en: "Cloud", ar: "الغيم" }, mill: "japan", season: "all", addOn: 60, available: true, material: "poly", dark: false, image: "/img/cloth-cloud.jpg" },
  { id: "rock", colour: "rock", name: { en: "Rock", ar: "الصخر" }, mill: "korea", season: "winter", addOn: 120, available: true, material: "poly", dark: true, image: "/img/cloth-rock.jpg" },
  { id: "mountain-wool", colour: "mountain", name: { en: "Mountain Wool", ar: "الجبل صوف" }, mill: "england", season: "wool", addOn: 220, available: true, material: "wool", dark: true, image: "/img/cloth-mountain.jpg" },
  { id: "coffee", colour: "coffee", name: { en: "Coffee", ar: "القهوة" }, mill: "korea", season: "winter", addOn: 120, available: true, material: "poly", dark: true, image: "/img/cloth-coffee.jpg" },
  { id: "sidr", colour: "sidr", name: { en: "Sidr", ar: "السدر" }, mill: "japan", season: "all", addOn: 90, available: true, material: "poly", dark: true, image: "/img/cloth-sidr.jpg" },
  { id: "night", colour: "night", name: { en: "Night", ar: "الليل" }, mill: "japan", season: "winter", addOn: 0, available: false, material: "poly", dark: true, image: "/img/cloth-night.jpg" },
];
