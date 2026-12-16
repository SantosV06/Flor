import { useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download } from "lucide-react";
import { Mark } from "@/components/mark";
import {
  balboa,
  CAPITAL,
  company,
  DEPOSIT,
  getModel,
  num,
  OPENING_INVENTORY,
  partners,
  pct,
  PRACTICAL_HOURS,
  PEAK_WEEK_HOURS,
} from "@/lib/costs";

const model = getModel();

const chapters = [
  { id: "portada", label: "Portada" },
  { id: "casa", label: "La casa" },
  { id: "oferta", label: "Oferta" },
  { id: "costos", label: "Costos" },
  { id: "precio", label: "Precio" },
  { id: "acumulacion", label: "Acumulación" },
  { id: "equilibrio", label: "Equilibrio" },
  { id: "semestre", label: "Seis meses" },
  { id: "etica", label: "Ética" },
];

const activityOrder = ["Producción", "Distribución", "Ventas", "Administración"] as const;

function moneyTick(value: number) {
  const abs = Math.abs(value);
  const sign = value < 0 ? "−" : "";
  if (abs >= 1000) return `${sign}${(abs / 1000).toFixed(0)}k`;
  return `${sign}${abs.toFixed(0)}`;
}

export function Magazine() {
  const [lens, setLens] = useState<"comportamiento" | "actividad">("comportamiento");
  const [factor, setFactor] = useState(1);
  const live = model.mix(factor);
  const liveIncome = live.revenue - live.variable - model.steadyFixed;
  const above = liveIncome >= 0;

  const fixedLines = [
    ...model.steadyPay.lines.map((line) => ({
      name: `${line.role} (sueldo, décimo y cargas)`,
      activity: line.activity === "produccion" ? "Producción" : "Ventas",
      behavior: "Fijo",
      amount: line.total,
    })),
    ...model.dep.map((line) => ({
      name: `Depreciación: ${line.name}`,
      activity: line.activity === "produccion" ? "Producción" : "Administración",
      behavior: "Fijo",
      amount: line.monthly,
    })),
    ...[
      { name: "Alquiler del estudio (70% taller)", activity: "Producción", amount: 1155 },
      { name: "Alquiler del estudio (30% sala y gestión)", activity: "Administración", amount: 495 },
      { name: "Energía y agua, cargo fijo", activity: "Producción", amount: 150 },
      { name: "Mantenimiento del cuarto frío", activity: "Producción", amount: 48 },
      { name: "Aseo y residuos vegetales", activity: "Producción", amount: 70 },
      { name: "Internet, telefonía y software", activity: "Administración", amount: 95 },
      { name: "Seguros", activity: "Administración", amount: 78 },
      { name: "Honorarios contables", activity: "Administración", amount: 180 },
      { name: "Contenido y pauta base", activity: "Ventas", amount: 240 },
    ].map((line) => ({ ...line, behavior: "Fijo" })),
  ];

  const allLines = [...model.variableParts, ...fixedLines];
  const grouped =
    lens === "comportamiento"
      ? (["Variable", "Fijo"] as const).map((key) => ({
          key,
          rows: allLines.filter((row) => row.behavior === key),
        }))
      : activityOrder.map((key) => ({
          key,
          rows: allLines.filter((row) => row.activity === key),
        }));

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <Mark className="size-8 shrink-0" />
          <div className="min-w-0">
            <p className="truncate font-serif text-lg leading-none text-ink">Aesthetic Cute</p>
            <p className="truncate text-xs text-muted">Revista de costos · Panamá</p>
          </div>
          <a
            href="/proyecto-aesthetic-cute.pdf"
            download
            className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm text-paper"
          >
            <Download className="size-4" aria-hidden />
            <span className="hidden sm:inline">Escrito APA</span>
            <span className="sm:hidden">PDF</span>
          </a>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3">
          {chapters.map((chapter) => (
            <a
              key={chapter.id}
              href={`#${chapter.id}`}
              className="shrink-0 rounded-full border border-line bg-sheet px-3 py-2 text-sm text-ink"
            >
              {chapter.label}
            </a>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-24">
        <section id="portada" className="grid items-end gap-10 py-14 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="text-sm uppercase tracking-widest text-rose">
              {company.course} · Prof. {company.professor}
            </p>
            <h1 className="mt-4 font-serif text-6xl leading-none text-ink md:text-7xl">
              Aesthetic
              <span className="block italic text-rose">Cute</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink">
              Floristería de autor en Bella Vista. Proyecto de costos para abrir en enero de 2027:
              carta corta, merma medida y un semestre que aprende antes del Día de la Madre.
            </p>
            <p className="mt-4 text-sm text-muted">
              {company.student} · {company.dateLabel}. Camila Ortega aparece como socia del caso,
              no como autora del escrito.
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-3 md:col-span-5">
            <Stat k="Inversión de socios" v={balboa(CAPITAL, 0)} />
            <Stat k="Equilibrio al mes" v={balboa(model.breakEvenSales, 0)} />
            <Stat k="Margen de contribución" v={pct(model.cmRatio)} />
            <Stat k="Utilidad del semestre" v={balboa(model.totals.net, 0)} />
          </dl>
        </section>

        <section id="casa" className="border-t border-line py-14">
          <Eyebrow n="02" title="La casa" />
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <div className="space-y-4 text-base leading-relaxed">
              <p>
                Aesthetic Cute no compite con la floristería de condolencias. Vende ramos de
                regalo, una suscripción semanal y mesas íntimas, con una paleta blush, crema y
                salvia. El local son {company.area} en {company.place}.
              </p>
              <p>
                La carta es corta a propósito. Menos variedades en el cuarto frío quiere decir
                menos merma, y la merma es el costo que más se esconde en este oficio.
              </p>
              <p>
                Crecimiento a 18 meses: 80 suscripciones y cuatro contratos con cafés. A tres
                años: un punto de entrega en Costa del Este, producido desde este taller, y una
                línea de preservados para regalo de empresa.
              </p>
            </div>
            <div className="rounded-card bg-sheet p-6">
              <h3 className="font-serif text-2xl">Misión, visión, valores</h3>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed">
                <li>
                  <span className="font-medium">Misión. </span>
                  Diseñar flores con una estética reconocible y un costo que los socios puedan
                  explicar.
                </li>
                <li>
                  <span className="font-medium">Visión. </span>
                  Ser el estudio floral de referencia del regalo cuidado en la ciudad, sin espuma
                  floral y con pago justo en el taller.
                </li>
                <li>
                  <span className="font-medium">Valores. </span>
                  Oficio, claridad de precios, cuidado del tallo y de quien lo corta.
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-8 grid gap-3 md:grid-cols-2">
            {partners.map((partner) => (
              <article key={partner.name} className="rounded-card border border-line p-5">
                <p className="text-sm text-muted">{partner.role}</p>
                <h3 className="mt-1 font-serif text-2xl">{partner.name}</h3>
                <p className="mt-2 text-lg">{balboa(partner.contribution, 0)}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">{partner.note}</p>
              </article>
            ))}
          </div>
          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted">
            El capital de {balboa(CAPITAL, 0)} cubre activos, depósito de {balboa(DEPOSIT, 0)},
            inventario inicial de {balboa(OPENING_INVENTORY, 0)}, permisos, campaña de apertura y
            una caja de arranque. Los sueldos de los socios son costo; no son retiro de utilidades.
          </p>
        </section>

        <section id="oferta" className="border-t border-line py-14">
          <Eyebrow n="03" title="Lo que se vende" />
          <div className="mt-8 grid gap-3 md:grid-cols-2">
            {model.catalog.map((product) => (
              <article key={product.id} className="rounded-card bg-sheet p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-serif text-2xl">{product.name}</h3>
                  <p className="text-lg">{balboa(product.price, 0)}</p>
                </div>
                <p className="mt-1 text-xs uppercase tracking-widest text-muted">{product.sku}</p>
                <p className="mt-3 text-sm leading-relaxed">{product.description}</p>
                <p className="mt-4 text-sm text-muted">
                  Costo variable {balboa(product.unit.total)} · contribución{" "}
                  {pct(product.unit.cmRatio, 0)} · meta {product.target} al mes
                </p>
              </article>
            ))}
          </div>
        </section>

        <section id="costos" className="border-t border-line py-14">
          <Eyebrow n="04" title="Clasificación de costos" />
          <p className="mt-6 max-w-3xl leading-relaxed">
            Mes tipo de la mezcla meta, con cargas patronales de marzo de 2027 (CSS patronal
            14.25% más seguro educativo y riesgo). La energía es mixta: hay un cargo fijo y un
            cargo que crece con las órdenes que abren el cuarto frío.
          </p>
          <div className="mt-6 flex gap-2">
            <Filter
              on={lens === "comportamiento"}
              onClick={() => setLens("comportamiento")}
              label="Por comportamiento"
            />
            <Filter
              on={lens === "actividad"}
              onClick={() => setLens("actividad")}
              label="Por actividad"
            />
          </div>
          <div className="mt-6 space-y-8">
            {grouped.map((group) => {
              const total = group.rows.reduce((sum, row) => sum + row.amount, 0);
              return (
                <div key={group.key}>
                  <div className="mb-2 flex items-baseline justify-between">
                    <h3 className="font-serif text-2xl">{group.key}</h3>
                    <p className="text-sm">{balboa(total)}</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[36rem] text-left text-sm">
                      <thead className="text-muted">
                        <tr className="border-b border-line">
                          <th className="py-2 font-medium">Concepto</th>
                          <th className="py-2 font-medium">
                            {lens === "comportamiento" ? "Actividad" : "Comportamiento"}
                          </th>
                          <th className="py-2 text-right font-medium">Mes tipo</th>
                        </tr>
                      </thead>
                      <tbody>
                        {group.rows.map((row) => (
                          <tr key={row.name} className="border-b border-line">
                            <td className="py-2 pr-4">{row.name}</td>
                            <td className="py-2 pr-4 text-muted">
                              {lens === "comportamiento" ? row.activity : row.behavior}
                            </td>
                            <td className="py-2 text-right tabular-nums">{balboa(row.amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section id="precio" className="border-t border-line py-14">
          <Eyebrow n="05" title="Precio de venta" />
          <p className="mt-6 max-w-3xl leading-relaxed">
            El precio sale de la plaza y se prueba contra el costo. Cada producto debe dejar
            contribución alta y, además, cubrir su costo absorbente: variable más CIF aplicado a{" "}
            {balboa(model.cifRate)} por hora de diseño. La tasa usa la capacidad práctica de{" "}
            {num(PRACTICAL_HOURS, 0)} horas, no las horas que casualmente se trabajen.
          </p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[48rem] text-left text-sm">
              <thead className="text-muted">
                <tr className="border-b border-line">
                  <th className="py-2 font-medium">Pieza</th>
                  <th className="py-2 text-right font-medium">Variable</th>
                  <th className="py-2 text-right font-medium">CIF</th>
                  <th className="py-2 text-right font-medium">Absorbente</th>
                  <th className="py-2 text-right font-medium">Precio</th>
                  <th className="py-2 text-right font-medium">Contribución</th>
                </tr>
              </thead>
              <tbody>
                {model.catalog.map((product) => (
                  <tr key={product.id} className="border-b border-line">
                    <td className="py-3 pr-4">
                      <span className="block">{product.name}</span>
                      <span className="text-muted">{num(product.hours, 2)} h</span>
                    </td>
                    <td className="py-3 text-right tabular-nums">{balboa(product.unit.total)}</td>
                    <td className="py-3 text-right tabular-nums">{balboa(product.cif)}</td>
                    <td className="py-3 text-right tabular-nums">{balboa(product.full)}</td>
                    <td className="py-3 text-right tabular-nums">{balboa(product.price, 0)}</td>
                    <td className="py-3 text-right tabular-nums text-sage">
                      {balboa(product.unit.contribution)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted">
            Con la mezcla meta se aplican {balboa(model.appliedAtTarget)} de CIF y quedan{" "}
            {balboa(model.underapplied)} subaplicados, porque el taller usa {num(model.targetHours, 0)}{" "}
            de {num(PRACTICAL_HOURS, 0)} horas. Esa diferencia no se esconde: cae en el estado de
            resultados junto con el resto de los fijos.
          </p>
        </section>

        <section id="acumulacion" className="border-t border-line py-14">
          <Eyebrow n="06" title="Cómo se acumula el costo" />
          <p className="mt-6 max-w-3xl leading-relaxed">
            Sistema híbrido. El Ramo Nube y la suscripción salen en lote diario: el producto es
            homogéneo. El Editorial a medida, la caja y la mesa íntima llevan orden de trabajo. La
            mano de obra del taller es sueldo fijo, así que no se traza como costo primo variable:
            entra al pool de CIF para no contarla dos veces.
          </p>
          <ol className="mt-8 grid gap-3 md:grid-cols-4">
            {[
              ["1", "Materiales", "Requisición al almacén. La merma ya va en la receta."],
              ["2", "Orden o lote", "Una hoja por evento. Un lote por las Nube del día."],
              ["3", "CIF aplicado", `${balboa(model.cifRate)} por hora de diseño.`],
              ["4", "Costo de ventas", "El ramo no duerme en inventario. Sale el mismo día."],
            ].map(([step, title, copy]) => (
              <li key={step} className="rounded-card border border-line p-4">
                <p className="font-serif text-3xl text-rose">{step}</p>
                <h3 className="mt-2 font-medium">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{copy}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="equilibrio" className="border-t border-line py-14">
          <Eyebrow n="07" title="Punto de equilibrio" />
          <div className="mt-6 grid gap-8 md:grid-cols-5">
            <div className="md:col-span-2">
              <p className="font-serif text-5xl leading-none">{balboa(model.breakEvenSales, 0)}</p>
              <p className="mt-3 leading-relaxed">
                Ventas del mes para no ganar ni perder, con costos fijos de{" "}
                {balboa(model.steadyFixed)} y una razón de contribución de {pct(model.cmRatio)}. Es
                el {pct(model.breakEvenFactor)} de la mezcla meta. El margen de seguridad, si se
                cumple el plan, es {pct(model.marginOfSafety)}.
              </p>
              <label className="mt-6 block text-sm" htmlFor="factor">
                Escala de la mezcla meta: {pct(factor, 0)}
              </label>
              <input
                id="factor"
                type="range"
                min={0.3}
                max={1.4}
                step={0.01}
                value={factor}
                onChange={(event) => setFactor(Number(event.target.value))}
                className="mt-3 w-full accent-rose"
              />
              <dl className="mt-4 space-y-2 text-sm">
                <Row k="Ventas" v={balboa(live.revenue)} />
                <Row k="Costo variable" v={balboa(live.variable)} />
                <Row k="Costos fijos" v={balboa(model.steadyFixed)} />
                <Row
                  k="Resultado operativo"
                  v={balboa(liveIncome)}
                  tone={above ? "sage" : "rose"}
                />
              </dl>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                {above
                  ? "Por encima del equilibrio. El taller se paga y sobra."
                  : "Por debajo del equilibrio. Esta escala no cubre el mes tipo."}
              </p>
            </div>
            <div className="h-80 md:col-span-3">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={model.curve}>
                  <CartesianGrid stroke="var(--color-line)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: "var(--color-muted)", fontSize: 12 }} />
                  <YAxis
                    tickFormatter={moneyTick}
                    tick={{ fill: "var(--color-muted)", fontSize: 12 }}
                    width={40}
                  />
                  <Tooltip
                    formatter={(value) => balboa(Number(value))}
                    contentStyle={{
                      background: "var(--color-sheet)",
                      border: "1px solid var(--color-line)",
                      borderRadius: 12,
                    }}
                  />
                  <Bar dataKey="revenue" name="Ventas" fill="var(--color-blush)" radius={[4, 4, 0, 0]} />
                  <Line
                    dataKey="totalCost"
                    name="Costo total"
                    stroke="var(--color-ink)"
                    strokeWidth={2}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section id="semestre" className="border-t border-line py-14">
          <Eyebrow n="08" title="Presupuesto de enero a junio" />
          <p className="mt-6 max-w-3xl leading-relaxed">
            Enero abre a media marcha. Febrero es San Valentín y la semana pico pide{" "}
            {num(model.monthRows[1].peakHours, 0)} horas
            de diseño contra {num(PEAK_WEEK_HOURS, 0)} de capacidad: por eso entra un refuerzo temporal. En marzo la
            CSS patronal sube de 13.25% a 14.25%. El 8 de diciembre, Día de la Madre en Panamá,
            queda fuera de esta ventana a propósito.
          </p>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={model.monthRows}>
                <CartesianGrid stroke="var(--color-line)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: "var(--color-muted)", fontSize: 12 }} />
                <YAxis
                  tickFormatter={moneyTick}
                  tick={{ fill: "var(--color-muted)", fontSize: 12 }}
                  width={40}
                />
                <Tooltip
                  formatter={(value) => balboa(Number(value))}
                  contentStyle={{
                    background: "var(--color-sheet)",
                    border: "1px solid var(--color-line)",
                    borderRadius: 12,
                  }}
                />
                <Bar dataKey="revenue" name="Ventas" fill="var(--color-rose)" radius={[4, 4, 0, 0]} />
                <Line
                  dataKey="operating"
                  name="Resultado operativo"
                  stroke="var(--color-sage)"
                  strokeWidth={2}
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className="text-muted">
                <tr className="border-b border-line">
                  <th className="py-2 font-medium">Mes</th>
                  <th className="py-2 text-right font-medium">Ventas</th>
                  <th className="py-2 text-right font-medium">Operativo</th>
                  <th className="py-2 text-right font-medium">Caja al cierre</th>
                </tr>
              </thead>
              <tbody>
                {model.monthRows.map((month) => (
                  <tr key={month.label} className="border-b border-line">
                    <td className="py-2 pr-4">
                      <span className="block">{month.yearMonth}</span>
                      <span className="text-muted">{month.note}</span>
                    </td>
                    <td className="py-2 text-right tabular-nums">{balboa(month.revenue, 0)}</td>
                    <td className="py-2 text-right tabular-nums">{balboa(month.operating, 0)}</td>
                    <td className="py-2 text-right tabular-nums">{balboa(month.cash, 0)}</td>
                  </tr>
                ))}
                <tr>
                  <td className="py-3 font-medium">Semestre</td>
                  <td className="py-3 text-right tabular-nums">{balboa(model.totals.revenue, 0)}</td>
                  <td className="py-3 text-right tabular-nums">{balboa(model.totals.operating, 0)}</td>
                  <td className="py-3 text-right tabular-nums">{balboa(model.ending.cash, 0)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted">
            Caja inicial {balboa(model.openingCash, 0)}. Necesidad operativa de fondos del mes tipo,{" "}
            {balboa(model.nof, 0)}: inventario de flor fresca de cuatro días, empaque a veinte días,
            cuentas por cobrar del 8% y proveedores al 30%. No se reparte utilidad en este
            semestre. El impuesto de la tabla es una provisión del 25%, no un pago mensual.
          </p>
        </section>

        <section id="etica" className="border-t border-line py-14">
          <Eyebrow n="09" title="Ética, y para qué sirve el número" />
          <div className="mt-6 grid gap-8 md:grid-cols-2">
            <div className="space-y-4 leading-relaxed">
              <p>
                Sin espuma floral. Mecánica de alambre reutilizable y agua limpia. El empaque es
                papel y cinta, no plástico. La merma vegetal se composta; no se esconde en el
                costo como si no importara de dónde salió.
              </p>
              <p>
                Parte de la flor viene de altura, Boquete y Cerro Punta, y parte es rosa importada.
                El modelo no finge que todo es local. Sí exige pagar el sueldo por encima del
                mínimo y no financiar la estética con horas no pagadas de los socios.
              </p>
            </div>
            <blockquote className="rounded-card bg-ink p-6 text-paper">
              <p className="font-serif text-2xl leading-snug">
                El control de costos le permite a Aesthetic Cute crecer sin improvisar el precio el
                día de San Valentín, y sin trasladar la merma a quien corta la flor o a quien la
                compra.
              </p>
              <footer className="mt-4 text-sm text-blush">Informe de gerencia · semestre 1</footer>
            </blockquote>
          </div>
          <div className="mt-10 flex flex-col gap-4 rounded-card border border-line p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-serif text-2xl">El escrito completo</h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                Índice, objetivos, marco, cálculos, presupuesto, conclusiones, referencias APA 7 y
                anexos. Arial 12, interlineado 1.5, márgenes justificados.
              </p>
            </div>
            <a
              href="/proyecto-aesthetic-cute.pdf"
              download
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 text-paper"
            >
              <Download className="size-4" aria-hidden />
              Descargar PDF
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}

function Eyebrow({ n, title }: { n: string; title: string }) {
  return (
    <div className="flex items-baseline gap-4">
      <span className="font-serif text-sm text-rose">{n}</span>
      <h2 className="font-serif text-4xl text-ink">{title}</h2>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-card bg-sheet p-4">
      <dt className="text-sm text-muted">{k}</dt>
      <dd className="mt-2 font-serif text-2xl leading-none">{v}</dd>
    </div>
  );
}

function Filter({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-11 rounded-full px-4 text-sm ${on ? "bg-ink text-paper" : "border border-line bg-sheet text-ink"}`}
    >
      {label}
    </button>
  );
}

function Row({ k, v, tone = "ink" }: { k: string; v: string; tone?: "ink" | "sage" | "rose" }) {
  const color = tone === "sage" ? "text-sage" : tone === "rose" ? "text-rose" : "text-ink";
  return (
    <div className="flex justify-between gap-4 border-b border-line py-2">
      <dt className="text-muted">{k}</dt>
      <dd className={`tabular-nums ${color}`}>{v}</dd>
    </div>
  );
}
