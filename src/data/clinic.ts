// All facts come from veon/client.json (ids in comments). Nothing here is invented.
export const clinic = {
  name: "Ліей-Дент",
  // company.contacts.phones[0], also Viber
  phone: { href: "tel:+380980344993", text: "+38 098 034 49 93", e164: "+380980344993" },
  // company.contacts.phones[1]
  phoneCity: { href: "tel:+380322328117", text: "(032) 232-81-17", e164: "+380322328117" },
  viber: "viber://chat?number=%2B380980344993",
  email: "liej-dent@ukr.net",
  // company.contacts.addresses[0], W-F014
  street: "проспект Червоної Калини, 64",
  city: "Львів",
  district: "Сихів",
  geo: { lat: 49.79112, lng: 24.05791 },
  map: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Ліей-Дент, проспект Червоної Калини, 64, Львів"),
  // socials, all confirmed in client.json
  facebook: "https://www.facebook.com/liej.dent.stomatologicna.klinika/",
  facebookPage: "https://www.facebook.com/liejdent/",
  instagram: "https://www.instagram.com/liej_dent/",
};

export type PriceRow = { name: string; price?: string };
export type ServiceGroup = {
  id: string;
  title: string;
  lead: string; // the largest element after the title
  leadNote: string;
  rows: PriceRow[];
  more: string[];
  wide?: boolean;
  extra?: { text: string; href: string };
};

// Prices W-F007, consultation condition C-005, composition company.products_services
export const services: ServiceGroup[] = [
  {
    id: "likuvannya",
    title: "Лікування",
    lead: "від 2 800 грн",
    leadNote: "лікування карієсу, одна поверхня",
    rows: [
      { name: "Лікування карієсу (I поверхня)", price: "2 800 грн" },
      { name: "Робота в каналі з мікроскопом", price: "3 500 грн" },
      { name: "Анестезія, наркоз і седація" },
      { name: "Лікування пульпіту" },
    ],
    more: ["Лікування каналів зуба", "Лікування під мікроскопом"],
    wide: true,
  },
  {
    id: "gigiyena",
    title: "Гігієна і ясна",
    lead: "2 200 грн",
    leadNote: "професійна гігієна AirFlow",
    rows: [
      { name: "Професійна гігієна AirFlow", price: "2 200 грн" },
      { name: "Vector-терапія ясен" },
    ],
    more: [],
  },
  {
    id: "dytyacha",
    title: "Дитяча стоматологія",
    lead: "від першого зуба",
    leadNote: "дитячий прийом",
    rows: [
      { name: "Карієс молочних зубів" },
      { name: "Видалення молочного зуба" },
      { name: "Лікування під наркозом" },
      { name: "Седація закисом азоту" },
    ],
    more: [],
  },
  {
    id: "vidnovlennya",
    title: "Відновлення",
    lead: "від 4 500 грн",
    leadNote: "коронка металокерамічна",
    rows: [
      { name: "Коронка металокерамічна", price: "4 500 грн" },
      { name: "Коронка цирконієва", price: "9 100 грн" },
      { name: "Реставрація зубів" },
      { name: "Мостовидні протези" },
    ],
    more: ["Керамічні коронки", "Знімні протези"],
    wide: true,
    extra: { text: "Імплантація: ціни за етапами", href: "#implants" },
  },
  {
    id: "ortodontiya",
    title: "Ортодонтія",
    lead: "700 грн",
    leadNote: "консультація ортодонта",
    rows: [
      { name: "Консультація ортодонта", price: "700 грн" },
      { name: "Металева брекет-система, одна щелепа", price: "22 800 грн" },
      { name: "Елайнери" },
      { name: "Керамічні та самолігуючі брекети" },
    ],
    more: ["Ретейнери"],
  },
  {
    id: "diagnostyka",
    title: "Діагностика і хірургія",
    lead: "500 грн",
    leadNote: "консультація стоматолога",
    rows: [
      { name: "Консультація стоматолога", price: "500 грн" },
      { name: "Панорамний знімок", price: "380 грн" },
      { name: "КТ-діагностика на власному 3D КТ" },
      { name: "Видалення зуба мудрості" },
    ],
    more: ["Видалення ретинованого зуба"],
  },
];

// W-F008: I stage / II stage per brand; Osstem on consultation
export const implantBrands = [
  { id: "megagen", name: "MegaGen", stage1: "15 500", stage2: "15 500" },
  { id: "straumann", name: "Straumann", stage1: "25 000", stage2: "25 000" },
  { id: "roxolid", name: "Straumann Roxolid", stage1: "31 500", stage2: "31 500" },
  { id: "osstem", name: "Osstem", stage1: null, stage2: null },
] as const;

// W-F012
export const insurers = [
  "ЄвроАсистанс",
  "Альфа-Ассістанс А",
  "Альфа-Страхування",
  "Просто-страхування",
  "Альянс Україна",
  "Нова",
  "СОС Сервіс Україна",
  "Прем'єр-Асістанс",
  "ТАС",
];
