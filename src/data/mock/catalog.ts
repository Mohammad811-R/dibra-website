import type { ClothSwatch, Cut } from "@/domain/catalog/types";
import { CLOTHS } from "./cloths";
import type { FabricsRepo, ModelsRepo } from "@/data/repos";

export const CUTS: Cut[] = [
  {
    id: "majlis",
    name: { en: "Al-Majlis", ar: "المجلس" },
    line: {
      en: "An easy, generous line you can sit in all evening.",
      ar: "تفصيلة مريحة وواسعة، تجلس فيها طول السهرة.",
    },
    fromPrice: 480,
    image: {
      src: "/img/occ-majlis-hd.jpg",
      position: "62% 55%",
      alt: {
        en: "A father pouring coffee for his own father in a Najdi majlis while a boy sleeps on the carpet beside them",
        ar: "أب يصب القهوة لأبوه في مجلس نجدي، وولد نايم على الزل جنبهم",
      },
    },
  },
  {
    id: "malka",
    name: { en: "Al-Malka", ar: "المِلكة" },
    line: {
      en: "For a malka or a wedding: a sharper collar, a finer cloth.",
      ar: "للمِلكة والزواج: ياقة أحدّ، وقماش أنعم.",
    },
    fromPrice: 690,
    image: {
      src: "/img/occ-malka-hd.jpg",
      alt: {
        en: "A man in a white thobe and black bisht walking toward a lit wedding doorway, seen from behind",
        ar: "رجّال بثوب أبيض وبشت أسود يمشي لباب زواج منوّر، من ورا",
      },
    },
  },
  {
    id: "eid",
    name: { en: "Al-Eid", ar: "العيد" },
    line: {
      en: "The Eid thobe, cut for you and your sons alike.",
      ar: "ثوب العيد، نفصّله لك ولعيالك بنفس الشكل.",
    },
    fromPrice: 520,
    image: {
      src: "/img/occ-eid-hd.jpg",
      position: "50% 10%",
      alt: {
        en: "A father’s hand straightening his young son’s collar on Eid morning",
        ar: "يد أب تعدّل ياقة ولده الصغير صباح العيد",
      },
    },
  },
  {
    id: "jumuah",
    name: { en: "Al-Jumu‘ah", ar: "الجَمعة" },
    line: {
      en: "Light and plain, for Friday prayer and the family lunch after.",
      ar: "خفيف وسادة، لصلاة الجمعة وغدا العيلة بعدها.",
    },
    fromPrice: 450,
    image: {
      src: "/img/occ-jumuah-hd.jpg",
      alt: {
        en: "Five men in white thobes and red shemagh walking in two groups toward a mud-brick mosque, seen from behind",
        ar: "خمسة رجاجيل بثياب بيض وأشمغة حمر يمشون جماعتين لمسجد طين، من ورا",
      },
    },
  },
  {
    id: "dawam",
    name: { en: "Al-Dawam", ar: "الدّوام" },
    line: {
      en: "A closer, cleaner line for the working week.",
      ar: "تفصيلة أقرب للجسم وأنظف، لأيام الدوام.",
    },
    fromPrice: 495,
    image: {
      src: "/img/occ-dawam-hd.jpg",
      alt: {
        en: "A man in a grey thobe walking into a glass office building in Riyadh, seen from behind",
        ar: "رجّال بثوب رمادي داخل مبنى مكاتب زجاج في الرياض، من ورا",
      },
    },
  },
  {
    id: "barr",
    name: { en: "Al-Barr", ar: "البَر" },
    line: {
      en: "Heavier cloth and room to move, for winter nights in the desert.",
      ar: "قماش أثقل ومساحة للحركة، لليالي الشتا في البر.",
    },
    fromPrice: 560,
    image: {
      src: "/img/occ-barr-hd.jpg",
      alt: {
        en: "A man in a dark brown winter thobe sitting by a desert campfire with a coffee dallah and cups",
        ar: "رجّال بثوب شتوي بني غامق جالس جنب نار في البر، ومعه دلة قهوة وفناجيل",
      },
    },
  },
];

export const SWATCHES: ClothSwatch[] = [
  { colour: "pearl", name: { en: "Pearl", ar: "اللؤلؤ" }, hex: "#F3F1EB", image: "/img/cloth-pearl-hd.jpg" },
  { colour: "ivory", name: { en: "Ivory", ar: "العاج" }, hex: "#ECE4D3", image: "/img/cloth-ivory-hd.jpg" },
  { colour: "sand", name: { en: "Sand", ar: "الرمل" }, hex: "#D8CAB0", image: "/img/cloth-sand-hd.jpg" },
  { colour: "cloud", name: { en: "Cloud", ar: "الغيم" }, hex: "#CFD1CF", image: "/img/cloth-cloud-hd.jpg" },
  { colour: "rock", name: { en: "Rock", ar: "الصخر" }, hex: "#8E8C86", image: "/img/cloth-rock-hd.jpg" },
  { colour: "mountain", name: { en: "Mountain", ar: "الجبل" }, hex: "#7B6F63", image: "/img/cloth-mountain-hd.jpg" },
  { colour: "coffee", name: { en: "Coffee", ar: "القهوة" }, hex: "#5B4636", image: "/img/cloth-coffee-hd.jpg" },
  { colour: "sidr", name: { en: "Sidr", ar: "السدر" }, hex: "#6E7457", image: "/img/cloth-sidr-hd.jpg" },
  { colour: "night", name: { en: "Night", ar: "الليل" }, hex: "#1E2735", image: "/img/cloth-night-hd.jpg" },
  { colour: "kohl", name: { en: "Kohl", ar: "الكحل" }, hex: "#222225", image: "/img/cloth-kohl-hd.jpg" },
];

export const mockModelsRepo: ModelsRepo = {
  async list() {
    return CUTS;
  },
  async get(id) {
    return CUTS.find((c) => c.id === id);
  },
};

export const mockFabricsRepo: FabricsRepo = {
  async swatches() {
    return SWATCHES;
  },
  async cloths() {
    return CLOTHS;
  },
  async cloth(id) {
    return CLOTHS.find((c) => c.id === id);
  },
};
