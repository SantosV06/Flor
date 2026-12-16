/** Aesthetic Cute — modelo de costos (Ciudad de Panamá, apertura enero 2027). */

export const company = {
  name: "Aesthetic Cute",
  legal: "Aesthetic Cute, S.A.",
  tagline: "Flores suaves, cuentas claras.",
  place: "Calle Uruguay, Bella Vista, Ciudad de Panamá",
  area: "48 m²",
  open: "enero de 2027",
  course: "Control de Costos",
  professor: "José Camarena R.",
  student: "Felipe Santo",
  university: "Universidad Tecnológica de Panamá",
  dateLabel: "Ciudad de Panamá, diciembre de 2026",
} as const;

export const partners = [
  {
    name: "Felipe Santo",
    role: "Socio operativo y director de diseño",
    contribution: 16000,
    note: "Trabaja en el taller. Su sueldo es costo de producción, no un retiro de utilidades.",
  },
  {
    name: "Camila Ortega",
    role: "Socia comercial",
    contribution: 12000,
    note: "Persona del caso: la empresa puede ser ficticia. Lleva ventas, suscripciones y eventos.",
  },
] as const;

export type Activity = "produccion" | "ventas" | "administracion";

export type Product = {
  id: string;
  name: string;
  sku: string;
  kind: "fresco" | "preservado" | "evento";
  price: number;
  flower: number;
  waste: number;
  consumables: number;
  packaging: number;
  delivery: number;
  extraLabor: number;
  energy: number;
  hours: number;
  target: number;
  description: string;
};

export const products: Product[] = [
  {
    id: "nube",
    name: "Ramo Nube",
    sku: "RN-01",
    kind: "fresco",
    price: 34,
    flower: 9.4,
    waste: 0.16,
    consumables: 0.7,
    packaging: 1.55,
    delivery: 1.45,
    extraLabor: 0,
    energy: 0.35,
    hours: 0.35,
    target: 160,
    description:
      "Ramo de diario: rosas garden, lisianthus y eucalipto, atado con cinta de seda.",
  },
  {
    id: "editorial",
    name: "Ramo Editorial",
    sku: "RE-02",
    kind: "fresco",
    price: 74,
    flower: 21.5,
    waste: 0.15,
    consumables: 1.05,
    packaging: 3.2,
    delivery: 2.1,
    extraLabor: 0,
    energy: 0.45,
    hours: 0.8,
    target: 64,
    description:
      "Pieza de autor con más tallos, follaje de altura y envoltorio de algodón.",
  },
  {
    id: "forever",
    name: "Caja Cute Forever",
    sku: "CF-03",
    kind: "preservado",
    price: 58,
    flower: 17.2,
    waste: 0.04,
    consumables: 0.35,
    packaging: 6.4,
    delivery: 1.7,
    extraLabor: 0,
    energy: 0.08,
    hours: 0.5,
    target: 36,
    description: "Seis rosas preservadas en caja rígida blush, para regalo que dura.",
  },
  {
    id: "semana",
    name: "Suscripción Semana Cute",
    sku: "SC-04",
    kind: "fresco",
    price: 96,
    flower: 24.8,
    waste: 0.14,
    consumables: 1.4,
    packaging: 5.2,
    delivery: 12.4,
    extraLabor: 0,
    energy: 0.9,
    hours: 1.15,
    target: 34,
    description: "Cuatro entregas al mes de un ramo pequeño, cobradas por adelantado.",
  },
  {
    id: "mesa",
    name: "Styling Mesa Íntima",
    sku: "MI-05",
    kind: "evento",
    price: 690,
    flower: 205,
    waste: 0.12,
    consumables: 7.5,
    packaging: 11,
    delivery: 32,
    extraLabor: 60,
    energy: 1.2,
    hours: 5.2,
    target: 7,
    description:
      "Propuesta, baby shower o mesa de hasta 20 personas: centro, dos bud vases y ramo de mano.",
  },
];

/** 22 días × 6.5 h productivas × 2 personas en el taller. */
export const PRACTICAL_HOURS = 22 * 6.5 * 2;
/** Semana pico: 2 personas × 6 días × 8 h. */
export const PEAK_WEEK_HOURS = 2 * 6 * 8;

export const staff: {
  role: string;
  person: string;
  amount: number;
  activity: Activity;
}[] = [
  {
    role: "Diseñador principal",
    person: "Felipe Santo",
    amount: 1200,
    activity: "produccion",
  },
  {
    role: "Asistente de floristería",
    person: "Plaza por contratar",
    amount: 780,
    activity: "produccion",
  },
  {
    role: "Coordinación comercial (medio tiempo)",
    person: "Camila Ortega",
    amount: 560,
    activity: "ventas",
  },
];

export const assets: {
  name: string;
  cost: number;
  months: number;
  activity: Activity;
}[] = [
  { name: "Cuarto frío exhibidor", cost: 4800, months: 60, activity: "produccion" },
  { name: "Mobiliario y mesas de trabajo", cost: 3200, months: 48, activity: "produccion" },
  { name: "Herramienta menor", cost: 900, months: 36, activity: "produccion" },
  { name: "Equipo de cómputo, POS y cámara", cost: 1860, months: 36, activity: "administracion" },
  { name: "Adecuaciones del local", cost: 2640, months: 24, activity: "administracion" },
];

export const overhead: {
  name: string;
  amount: number;
  activity: Activity;
  behavior: "fijo";
}[] = [
  { name: "Alquiler del estudio (70% taller)", amount: 1155, activity: "produccion", behavior: "fijo" },
  { name: "Alquiler del estudio (30% sala y gestión)", amount: 495, activity: "administracion", behavior: "fijo" },
  { name: "Energía y agua, cargo fijo", amount: 150, activity: "produccion", behavior: "fijo" },
  { name: "Mantenimiento del cuarto frío", amount: 48, activity: "produccion", behavior: "fijo" },
  { name: "Aseo y residuos vegetales", amount: 70, activity: "produccion", behavior: "fijo" },
  { name: "Internet, telefonía y software", amount: 95, activity: "administracion", behavior: "fijo" },
  { name: "Seguros del local y responsabilidad civil", amount: 78, activity: "administracion", behavior: "fijo" },
  { name: "Honorarios contables externos", amount: 180, activity: "administracion", behavior: "fijo" },
  { name: "Contenido y pauta base", amount: 240, activity: "ventas", behavior: "fijo" },
];

export const CAPITAL = 28000;
export const DEPOSIT = 3300;
export const OPENING_INVENTORY = 2600;
export const POLICY_INVENTORY = 1900;
export const PERMITS = 700;
export const CAMPAIGN = 1200;
export const COLLECT_NOW = 0.92;
export const PAY_NOW = 0.7;
export const TAX_RATE = 0.25;
export const RISK_RATE = 0.0105;
export const SE_RATE = 0.015;
export const DECIMO_CSS = 0.1075;

export const monthsMeta: {
  label: string;
  yearMonth: string;
  factor: number;
  weekShare: number;
  note: string;
  extras: { name: string; amount: number; activity: Activity }[];
}[] = [
  {
    label: "Enero",
    yearMonth: "Enero 2027",
    factor: 0.5,
    weekShare: 0.28,
    note: "Apertura y temporada baja, después de las fiestas.",
    extras: [],
  },
  {
    label: "Febrero",
    yearMonth: "Febrero 2027",
    factor: 1.3,
    weekShare: 0.45,
    note: "San Valentín (14 de febrero). El pico cabe en una semana, no en el mes.",
    extras: [
      { name: "Pauta de San Valentín", amount: 480, activity: "ventas" },
      {
        name: "Refuerzo temporal de taller (40 horas, factura de servicio)",
        amount: 320,
        activity: "produccion",
      },
    ],
  },
  {
    label: "Marzo",
    yearMonth: "Marzo 2027",
    factor: 0.68,
    weekShare: 0.3,
    note: "Semana Santa cae a fin de mes (domingo de Resurrección: 28 de marzo).",
    extras: [],
  },
  {
    label: "Abril",
    yearMonth: "Abril 2027",
    factor: 0.84,
    weekShare: 0.28,
    note: "Vuelta a un ritmo de oficina y regalos familiares.",
    extras: [],
  },
  {
    label: "Mayo",
    yearMonth: "Mayo 2027",
    factor: 1.1,
    weekShare: 0.32,
    note: "Graduaciones y primeras bodas.",
    extras: [{ name: "Pauta de graduaciones", amount: 180, activity: "ventas" }],
  },
  {
    label: "Junio",
    yearMonth: "Junio 2027",
    factor: 0.96,
    weekShare: 0.28,
    note: "Arranque de la temporada de bodas civiles y reuniones.",
    extras: [],
  },
];

export function cents(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function employerCss(monthIndex: number): number {
  return monthIndex < 2 ? 0.1325 : 0.1425;
}

export function employerRate(monthIndex: number): number {
  return employerCss(monthIndex) + SE_RATE + RISK_RATE;
}

export function unitCost(p: Product) {
  const flower = cents(p.flower * (1 + p.waste));
  const wasteAmount = cents(flower - p.flower);
  const materials = cents(flower + p.consumables + p.packaging);
  const total = cents(materials + p.delivery + p.extraLabor + p.energy);
  return {
    flower,
    wasteAmount,
    consumables: p.consumables,
    packaging: p.packaging,
    materials,
    delivery: p.delivery,
    extraLabor: p.extraLabor,
    energy: p.energy,
    total,
    contribution: cents(p.price - total),
    cmRatio: (p.price - total) / p.price,
  };
}

export function depreciationLines() {
  return assets.map((a) => ({
    ...a,
    monthly: cents(a.cost / a.months),
  }));
}

export function payroll(monthIndex: number) {
  const rate = employerRate(monthIndex);
  const lines = staff.map((s) => {
    const decimo = cents(s.amount / 12);
    const burden = cents(s.amount * rate);
    const decimoCss = cents(decimo * DECIMO_CSS);
    return {
      ...s,
      decimo,
      burden,
      decimoCss,
      total: cents(s.amount + decimo + burden + decimoCss),
    };
  });
  return {
    rate,
    css: employerCss(monthIndex),
    lines,
    total: cents(lines.reduce((a, l) => a + l.total, 0)),
  };
}

function sumBy<T>(rows: T[], pick: (row: T) => number): number {
  return cents(rows.reduce((a, row) => a + pick(row), 0));
}

export function getModel() {
  const dep = depreciationLines();
  const depTotal = sumBy(dep, (d) => d.monthly);
  const overheadTotal = sumBy(overhead, (o) => o.amount);
  const steadyPay = payroll(2);
  const productionFixedSteady = cents(
    sumBy(
      steadyPay.lines.filter((l) => l.activity === "produccion"),
      (l) => l.total,
    ) +
      sumBy(
        overhead.filter((o) => o.activity === "produccion"),
        (o) => o.amount,
      ) +
      sumBy(
        dep.filter((d) => d.activity === "produccion"),
        (d) => d.monthly,
      ),
  );
  const cifRate = cents(productionFixedSteady / PRACTICAL_HOURS);

  const catalog = products.map((p) => {
    const u = unitCost(p);
    const cif = cents(p.hours * cifRate);
    const full = cents(u.total + cif);
    return {
      ...p,
      unit: u,
      cif,
      full,
      marginOnFull: cents(p.price - full),
      marginOnFullRatio: (p.price - full) / full,
    };
  });

  const targetHours = cents(catalog.reduce((a, p) => a + p.hours * p.target, 0));
  const appliedAtTarget = cents(targetHours * cifRate);
  const underapplied = cents(productionFixedSteady - appliedAtTarget);

  function mix(factor: number) {
    const lines = catalog.map((p) => {
      const units = p.target * factor;
      const revenue = cents(units * p.price);
      const variable = cents(units * p.unit.total);
      const materials = cents(units * p.unit.materials);
      const hours = cents(units * p.hours);
      return {
        id: p.id,
        name: p.name,
        units,
        revenue,
        variable,
        materials,
        hours,
        contribution: cents(revenue - variable),
      };
    });
    const revenue = sumBy(lines, (l) => l.revenue);
    const variable = sumBy(lines, (l) => l.variable);
    const materials = sumBy(lines, (l) => l.materials);
    const hours = sumBy(lines, (l) => l.hours);
    const contribution = cents(revenue - variable);
    return { lines, revenue, variable, materials, hours, contribution };
  }

  const steadyFixed = cents(steadyPay.total + overheadTotal + depTotal);
  const steady = mix(1);
  const cmRatio = steady.contribution / steady.revenue;
  const breakEvenSales = cents(steadyFixed / cmRatio);
  const breakEvenFactor = steadyFixed / steady.contribution;
  const marginOfSafety = (steady.revenue - breakEvenSales) / steady.revenue;

  const assetCost = sumBy(assets, (a) => a.cost);
  const preopening = cents(PERMITS + CAMPAIGN);

  let cash = cents(CAPITAL - assetCost - DEPOSIT - OPENING_INVENTORY - preopening);
  let ar = 0;
  let ap = 0;
  let inventory = OPENING_INVENTORY;
  let retained = cents(-preopening);
  let taxProvision = 0;

  const monthRows = monthsMeta.map((meta, index) => {
    const pay = payroll(index);
    const extraTotal = sumBy(meta.extras, (e) => e.amount);
    const fixed = cents(pay.total + overheadTotal + depTotal + extraTotal);
    const cashFixed = cents(fixed - depTotal);
    const m = mix(meta.factor);
    const operating = cents(m.revenue - m.variable - fixed);
    const purchases = cents(Math.max(0, m.materials + POLICY_INVENTORY - inventory));
    const cashPurchases = cents(purchases * PAY_NOW + ap);
    const nextAp = cents(purchases * (1 - PAY_NOW));
    const cashSales = cents(m.revenue * COLLECT_NOW + ar);
    const nextAr = cents(m.revenue * (1 - COLLECT_NOW));
    const otherVariableCash = cents(m.variable - m.materials);
    const cashOut = cents(cashPurchases + otherVariableCash + cashFixed);
    cash = cents(cash + cashSales - cashOut);
    inventory = cents(inventory + purchases - m.materials);
    ar = nextAr;
    ap = nextAp;
    retained = cents(retained + operating);
    const taxableBase = Math.max(0, retained);
    const taxShould = cents(taxableBase * TAX_RATE);
    const taxDelta = cents(taxShould - taxProvision);
    taxProvision = taxShould;
    const net = cents(operating - taxDelta);
    const peakHours = cents(m.hours * meta.weekShare);
    return {
      ...meta,
      index,
      cssRate: pay.css,
      employerRate: pay.rate,
      payroll: pay.total,
      extras: extraTotal,
      fixed,
      depreciation: depTotal,
      revenue: m.revenue,
      variable: m.variable,
      materials: m.materials,
      contribution: m.contribution,
      operating,
      taxDelta,
      net,
      cashSales,
      cashOut,
      cash,
      ar,
      ap,
      inventory,
      purchases,
      hours: m.hours,
      peakHours,
      peakOver: cents(Math.max(0, peakHours - PEAK_WEEK_HOURS)),
      lines: m.lines,
    };
  });

  const totals = monthRows.reduce(
    (a, m) => ({
      revenue: cents(a.revenue + m.revenue),
      variable: cents(a.variable + m.variable),
      contribution: cents(a.contribution + m.contribution),
      fixed: cents(a.fixed + m.fixed),
      operating: cents(a.operating + m.operating),
      tax: cents(a.tax + m.taxDelta),
      net: cents(a.net + m.net),
    }),
    { revenue: 0, variable: 0, contribution: 0, fixed: 0, operating: 0, tax: 0, net: 0 },
  );

  const last = monthRows[monthRows.length - 1];
  const netFixedAssets = cents(
    assetCost - monthRows.reduce((a, m) => a + m.depreciation, 0),
  );
  const equity = cents(CAPITAL + retained - taxProvision);
  const assetsTotal = cents(last.cash + last.ar + last.inventory + DEPOSIT + netFixedAssets);
  const liabilities = cents(last.ap + taxProvision);

  const freshMonthly = sumBy(
    catalog.filter((p) => p.kind === "fresco"),
    (p) => cents(p.target * p.unit.flower),
  );
  const otherMaterialsMonthly = cents(steady.materials - freshMonthly);
  const nofInventory = cents(freshMonthly * (4 / 30) + otherMaterialsMonthly * (20 / 30));
  const nof = cents(nofInventory + steady.revenue * (1 - COLLECT_NOW) - steady.materials * (1 - PAY_NOW));

  const curve = Array.from({ length: 17 }, (_, i) => {
    const factor = i * 0.1;
    const m = mix(factor);
    return {
      factor,
      label: `${Math.round(factor * 100)}%`,
      revenue: m.revenue,
      totalCost: cents(steadyFixed + m.variable),
      fixed: steadyFixed,
      operating: cents(m.revenue - m.variable - steadyFixed),
    };
  });

  const variableParts = [
    {
      name: "Flor y preservados, incluida la merma",
      activity: "Producción",
      behavior: "Variable",
      amount: sumBy(catalog, (p) => cents(p.target * p.unit.flower)),
    },
    {
      name: "Insumos de taller",
      activity: "Producción",
      behavior: "Variable",
      amount: sumBy(catalog, (p) => cents(p.target * p.consumables)),
    },
    {
      name: "Empaque",
      activity: "Producción",
      behavior: "Variable",
      amount: sumBy(catalog, (p) => cents(p.target * p.packaging)),
    },
    {
      name: "Entrega y transporte",
      activity: "Distribución",
      behavior: "Variable",
      amount: sumBy(catalog, (p) => cents(p.target * p.delivery)),
    },
    {
      name: "Mano de obra eventual de eventos",
      activity: "Producción",
      behavior: "Variable",
      amount: sumBy(catalog, (p) => cents(p.target * p.extraLabor)),
    },
    {
      name: "Energía variable del cuarto frío",
      activity: "Producción",
      behavior: "Variable",
      amount: sumBy(catalog, (p) => cents(p.target * p.energy)),
    },
  ];

  return {
    catalog,
    dep,
    depTotal,
    overheadTotal,
    steadyPay,
    productionFixedSteady,
    cifRate,
    targetHours,
    appliedAtTarget,
    underapplied,
    steady,
    steadyFixed,
    cmRatio,
    breakEvenSales,
    breakEvenFactor,
    marginOfSafety,
    assetCost,
    preopening,
    openingCash: cents(CAPITAL - assetCost - DEPOSIT - OPENING_INVENTORY - preopening),
    monthRows,
    totals,
    ending: {
      cash: last.cash,
      ar: last.ar,
      inventory: last.inventory,
      deposit: DEPOSIT,
      netFixedAssets,
      assets: assetsTotal,
      ap: last.ap,
      taxProvision,
      liabilities,
      equity,
      retained,
      balances: cents(assetsTotal - liabilities - equity),
    },
    nof,
    nofInventory,
    curve,
    mix,
    variableParts,
  };
}

export type CostModel = ReturnType<typeof getModel>;

export function balboa(n: number, digits = 2): string {
  const sign = n < 0 ? "−" : "";
  const body = Math.abs(n).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return `${sign}B/. ${body}`;
}

export function pct(n: number, digits = 1): string {
  return `${(n * 100).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}%`;
}

export function num(n: number, digits = 1): string {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}
