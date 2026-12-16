import { writeFileSync } from "node:fs";
import { chromium } from "playwright";
import {
  balboa,
  CAMPAIGN,
  CAPITAL,
  cents,
  company,
  DEPOSIT,
  DECIMO_CSS,
  getModel,
  num,
  OPENING_INVENTORY,
  partners,
  pct,
  PEAK_WEEK_HOURS,
  PERMITS,
  POLICY_INVENTORY,
  PRACTICAL_HOURS,
  RISK_RATE,
  SE_RATE,
  TAX_RATE,
} from "../src/lib/costs.ts";

const m = getModel();
const b = (n: number, d = 2) => balboa(n, d);

function esc(s: string) {
  return s
    .replaceAll("&", "&")
    .replaceAll("<", "<")
    .replaceAll(">", ">");
}

function table(caption: string, headers: string[], rows: string[][], textUntil = 1) {
  const cell = (text: string, i: number, head = false) => {
    const cls = i < textUntil ? "" : "num";
    const tag = head ? "th" : "td";
    return `<${tag} class="${cls}">${text}</${tag}>`;
  };
  const th = headers.map((h, i) => cell(esc(h), i, true)).join("");
  const body = rows
    .map((row) => `<tr>${row.map((c, i) => cell(c, i)).join("")}</tr>`)
    .join("");
  return `<table><caption>${caption}</caption><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table>`;
}

function beChart() {
  const w = 680;
  const h = 340;
  const padL = 64;
  const padR = 16;
  const padT = 16;
  const padB = 36;
  const maxY = Math.max(...m.curve.map((c) => Math.max(c.revenue, c.totalCost))) * 1.05;
  const maxX = 1.6;
  const x = (f: number) => padL + (f / maxX) * (w - padL - padR);
  const y = (v: number) => h - padB - (v / maxY) * (h - padT - padB);
  const poly = (key: "revenue" | "totalCost" | "fixed") =>
    m.curve.map((c) => `${x(c.factor).toFixed(1)},${y(c[key]).toFixed(1)}`).join(" ");
  const bex = x(m.breakEvenFactor);
  const bey = y(m.breakEvenSales);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const value = maxY * t;
    const yy = y(value);
    return `<text x="${padL - 8}" y="${yy + 3}" text-anchor="end" font-size="10">${Math.round(value / 1000)} mil</text><line x1="${padL}" y1="${yy}" x2="${w - padR}" y2="${yy}" stroke="#e4d8cc"/>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img">
    ${yTicks.join("")}
    <line x1="${padL}" y1="${y(0)}" x2="${w - padR}" y2="${y(0)}" stroke="#2c2422"/>
    <polyline fill="none" stroke="#b85c6c" stroke-width="2.4" points="${poly("revenue")}"/>
    <polyline fill="none" stroke="#2c2422" stroke-width="2" points="${poly("totalCost")}"/>
    <polyline fill="none" stroke="#5e7356" stroke-width="1.6" stroke-dasharray="5 4" points="${poly("fixed")}"/>
    <circle cx="${bex.toFixed(1)}" cy="${bey.toFixed(1)}" r="4" fill="#b85c6c"/>
    <text x="${(bex + 8).toFixed(1)}" y="${(bey - 8).toFixed(1)}" font-size="11">Equilibrio</text>
    <text x="${x(0.02)}" y="${h - 12}" font-size="10">0%</text>
    <text x="${x(1.6) - 28}" y="${h - 12}" font-size="10">160% de la mezcla</text>
  </svg>`;
}

function flowChart() {
  const boxes = [
    ["Requisición", "Flor, insumo y empaque"],
    ["Orden o lote", "Evento, caja o Nube del día"],
    ["CIF aplicado", `${b(m.cifRate)} por hora`],
    ["Costo de ventas", "Sale el mismo día"],
  ];
  const box = boxes
    .map((item, i) => {
      const x = 16 + i * 168;
      return `<rect x="${x}" y="24" width="148" height="72" rx="8" fill="#fffaf6" stroke="#2c2422"/>
        <text x="${x + 74}" y="50" text-anchor="middle" font-size="12" font-weight="700">${item[0]}</text>
        <text x="${x + 74}" y="72" text-anchor="middle" font-size="10">${item[1]}</text>
        ${i < 3 ? `<line x1="${x + 148}" y1="60" x2="${x + 168}" y2="60" stroke="#b85c6c" stroke-width="1.5"/>` : ""}`;
    })
    .join("");
  return `<svg viewBox="0 0 690 120" xmlns="http://www.w3.org/2000/svg">${box}</svg>`;
}

const nube = m.catalog[0];
const editorial = m.catalog[1];
const forever = m.catalog[2];
const semana = m.catalog[3];
const mesa = m.catalog[4];
const dayNube = nube.target / 22;

const priceRows = m.catalog.map((p) => [
  esc(p.name),
  b(p.unit.total),
  num(p.hours, 2),
  b(p.cif),
  b(p.full),
  b(p.price, 0),
  pct(p.unit.cmRatio),
]);

let cashCursor = m.openingCash;
const monthTable = m.monthRows.map((month) => {
  const open = cashCursor;
  cashCursor = month.cash;
  return [
    esc(month.label),
    pct(month.factor, 0),
    b(month.revenue, 0),
    b(month.contribution, 0),
    b(month.operating, 0),
    b(month.net, 0),
    b(open, 0),
    b(month.cash, 0),
  ];
});

const felipe = partners[0];
const camila = partners[1];
const semesterBe = m.totals.fixed / m.totals.contribution;
const down20 = cents(m.totals.contribution * 0.8 - m.totals.fixed);
const down40 = cents(m.totals.contribution * 0.6 - m.totals.fixed);

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8"/>
<title>Aesthetic Cute — Proyecto de costos</title>
<style>
  @font-face {
    font-family: "Arial";
    src: url("fonts/Arimo.ttf") format("truetype");
    font-weight: 100 900;
    font-style: normal;
  }
  @font-face {
    font-family: "Arial";
    src: url("fonts/Arimo-Italic.ttf") format("truetype");
    font-weight: 100 900;
    font-style: italic;
  }
  @page { size: letter; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: Arial, "Liberation Sans", sans-serif;
    font-size: 12pt;
    line-height: 1.5;
    color: #1c1914;
    text-align: justify;
  }
  h1 {
    font-size: 12pt;
    font-weight: 700;
    text-align: center;
    line-height: 1.5;
    margin: 18pt 0 12pt;
    page-break-after: avoid;
  }
  h2 {
    font-size: 12pt;
    font-weight: 700;
    text-align: left;
    line-height: 1.5;
    margin: 22pt 0 8pt;
    page-break-after: avoid;
  }
  h3 {
    font-size: 12pt;
    font-weight: 700;
    font-style: italic;
    text-align: left;
    line-height: 1.5;
    margin: 16pt 0 6pt;
    page-break-after: avoid;
  }
  p { margin: 0 0 0; text-indent: 1.27cm; }
  p + p { margin-top: 0; }
  p.noindent, h1 + p, h2 + p, h3 + p, .note { text-indent: 0; }
  ul, ol { margin: 6pt 0 8pt 0; padding-left: 1.4cm; }
  li { margin: 0 0 4pt; }
  .cover { text-align: center; page-break-after: always; padding-top: 36pt; }
  .cover p { text-indent: 0; text-align: center; margin: 0; }
  .cover h1 { font-size: 18pt; margin-top: 28pt; }
  .rule { border: 0; border-top: 1.5pt solid #1c1914; margin: 10pt auto; width: 70%; }
  .chapter { page-break-before: always; }
  p.toc { text-indent: 0; margin: 0 0 2pt; overflow: hidden; }
  p.toc span { float: right; }
  p.toc.sub { padding-left: 0.75cm; }
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 10pt 0 12pt;
    font-size: 9.5pt;
    line-height: 1.3;
    page-break-inside: avoid;
  }
  caption {
    caption-side: top;
    text-align: left;
    font-weight: 700;
    font-size: 10.5pt;
    margin: 0 0 4pt;
    line-height: 1.35;
  }
  th, td { padding: 3pt 4pt; vertical-align: top; border-bottom: 0.6pt solid #1c1914; }
  thead th { border-bottom: 1.2pt solid #1c1914; font-weight: 700; }
  td.num, th.num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
  figure { margin: 10pt 0 12pt; page-break-inside: avoid; }
  figcaption { font-size: 10.5pt; font-weight: 700; margin-top: 4pt; text-align: left; }
  svg { width: 100%; height: auto; }
  .entry { text-indent: 0; font-size: 11pt; margin: 2pt 0; }
  .entry .cr { padding-left: 2.2cm; }
  .ref { text-indent: -1.27cm; padding-left: 1.27cm; margin: 0 0 8pt; text-align: left; }
  .sign { text-indent: 0; margin-top: 16pt; }
</style>
</head>
<body>

<section class="cover">
  <p>${esc(company.university)}</p>
  <p>Proyecto final — 70% del semestral</p>
  <hr class="rule"/>
  <p>${esc(company.course)}</p>
  <p>Profesor: ${esc(company.professor)}</p>
  <h1>Aesthetic Cute</h1>
  <p>Proyecto empresarial de una floristería de autor</p>
  <p>Análisis de costos, precio, acumulación, punto de equilibrio</p>
  <p>y presupuesto operativo y financiero a seis meses</p>
  <hr class="rule"/>
  <p>Estudiante: ${esc(company.student)}</p>
  <p class="note" style="margin-top:10pt;font-size:10.5pt;">Si el trabajo se entrega en equipo, agregue el nombre completo de cada integrante y una conclusión firmada por persona. Camila Ortega es socia dentro del caso; no es autora de este escrito.</p>
  <p style="margin-top:18pt;">${esc(company.dateLabel)}</p>
</section>

<section class="chapter" id="indice">
  <h1>Índice</h1>
  <div id="toc">
    <p class="toc">Capítulo I. Aspectos generales <span>3</span></p>
    <p class="toc sub">Introducción <span>3</span></p>
    <p class="toc sub">Objetivos <span>4</span></p>
    <p class="toc sub">Justificación <span>4</span></p>
    <p class="toc">Capítulo II. Marco teórico y aplicación al proyecto <span>6</span></p>
    <p class="toc sub">El costo en una empresa de flor cortada <span>6</span></p>
    <p class="toc sub">Clasificación por comportamiento <span>7</span></p>
    <p class="toc sub">Clasificación por actividad <span>8</span></p>
    <p class="toc sub">Elementos del costo <span>9</span></p>
    <p class="toc sub">Sistemas de acumulación <span>10</span></p>
    <p class="toc sub">Costeo variable, absorbente y tasa predeterminada <span>11</span></p>
    <p class="toc sub">Fijación del precio de venta <span>12</span></p>
    <p class="toc sub">Punto de equilibrio y costo-volumen-utilidad <span>12</span></p>
    <p class="toc sub">Presupuesto operativo y financiero <span>13</span></p>
    <p class="toc sub">Diagnóstico y necesidad operativa de fondos <span>14</span></p>
    <p class="toc sub">Ética y sostenibilidad en la gestión del costo <span>14</span></p>
    <p class="toc sub">Variaciones y control <span>15</span></p>
    <p class="toc sub">Entorno de la flor en Panamá <span>16</span></p>
    <p class="toc sub">La organización Aesthetic Cute <span>18</span></p>
    <p class="toc sub">Productos y servicio <span>19</span></p>
    <p class="toc sub">Clasificación aplicada de los costos <span>20</span></p>
    <p class="toc sub">Cálculo del precio de venta <span>22</span></p>
    <p class="toc sub">Sistema de acumulación aplicado <span>23</span></p>
    <p class="toc sub">Punto de equilibrio operativo <span>24</span></p>
    <p class="toc sub">Presupuesto a seis meses <span>25</span></p>
    <p class="toc sub">Indicadores del semestre <span>28</span></p>
    <p class="toc sub">Informe de gerencia <span>29</span></p>
    <p class="toc">Conclusiones <span>31</span></p>
    <p class="toc">Recomendaciones <span>31</span></p>
    <p class="toc">Referencias <span>31</span></p>
    <p class="toc">Anexos <span>32</span></p>
  </div>
</section>

<section class="chapter" id="cap1">
  <h1>Capítulo I. Aspectos generales</h1>
  <h2 id="intro">Introducción</h2>
  <p>Una floristería parece, desde el mostrador, un oficio de gusto. Desde el cuarto frío es un problema de costos. La rosa se compra por tallo, se maltrata en el camino, se abre antes de venderse y, si el sábado fue flojo, se bota el lunes. El precio que el cliente ve en la cinta no dice nada de esa cadena. Este trabajo arma el proyecto de Aesthetic Cute, una floristería de autor pensada para la Ciudad de Panamá, y lo sostiene con un análisis de costos que un socio puede leer antes de poner el dinero.</p>
  <p>El caso es ficticio y la base es de plaza. Los precios de lista se ubican en el rango en que se ofrecen ramos de regalo en la ciudad; los sueldos están por encima del mínimo; el alquiler corresponde a un local pequeño y visible en Bella Vista; las cargas patronales siguen el calendario de la Ley 462 de 2025. Nada de esto reemplaza una cotización firmada. Sí permite tomar decisiones de precio, de mezcla y de caja sin tratar la merma como un detalle romántico.</p>
  <p>Aesthetic Cute no se diseña para competir en condolencias ni en el ramo de supermercado. Su carta es corta: un ramo de diario, un ramo editorial, una caja de flor preservada, una suscripción semanal y el montaje de una mesa íntima. La brevedad de la carta es una decisión de costos. Cada variedad extra en el cuarto frío es inventario que respira y se echa a perder.</p>
  <p>La ventana del presupuesto es enero-junio de 2027. En Panamá el gran día de la flor no es San Valentín: es el Día de la Madre, el 8 de diciembre. Abrir en enero deja ese pico fuera del primer semestre a propósito. El taller aprende con un San Valentín, que es duro pero más chico, y llega a diciembre con receta, tasa y proveedores ya medidos. El presupuesto lo dice con números, no con un deseo.</p>
  <p>El documento sigue el orden pedido para el trabajo escrito. El capítulo I fija la introducción, un objetivo general, tres objetivos específicos y la justificación. El capítulo II desarrolla el marco de costos y lo aplica al caso: clasificación, precio, sistema de acumulación, punto de equilibrio, presupuesto operativo y financiero, lectura ética y cierre. Las tablas y las figuras están numeradas y se citan en el texto. El formato es Arial 12, interlineado 1.5, texto justificado y referencias en APA 7.</p>

  <h2 id="obj">Objetivos</h2>
  <h3>Objetivo general</h3>
  <p class="noindent">Diseñar y presentar el proyecto empresarial Aesthetic Cute, floristería de autor con potencial de crecimiento en la Ciudad de Panamá, sustentado en un análisis de costos que oriente el precio, la mezcla, el punto de equilibrio y el presupuesto de los socios.</p>
  <h3>Objetivos específicos</h3>
  <ol>
    <li>Clasificar los costos del estudio según su comportamiento y según la actividad a la que sirven, separando el cargo fijo de la energía de su parte variable.</li>
    <li>Calcular el precio de venta de las cinco piezas de la carta y el punto de equilibrio operativo de la mezcla, con costo variable y con costo absorbente.</li>
    <li>Elaborar el presupuesto operativo y financiero de enero a junio de 2027, y estimar la necesidad de fondos de la operación.</li>
  </ol>

  <h2 id="just">Justificación</h2>
  <p>El proyecto pide una empresa que pueda ser ficticia, pero con base realista, inversión de socios y orientación al crecimiento. Aesthetic Cute cumple esas tres condiciones. Dos socios aportan ${b(CAPITAL, 0)}. Uno diseña y el otro vende. El crecimiento no se plantea como una segunda tienda inmediata, que duplicaría alquiler y cuarto frío, sino como suscripciones, contratos con cafés y, más adelante, un punto de entrega que se produce desde el mismo taller.</p>
  <p>Hay una razón de oficio para hacer el análisis en una floristería y no en un negocio de bienes duraderos. La materia prima es perecedera, el ciclo de caja es de días y el error de compra se convierte en merma antes de que el contador cierre el mes. Un estado de resultados mensual que no separe la merma del tallo bueno esconde el costo donde más duele. Por eso la receta de cada pieza ya trae su porcentaje de desperdicio, y ese porcentaje es un supuesto explícito, no una cifra que aparece al final como “varios”.</p>
  <p>También hay una razón de gerencia. Los socios que trabajan en el negocio suelen mezclar tres cosas: el capital que aportaron, el sueldo por su tiempo y la utilidad del negocio. Si Felipe Santo no se asigna un sueldo de diseñador, la utilidad se ve alta y en realidad está pagando el oficio con el patrimonio. Este modelo separa las tres capas. El aporte de ${b(felipe.contribution, 0)} es patrimonio. El sueldo de ${b(1200, 0)} es costo de producción. La utilidad, si queda, se retiene en el primer semestre.</p>
  <p>La justificación ética no es un párrafo de adorno al final. La espuma floral, el plástico y la flor que se bota son costos, y también son decisiones. Sacar la espuma cambia el insumo y el tiempo de armado. Compostar la merma no la hace gratis: sigue siendo un costo de la receta. El análisis sirve para que esas decisiones se vean en el precio y no se financien con horas no pagadas ni con un proveedor al que se le estira el pago hasta ahogarlo.</p>
  <p>Por último, el calendario fiscal y laboral de Panamá entra en el costo fijo de forma concreta. Entre enero y febrero de 2027 la cuota patronal de la Caja de Seguro Social es 13.25%. Desde el 1 de marzo de 2027 pasa a 14.25%, según el calendario de la Ley 462 de 2025. Un presupuesto que use una sola tasa durante los seis meses está mal en cuatro de ellos, o en dos. El trabajo usa la tasa que corresponde a cada mes y explica el efecto.</p>
</section>

<section class="chapter" id="cap2">
  <h1>Capítulo II. Marco teórico y aplicación al proyecto</h1>
  <p class="noindent">Este capítulo reúne el marco y su aplicación. Primero se fija el lenguaje de costos con la bibliografía de contabilidad administrativa. Después se construye Aesthetic Cute sobre ese lenguaje: la casa, la carta, la clasificación, el precio, la orden de trabajo, el equilibrio y el semestre. Separar la teoría del caso en dos bloques herméticos obligaría a repetir cada idea. Aquí cada concepto se enuncia y, cuando el caso ya puede cargarlo, se calcula.</p>

  <h2 id="t-costo">El costo en una empresa de flor cortada</h2>
  <p>Horngren, Datar y Rajan (2012) definen el costo como un recurso sacrificado para lograr un objetivo. El gasto es un costo que ya expiró y se enfrenta con el ingreso del periodo. La pérdida es un costo que expira sin haber producido ingreso. En una floristería las tres palabras se pisan. El tallo que entra al ramo vendido el sábado es costo del producto y, al entregarse, costo de ventas. El alquiler del local es gasto del periodo. La rosa que se abre en el balde y no se vende es pérdida: se sacrificó el recurso y no hubo ingreso. Llamarle “merma normal” no la convierte en otra cosa; solo dice que, dentro de cierto porcentaje, se considera parte del costo del ramo que sí se vende.</p>
  <p>García Colín (2008) distingue el costo de producción, que se acumula en el producto, del gasto de operación, que se lleva al resultado del periodo. Aesthetic Cute es un híbrido incómodo para el libro de texto. No es una fábrica con almacén de producto terminado, ni una comercializadora que revende la caja cerrada. Compra materia prima, la transforma en unas horas y la entrega. El producto terminado casi no existe como inventario: un ramo armado a las diez no debería seguir en la mesa a las seis. Por eso el costo de producción se transfiere a costo de ventas el mismo día, y el inventario que sí pesa es el de materiales: flor, preservados y empaque.</p>
  <p>Polimeni, Fabozzi, Adelberg y Kole (1994) recuerdan que el objeto de costo es aquello cuyo costo se quiere medir. Aquí hay cinco objetos de costo permanentes —las cinco piezas de la carta— y, además, objetos ocasionales: cada mesa íntima es una orden. Medir solo “el ramo promedio” escondería que la suscripción carga cuatro entregas y que el evento carga transporte y una mano de obra que el ramo de diario no lleva. El objeto de costo mal elegido produce un precio promedio que no corresponde a ninguna pieza real.</p>
  <p>Hansen y Mowen (2007) separan el costo de la información para valorar inventarios, que pide reglas contables, del costo para decidir, que puede armarse de otra forma. Aesthetic Cute necesita las dos. Para el presupuesto y el equilibrio se usa el costeo variable: lo que cambia con la unidad se resta de la venta, y lo fijo se mira en bloque. Para la hoja de la orden se aplica además una tasa de costos indirectos, porque un evento que ocupa cinco horas del taller no puede llevarse el mismo cargo que un Ramo Nube de veinte minutos. Las dos lecturas se presentan juntas. Si solo se muestra la que deja el precio más cómodo, el análisis está incompleto.</p>
  <p>Ramírez Padilla (2008) insiste en que el costo sirve para planear, controlar y decidir. En este proyecto las tres funciones tienen una pieza concreta. Planear es el presupuesto de seis meses y la campaña de San Valentín. Controlar es la tasa predeterminada de CIF contra lo que el taller realmente absorbe, y la merma real contra la merma de la receta. Decidir es aceptar o no una mesa íntima por debajo de ${b(mesa.price, 0)}, o bajar el Ramo Nube para una promo sin cruzar el costo variable de ${b(nube.unit.total)}.</p>
  <p>Hay un costo que el mostrador no ve y el cuarto frío sí: el costo de la capacidad ociosa. El taller se dimensiona para la semana del 14 de febrero, no para un martes de marzo. Horngren et al. (2012) tratan la capacidad práctica como la base correcta de la tasa predeterminada, precisamente para que el costo de estar ocioso no se esconda dentro del producto. Si la tasa se calcula solo con las horas que se trabajaron, un mes flojo hace más caro cada ramo y el precio “de costo” sube justo cuando no hay clientes. Este trabajo usa ${num(PRACTICAL_HOURS, 0)} horas prácticas al mes —dos personas, veintidós días, seis horas y media útiles— y deja visible el CIF que esa capacidad no logra aplicar.</p>
  <p>Finalmente, el costo de oportunidad del socio que diseña. Si Felipe Santo no cobrara sueldo, el modelo mostraría una utilidad más alta y una decisión peor: el negocio parecería rendir cuando en realidad consume el tiempo de su dueño. El sueldo de mercado del diseñador es el costo de usar ese tiempo aquí y no en otro taller. Se registra como costo fijo de producción. No es un capricho contable; es la única forma de que la utilidad signifique algo para quien aportó ${b(felipe.contribution, 0)} y además trabaja.</p>

  <h2 id="t-comp">Clasificación por comportamiento</h2>
  <p>El comportamiento del costo responde a una pregunta simple: si este mes se venden más ramos, ¿este peso sube? Si sube en proporción con la unidad, es variable. Si no se mueve dentro del rango de actividad del taller, es fijo. Si tiene un tramo que no se mueve y otro que sí, es mixto (Garrison, Noreen y Brewer, 2006). La clasificación no es una etiqueta eterna. El alquiler es fijo hasta que el local se queda chico. El sueldo del asistente es fijo hasta que San Valentín obliga a llamar a un refuerzo, y ese refuerzo, por unos días, se comporta como un costo del pico.</p>
  <p>En Aesthetic Cute son variables la flor y el preservado, la merma de receta, los insumos de taller, el empaque, la entrega, la energía que el cuarto frío consume de más cuando hay más órdenes, y la mano de obra eventual que ya va dentro del precio de la mesa íntima. Son fijos los sueldos de planta con su décimo y sus cargas, el alquiler, el cargo base de energía y agua, el mantenimiento del frío, el aseo, el software, los seguros, la contabilidad externa, la pauta base y la depreciación.</p>
  <p>La energía es el ejemplo limpio de costo mixto. El local paga un cargo aunque no se arme un solo ramo: luz de sala, nevera en mínimo, agua. Ese cargo, ${b(150)}, se clasifica fijo y se asigna a producción porque el cuarto frío es quien lo explica. Encima de eso, cada orden fresca abre la puerta, enciende luz de trabajo y exige más frío. Ese tramo se carga por unidad: ${b(nube.energy)} en el Ramo Nube, ${b(semana.energy)} en la suscripción mensual, ${b(mesa.energy)} en la mesa. Partir el mixto evita dos errores opuestos: tratar toda la luz como fija, y entonces el equilibrio se ve más alto de lo real, o tratarla toda como variable, y entonces un mes en cero ventas seguiría “ahorrando” una luz que igual llega en el recibo.</p>
  <p>La merma merece un párrafo propio. No es un costo fijo misterioso ni un porcentaje que se aplica al final sobre las ventas. Es variable, porque se echa a perder una fracción de lo que se compra para armar lo que se vende. El Ramo Nube lleva 16% de merma sobre la flor de la receta; el Editorial, 15%; la suscripción, 14%; la mesa, 12%; la caja preservada, solo 4%, porque ese material no compite con el calendario de apertura de la rosa fresca. Cargar la merma en la receta hace que el costo variable unitario ya sea el costo de la pieza terminada, no el de la pieza soñada sin tallos rotos.</p>
  <p>El rango relevante importa. Los fijos de este modelo caben mientras el taller no pase de ${num(PRACTICAL_HOURS, 0)} horas al mes y mientras el cuarto frío actual alcance. La mezcla meta usa ${num(m.targetHours, 1)} horas. Febrero, con factor 1.30, usa ${num(m.monthRows[1].hours, 1)} horas en el mes: todavía dentro de la capacidad mensual. El problema de febrero no es el mes, es la semana. Si el 45% de esas horas cae en la semana del 14, la demanda pico es ${num(m.monthRows[1].peakHours, 1)} horas contra ${num(PEAK_WEEK_HOURS, 0)} disponibles. El refuerzo de ${b(320, 0)} es la forma honesta de registrar que, en ese rango, un costo que era fijo se sale de madre.</p>
  <p>Garrison et al. (2006) advierten que la recta del costo variable es una aproximación. El mayorista no cobra lo mismo por diez tallos que por trescientos, y la entrega de una suscripción no cuesta cuatro veces la entrega de un ramo si se agrupan por barrio. El modelo usa costos lineales porque el volumen del primer año no llega a un tramo donde el descuento del importador cambie la decisión. Cuando las compras semanales de rosa pasen de un umbral que hoy no se alcanza, la receta se recalcula. Hasta entonces, la recta es la herramienta, no la verdad completa.</p>

  <h2 id="t-act">Clasificación por actividad</h2>
  <p>La segunda clasificación no pregunta si el costo se mueve, sino para qué se incurre. Polimeni et al. (1994) agrupan por función: producción, distribución, venta y administración. En un estudio floral las cuatro existen, aunque las haga poca gente. Producción es el taller: flor, horas de diseño, cuarto frío, mesas, herramienta. Distribución es llevar el ramo: mensajería y el transporte del montaje. Ventas es conseguir la orden: la socia comercial, el contenido, la pauta. Administración es lo que permite que el negocio exista frente al fisco y al arrendador: contabilidad, seguros, software, la parte del alquiler que no es taller.</p>
  <p>El alquiler se parte 70/30. El local tiene 48 m². La mayor parte es mesa, baldes y frío; una franja es sala de entrega y escritorio. No hay un estudio de tiempos que justifique el 70 con dos decimales. Es un criterio explícito y fácil de revisar el día que se mida de verdad. Lo incorrecto sería cargar el 100% a producción para inflar el costo del ramo, o el 100% a administración para que el ramo se vea artificialmente barato.</p>
  <p>Esta clasificación sirve para el informe de gerencia, no para el punto de equilibrio. El equilibrio usa el comportamiento, porque da igual si el peso fijo es de producción o de administración: igual hay que cubrirlo. La actividad sirve para otra pregunta: ¿el estudio gasta en hacer flores o en perseguirlas? Si la pauta crece y el taller sigue ocioso, el problema no es el costo variable del ramo. Si el taller está lleno y la pauta es mínima, el problema tampoco es “falta de marketing” por reflejo. La Tabla 1, más adelante, cruza las dos clasificaciones sobre el mes tipo.</p>
  <p>Drury (2018) señala que en las empresas de servicio el costo de “producir” es sobre todo gente y tiempo, no material. Aesthetic Cute está a medio camino. En el Ramo Nube la flor pesa más que la hora. En la mesa íntima la hora y el transporte ya compiten con la flor. Tratarla como una tienda que solo revende, o como un taller industrial con inventario de producto terminado, distorsiona el sistema de acumulación. Por eso el sistema del caso es híbrido: lote para lo repetido, orden para lo que tiene nombre y fecha.</p>

  <h2 id="t-elem">Elementos del costo</h2>
  <p>El costo de producción clásico tiene tres elementos: materia prima directa, mano de obra directa y costos indirectos de fabricación (García Colín, 2008). La materia prima directa se identifica en la unidad y vale la pena medirla por unidad. En el ramo, es la flor de la receta, el preservado de la caja y el empaque que el cliente se lleva. El alambre y la cinta floral de taller son tan pequeños por pieza que van como insumo directo igual, porque medirlo cuesta poco: se conoce la dotación por ramo. No hace falta un sistema de inventarios perpetuos de alambre para un estudio de este tamaño; sí hace falta que el costo unitario no los deje en cero.</p>
  <p>La mano de obra directa, en el libro, es el salario de quien toca el producto, trazable a la orden. En Aesthetic Cute los dos floristas son asalariados. Su pago no baja si el martes no hay bodas. Cargar sus sueldos como mano de obra directa variable inventaría un costo que no se comporta así, y además lo duplicaría si también entra al pool de indirectos. La decisión del caso es esta: la nómina de planta es costo fijo de producción y forma parte del pool de CIF. La única mano de obra que se traza a la unidad es la eventual ya cotizada dentro de la mesa íntima, ${b(mesa.extraLabor, 0)} por servicio, porque esa sí se contrata por el evento.</p>
  <p>Los costos indirectos son los de producción que no conviene, o no se puede, trazar a cada ramo: alquiler del taller, depreciación del frío y de las mesas, mantenimiento, aseo, cargo fijo de energía, y la nómina de planta con sus cargas. Se juntan en un pool y se aplican con una tasa. La base de aplicación es la hora de diseño. Es la base que de verdad limita al estudio. Un ramo no “usa metros” ni “usa kilos” de forma que explique el indirecto; usa tiempo de alguien que sabe armarlo.</p>
  <p>La depreciación se calcula en línea recta, sin valor residual, sobre la vida que se le estima a cada activo. El cuarto frío se deprecia en sesenta meses, el mobiliario en cuarenta y ocho, la herramienta y el equipo de cómputo en treinta y seis, las adecuaciones del local en veinticuatro. Es un criterio simple. El frío probablemente valga algo al final; ignorar el residual hace el costo mensual un poco más alto, lo cual, para decidir si el negocio vive, es el lado prudente. La depreciación no sale de la caja. Por eso el presupuesto operativo la resta y el presupuesto de efectivo no la paga otra vez.</p>
  <p>Las cargas sociales no son un “más o menos” del sueldo. Sobre el salario ordinario de enero y febrero el patrono aporta 13.25% a la CSS, 1.50% de seguro educativo y un supuesto de 1.05% de riesgo profesional, la tarifa mínima, sujeta al código de actividad que asigne la Caja. Desde marzo la CSS patronal pasa a 14.25% y el resto se mantiene. El décimo tercer mes se provisiona cada mes como un doceavo del salario, y sobre esa provisión se estima 10.75% de CSS patronal, que es la tasa usual del décimo y no la del salario ordinario. El detalle está en el Anexo A. Un estudiante que sume solo el sueldo bruto está omitiendo cerca de un tercio del costo de tener a alguien en planilla, entre décimo y cargas.</p>

  <h2 id="t-sis">Sistemas de acumulación</h2>
  <p>Acumular costos es el proceso de ir juntando, en una hoja o en una cuenta, lo que se sacrificó para obtener un objeto de costo (Polimeni et al., 1994). Hay dos sistemas de texto. Por órdenes de trabajo, cuando cada trabajo es distinto: un evento, un ramo con lista propia, una caja con dedicatoria y fecha. Por procesos, cuando unidades iguales recorren el mismo flujo y se promedian: la Nube del día, la suscripción que repite formato. Las empresas reales mezclan los dos. Blocher, Stout, Juras y Cokins (2019) describen sistemas híbridos precisamente para operaciones que tienen una línea estándar y un canal a la medida. Aesthetic Cute es ese caso.</p>
  <p>La orden de trabajo tiene un número, un cliente, una fecha y una hoja donde se cargan materiales directos y CIF aplicado. Cuando el trabajo se entrega, la hoja se cierra y su total pasa a costo de ventas. No hay almacén de “mesas íntimas a medio armar” que sobreviva la noche. El lote diario de Nube funciona al revés: se cuenta cuántas se armaron, se les carga el material de la receta y las horas del lote, y se promedia. Si un día se arman ocho y la receta dice ${b(nube.unit.materials)} de materiales, el lote carga ocho veces eso, más las horas. La diferencia entre la flor pedida al mayorista y la flor de la receta, si se sale del porcentaje previsto, es una variación de merma y se mira aparte. No se diluye en silencio.</p>
  <p>¿Por qué no un costeo basado en actividades completo, el ABC de Kaplan? Porque el estudio tiene un inductor que domina: la hora de diseño. Abrir centros de actividad para “atender el teléfono”, “publicar una historia” y “cambiar el agua de los baldes” exigiría mediciones que, con tres personas, cuestan más que lo que enseñan. Blocher et al. (2019) recuerdan que el ABC vale cuando los productos consumen los indirectos en proporciones muy distintas y el volumen no lo explica. Aquí la hora ya explica la diferencia entre una Nube y una mesa. El día que aparezcan contratos corporativos con mucha gestión y poca hora de taller, la hora dejará de alcanzar y habrá que partir el pool. Hoy no.</p>
  <p>El flujo físico y el flujo del costo van juntos. Entra la flor al almacén de materiales. Sale por requisición a una orden o a un lote. Se aplica el CIF. Se entrega. El costo deja producción en proceso y cae a costo de ventas. La Figura 1 resume esa secuencia. No hay flecha de regreso a producto terminado duradero, porque ese inventario no es la política del estudio. La excepción es la caja preservada: puede esperar unos días sin morirse. Aun así, el presupuesto no construye un almacén de cajas. Se arman contra pedido, con un colchón chico de materiales dentro del inventario de política, ${b(POLICY_INVENTORY, 0)}.</p>
  <p>Los asientos no son un adorno. Sirven para ver que el CIF aplicado no es el CIF real. Durante el mes se abona “CIF aplicados” por la tasa veces las horas. En la realidad se pagan alquiler, sueldos y luz, y se reconoce la depreciación, en una cuenta de CIF reales o directamente en las cuentas de gasto de producción. Al cierre, la diferencia es una variación. Si se aplicó de menos, el costo de ventas está corto y hay que aumentarlo. Si se aplicó de más, al revés. El apartado de la orden 214 hace los asientos con cifras del caso.</p>

  <h2 id="t-abs">Costeo variable, absorbente y tasa predeterminada</h2>
  <p>En costeo variable, el costo del producto es solo lo variable. Los fijos de producción son costo del periodo. En costeo absorbente, el producto se lleva también una tajada de los fijos de producción (Horngren et al., 2012). La utilidad del mes puede diferir entre los dos métodos cuando el inventario de producto terminado sube o baja, porque el absorbente deja fijos “guardados” en el inventario. En Aesthetic Cute esa diferencia es casi nula: no se acumula producto terminado. Lo que sí difiere es la lectura. El variable muestra cuánto contribuye cada pieza a pagar los fijos. El absorbente muestra si el precio cubre, además, el tiempo de taller que la pieza se llevó.</p>
  <p>La tasa predeterminada se calcula antes del periodo:</p>
  <p class="noindent">Tasa CIF = costos indirectos de producción presupuestados ÷ horas prácticas.</p>
  <p class="noindent">En el mes tipo, con la nómina de marzo, el pool de producción suma ${b(m.productionFixedSteady)}. Dividido entre ${num(PRACTICAL_HOURS, 0)} horas, la tasa es ${b(m.cifRate)} por hora de diseño. Se usa la nómina de marzo porque cuatro de los seis meses ya viven con la CSS de 14.25%, y porque el equilibrio se explica con un mes estable, no con el mes del pico.</p>
  <p>A la mezcla meta se le aplican ${b(m.appliedAtTarget)} y quedan ${b(m.underapplied)} sin aplicar. Esa cifra no es una pérdida escondida ni un error de suma. Es el costo de la capacidad que el plan no ocupa: el taller se armó para poder hacer el pico, y un mes normal no lo llena. Llevar ese subaplicado al costo de ventas del mes —que es lo que hace el estado de resultados de este trabajo, al restar todos los fijos reales— evita el autoengaño de creer que el costo del ramo es solo lo aplicado. El precio tiene que vivir con las dos verdades: la pieza, por hora, y el mes, por completo.</p>
  <p>Hay una tentación frecuente en los trabajos de curso: subir la tasa hasta que el subaplicado desaparezca, usando como base las horas que se espera trabajar y no las horas prácticas. Eso abarata el mes en apariencia y encarece la pieza, y además hace que febrero, cuando sí se trabajan más horas, sobreaplique y “gane” utilidad de más por un juego de tasas. La capacidad práctica deja el ocioso a la vista. Es menos halagadora y es la correcta.</p>

  <h2 id="t-pre">Fijación del precio de venta</h2>
  <p>El precio puede construirse desde el costo hacia afuera, o desde el mercado hacia adentro. El costeo plus suma un margen sobre el costo variable o sobre el costo absorbente. El precio objetivo parte de lo que la plaza paga y pregunta si el costo cabe (Horngren et al., 2012). En floristería circula además una regla de taller: la flor se multiplica por tres y de ahí sale el ramo. La regla es un atajo de contribución. No sabe de entregas, ni de suscripciones con cuatro viajes, ni de un evento cuyo transporte no es flor.</p>
  <p>Aesthetic Cute fija el precio de lista en el rango de plaza y lo prueba contra tres pisos. El primero: el costo variable. Ninguna pieza se vende por debajo de lo que cuesta producir una más. El segundo: el costo absorbente, variable más CIF de sus horas. El tercero: el mes. Aunque cada pieza cubra su tasa, el mes puede no cubrir el subaplicado y los gastos de venta y administración, que no están en el CIF de producción. Por eso el precio no se “calcula y se publica” en un solo paso. Se propone, se arma la mezcla y se mira el resultado operativo.</p>
  <p>Los precios de lista quedan así. Ramo Nube, ${b(nube.price, 0)}, en la banda media de ramos de regalo. Ramo Editorial, ${b(editorial.price, 0)}, en la banda de piezas de autor. Caja Cute Forever, ${b(forever.price, 0)}, como regalo que no depende del día. Suscripción Semana Cute, ${b(semana.price, 0)} al mes. Mesa íntima, ${b(mesa.price, 0)}. Son supuestos de plaza, no un censo. Si una cotización real de cinco floristerías de la ciudad los mueve, se mueve la lista y se recalcula la contribución. El método no cambia.</p>
  <p>El margen no se pide igual en todas las piezas. La suscripción contribuye menos en porcentaje porque carga cuatro entregas: es un producto de relación, no de margen máximo. La Nube es la que más rota y la que educa el ojo del cliente. La mesa es poca en unidades y grande en pesos; rechazar una mesa mal cotizada salva el mes, y aceptar una bien cotizada lo compone. El apartado de precio muestra la ficha de las cinco.</p>

  <h2 id="t-pe">Punto de equilibrio y costo-volumen-utilidad</h2>
  <p>El punto de equilibrio operativo es el nivel de ventas en el que la contribución alcanza a pagar los costos fijos. En una sola pieza, las unidades de equilibrio son los fijos divididos entre la contribución unitaria. Con una mezcla, lo correcto es usar la razón de contribución ponderada: contribución total de la mezcla dividida entre ventas de la mezcla (Garrison et al., 2006). El equilibrio en pesos es:</p>
  <p class="noindent">Ventas de equilibrio = costos fijos ÷ razón de margen de contribución.</p>
  <p>Los supuestos del modelo CVP viajan con el resultado. Los costos variables son lineales. Los fijos no saltan dentro del rango. La mezcla se mantiene: no vale el equilibrio calculado con mucha mesa si el mes real se llena solo de Nube. El inventario de producto terminado no absorbe ni libera fijos, supuesto que aquí sí se cumple. Y el “mes” es el mes tipo, con la nómina de marzo y sin la pauta extraordinaria de febrero. El pico tiene su propio presupuesto; no se promedia con marzo para que el equilibrio se vea más amable.</p>
  <p>El margen de seguridad dice cuánto pueden caer las ventas, en porcentaje, antes de tocar el equilibrio. Un margen alto no es una medalla: es holgura para un oficio en el que un miércoles de lluvia y un mayorista en falta ocurren juntos. La sensibilidad del semestre, más adelante, baja toda la mezcla 20% y 40% y muestra si la holgura es de papel.</p>
  <p>Conviene no confundir equilibrio contable con equilibrio de caja. Se puede estar sobre el equilibrio y corto de efectivo si los clientes corporativos pagan a 30 días y la flor se paga el lunes. En este caso la brecha es chica, porque el 92% se cobra en el mes y la suscripción se cobra por adelantado. Aun así, el presupuesto financiero existe precisamente para no dar por buena la utilidad que todavía no está en el banco.</p>

  <h2 id="t-pre2">Presupuesto operativo y financiero</h2>
  <p>El presupuesto maestro, como lo ordena Ramírez Padilla (2008), empieza por las ventas y de ahí deriva producción, compras, gastos y, al final, el estado de resultados presupuestado y el flujo de efectivo. En una floristería de pedido, producción y ventas son casi el mismo número de unidades. No se presupuesta un almacén de ramos. Se presupuesta la compra de materiales del mes, el inventario de política y el momento en que se le paga al mayorista.</p>
  <p>El presupuesto operativo de Aesthetic Cute tiene, mes a mes: unidades por pieza según un factor de temporada, ventas, costo variable, contribución, nómina con la tasa de ese mes, gastos fijos de operación, depreciación, partidas extraordinarias del pico, resultado operativo, y una provisión de impuesto sobre la renta del 25% sobre la utilidad contable acumulada cuando esta es positiva. La provisión es didáctica. No es la conciliación fiscal ni el anticipo que en la práctica se paga al fisco. Sirve para no presentar como utilidad del socio un dinero que el impuesto todavía puede llevarse.</p>
  <p>El presupuesto financiero traduce eso a caja. Entra el 92% de la venta del mes más lo que había por cobrar. Sale el 70% de la compra de materiales del mes más lo que se debía, y sale todo lo demás que es desembolso: entregas, nómina, alquiler, pauta. No sale la depreciación. El inventario baja en enero de ${b(OPENING_INVENTORY, 0)} a ${b(POLICY_INVENTORY, 0)} y después se mantiene: se compra lo que se consume. El depósito de garantía no es gasto; es un activo que sigue en el balance.</p>
  <p>La temporada no es un adorno del factor. Enero, 50%: apertura y resaca de fiestas. Febrero, 130%: San Valentín, con pauta extra y refuerzo. Marzo, 68%: la Semana Santa de 2027 cae al final del mes, con domingo de Resurrección el 28 de marzo, y la ciudad se vacía unos días. Abril, 84%. Mayo, 110%: graduaciones, con una pauta propia. Junio, 96%: empiezan las bodas civiles y las cenas. El 8 de diciembre no está, y esa ausencia es una decisión de calendario, no un olvido. Se discute en las recomendaciones.</p>

  <h2 id="t-nof">Diagnóstico y necesidad operativa de fondos</h2>
  <p>La necesidad operativa de fondos es el dinero que el ciclo del negocio atrapa: inventario más cuentas por cobrar, menos el financiamiento espontáneo de los proveedores. No es lo mismo que la inversión en activos fijos, y no es lo mismo que la caja de seguridad. Confundirlas hace que los socios aporten de más “por si acaso” o, peor, de menos y se queden sin flor un jueves.</p>
  <p>En el mes tipo el inventario operativo se estima como cuatro días de flor fresca —no se puede tener más sin regalarle el dinero a la merma— y veinte días de empaque y preservado. Las cuentas por cobrar son el 8% de la venta que pasa al mes siguiente. Las cuentas por pagar son el 30% de la compra de materiales, el tramo que el mayorista deja a la semana siguiente. Esos plazos son política del caso, no un contrato firmado. Si el mayorista pasa a contado, la necesidad sube de un golpe y la caja de arranque deja de alcanzar.</p>
  <p>El diagnóstico del semestre mira cuatro señales. La contribución de la mezcla, para ver si el oficio paga. El resultado operativo, para ver si los fijos caben. La caja mínima del semestre, para ver si el patrimonio alcanza. Y el margen de seguridad, para ver cuánto error de ventas soporta el plan. Un negocio puede tener las cuatro bien y aun así ser una mala idea si el capital queda preso para siempre. Por eso el informe de gerencia dice qué se hace con la caja que sobre en junio: no se reparte todavía.</p>

  <h2 id="t-eti">Ética y sostenibilidad en la gestión del costo</h2>
  <p>Controlar costos no es pagar menos por principio. Es saber qué se sacrifica y quién lo carga. Hay una forma de “bajar el costo” que consiste en no registrar el sueldo del socio, estirar el pago al productor de Boquete y tratar la merma como si no hubiera existido. El estado se ve mejor y el oficio se vuelve mentira. Hansen y Mowen (2007) hablan de la ética en la información de costos cuando advierten que el sistema puede usarse para esconder, no solo para mostrar. Este proyecto toma el otro lado: prefiere un costo más alto y explicable.</p>
  <p>En lo ambiental, la decisión de no usar espuma floral cambia un insumo barato por alambre reutilizable y por más minutos de armado. Ese minuto está en las horas de la receta. El empaque de papel y cinta, en lugar de celofán, está en el costo de empaque de cada pieza. La merma que se composta sigue costando el tallo; el compostaje evita un costo ambiental que el estado de resultados no tiene línea para nombrar, y por eso se nombra aquí. Parte de la flor es de altura, de Chiriquí, y parte es rosa importada de la región andina, que es la realidad de la plaza panameña. El caso no se adorna diciendo que todo es local.</p>
  <p>En lo social, el piso es no pagar el mínimo como si fuera una meta. Los sueldos del modelo están definidos como costo, con décimo y con cargas, y el refuerzo de febrero se factura: no se pide como favor. En lo económico, el bienestar que el proyecto puede prometer no es una donación vaga. Es un negocio que cubre su equilibrio, retiene la utilidad del primer semestre y no crece abriendo un segundo local antes de saber su merma. Crecer sin ese dato es trasladar el desorden a otra dirección.</p>

  <h2 id="t-var">Variaciones: lo que el costo presupuestado no alcanza a decir</h2>
  <p>Un presupuesto que no se compara con lo ocurrido es una carta de buenas intenciones. Horngren et al. (2012) organizan el control en variaciones: la diferencia entre lo que debía haber costado la operación real y lo que costó. En un estudio floral las variaciones que importan caben en cuatro preguntas. ¿La flor salió más cara por tallo? ¿Se botó más de lo que la receta admite? ¿Se trabajaron más horas de las que la pieza pedía? ¿El mes trajo menos ventas de las que pagan los fijos? Cada una se puede calcular con los datos que el taller ya tiene, sin un departamento de contraloría.</p>
  <p>La variación de precio de la materia prima es la diferencia entre el precio real del tallo y el precio de la receta, multiplicada por la cantidad comprada. Si la rosa de la Nube está en ${b(nube.flower)} por ramo antes de merma y el mayorista la entrega un 10% más cara durante una semana de escasez, esa semana el ramo carga de más antes de que nadie haya desperdiciado un pétalo. Conviene separarla de la merma. Si se juntan las dos, el equipo culpa al armado cuando el problema fue la compra, o regaña al comprador cuando los tallos se abrieron en el balde. Aesthetic Cute registra el precio del lote en la factura y la merma en el conteo del cierre del día. Son dos papeles distintos y caben en una libreta.</p>
  <p>La variación de merma, o de eficiencia de la flor, compara la flor que la receta autoriza con la flor que realmente se consumió para las piezas vendidas. En la Nube la receta autoriza ${pct(nube.waste, 0)} sobre ${b(nube.flower)}. Si un día se venden ocho Nube, la flor autorizada es ocho veces ${b(nube.unit.flower)}. Lo que se haya sacado del cuarto frío por encima de eso es variación desfavorable, y lo que se haya ahorrado es favorable solo si el ramo no salió pobre: ahorrar flor bajando el estándar es otra cosa, es cambiar el producto sin decirlo. Por eso el control de merma se mira junto con una foto o un ojo del diseñador, no solo con la balanza. El número dice cuánto; el ramo dice si seguía siendo una Nube.</p>
  <p>La variación de volumen, o de capacidad, es la que ya aparece como CIF subaplicado. El pool del mes tipo es ${b(m.productionFixedSteady)} y la mezcla meta solo aplica ${b(m.appliedAtTarget)}. Los ${b(m.underapplied)} que faltan no significan que el alquiler haya subido. Significan que las horas prácticas no se llenaron. Es desfavorable para el resultado y es informativa para la gerencia: el local y los dos sueldos están dimensionados para una semana que ocurre pocas veces al año. Tratar esa variación como “error de la tasa” y recalcular la tasa cada mes para que dé cero es borrar el dato. La tasa se mantiene. La variación se explica. Si durante tres meses seguidos el subaplicado supera la mitad del pool, entonces sí se revisa la capacidad: sobra gente, sobra local, o falta venta. No se revisa la fórmula para que el ramo se vea más caro y la variación desaparezca.</p>
  <p>La variación de presupuesto de gastos fijos compara lo que se iba a gastar con lo que se gastó, a igual estructura. El alquiler no debería moverse. La pauta base de ${b(240, 0)} sí puede moverse, y si se mueve hay que decir por qué. Febrero tiene autorización previa para gastar ${b(480, 0)} de más en pauta y ${b(320, 0)} en refuerzo. Si en febrero el refuerzo cuesta ${b(500, 0)}, la variación es de ${b(180, 0)} y se conversa. Si en marzo aparece un refuerzo que nadie autorizó, la variación no es de temporada: es de disciplina. Garrison et al. (2006) insisten en que el presupuesto flexible —el que ajusta los variables al volumen real y deja los fijos quietos— es el que sirve para evaluar. Comparar el costo total de un enero flojo contra el costo total de la mezcla meta, y concluir que “se ahorró”, es un error de principiante: se gastó menos flor porque se vendió menos. El presupuesto flexible de Aesthetic Cute dirá, cada mes: variables autorizados por las unidades reales, fijos autorizados del mes, y la diferencia contra lo ocurrido.</p>
  <p>Hay una variación que los libros industriales casi no nombran y una floristería no puede ignorar: la variación de calendario. Un ramo no vendido el sábado no se vende el martes como si fuera tornillo. Pasa a merma o se degrada a un ramo más chico. El sistema de acumulación del caso, al no dejar producto terminado de un día para otro, obliga a que esa variación aparezca el mismo día, en el conteo del cuarto frío. Es incómodo y es el punto. Un inventario de “ramos casi listos” suavizaría el resultado de la semana y pudriría la flor. Se prefiere el resultado honesto.</p>
  <p>El informe del primer lunes de cada mes, el que se pide en el cierre de gerencia, cabe en una hoja: precio real del tallo contra receta, merma real contra receta, horas reales contra horas de las piezas vendidas, ventas reales contra el factor del mes, y caja real contra la Tabla 4. Cinco líneas. Si una se pone roja, se decide esa semana. El control de costos de un estudio de tres personas no necesita más papelería que esa. Necesita que la hoja exista y que los socios la firmen, aunque uno de ellos sea quien armó los ramos y preferiría no mirar la merma.</p>

  <h2 id="entorno">El entorno en el que el costo tiene que vivir</h2>
  <p>La Ciudad de Panamá no es un mercado floral abstracto. Tiene un calendario propio, una logística de importación y una geografía de barrios que cambia el costo de entrega. Ignorar eso produce un presupuesto bonito y falso. El caso lo incorpora en los factores de temporada y en la ficha de entrega, y conviene decir de dónde salen, para que se puedan cambiar si la realidad del equipo es otra.</p>
  <p>El Día de la Madre se celebra el 8 de diciembre. En la plaza local esa fecha mueve más flor que el 14 de febrero. San Valentín es fuerte, visible y concentrado en parejas jóvenes, que es justo el mercado meta de Aesthetic Cute, pero no es el techo del año. Presupuestar enero-junio sin decir esta frase sería esconder el riesgo más grande del segundo semestre: una semana de diciembre que puede pedir el doble de rosa que febrero, con el mismo cuarto frío y las mismas dos personas. Por eso la recomendación no es “pensar en diciembre algún día”. Es dejar la caja de junio quieta y armar ese presupuesto en julio, cuando ya se sepa la merma real del primer semestre.</p>
  <p>La Semana Santa de 2027 cae tarde. El domingo de Resurrección es el 28 de marzo, así que la última semana de marzo la ciudad se mueve hacia el interior o cierra oficinas. Un estudio en Bella Vista, que vive del regalo de entre semana, siente ese vacío. El factor 0.68 de marzo no es pesimismo: es el hueco de esa semana más un arranque de mes normal. Abril vuelve con la ciudad en su sitio. Si el equipo observa que sus clientes viajan menos de lo que el caso supone, sube el factor; no se defiende el 0.68 como si fuera una ley.</p>
  <p>La flor de corte que se vende en Panamá llega en buena parte por avión o por barco desde Ecuador y Colombia, y otra parte baja de Chiriquí. El costo del tallo puesto en el taller incluye ese flete, aunque la receta lo muestre como un solo número. Cuando el flete se encarece, no es “la merma”: es precio. Cuando la carretera hacia la altura se corta por lluvia, falta follaje y se sustituye por otro verde más caro o más feo. El modelo no simula ese corte porque no se puede calendarizar, pero la caja de arranque de ${b(m.openingCash, 0)} existe también para comprar de emergencia sin pedirle al socio un aporte nuevo un jueves a las seis de la tarde.</p>
  <p>La entrega dentro de la ciudad no cuesta lo mismo en Bella Vista que hacia Costa del Este en hora pico. La ficha usa un promedio: ${b(nube.delivery)} en la Nube, ${b(semana.delivery)} en la suscripción mensual, ${b(mesa.delivery)} cuando hay que montar. El promedio es justo para el precio de lista y es injusto para una orden concreta que cruza la ciudad a las cinco. Por eso la mesa y el pedido corporativo se cotizan con la entrega real, no con el promedio, y la diferencia se anota en la orden. Si el equipo empieza a enviar muchas Nube lejos y sigue usando el promedio, la contribución de la Tabla 3 se vuelve una ficción. El control del primer lunes debería incluir, aunque sea a ojo, si las entregas se están yendo del barrio.</p>
  <p>La competencia relevante no es toda floristería con nevera. Es quien vende regalo con estética y entrega el mismo día: estudios pequeños de Casco y de San Francisco, y las opciones de ramos genéricos en supermercado, que ponen un piso de precio. Aesthetic Cute no gana bajando la Nube a ese piso. La Nube a ${b(nube.price, 0)} tiene que verse, en la mano, distinta de la del supermercado: otra cinta, otra composición, otra duración. Si no se ve distinta, el costo absorbente de ${b(nube.full)} no se sostiene frente a un ramo de ${b(18, 0)} que el cliente ya entiende. La estrategia de costos y la estrategia de producto son la misma decisión. Un análisis que baje el precio para “entrar” sin cambiar la receta solo adelgaza la contribución y empuja el equilibrio hacia arriba, es decir, obliga a vender más de algo que se parece a lo que ya existe más barato.</p>
  <p>El crecimiento que el caso se permite —suscripciones, cuatro contratos con cafés, y más adelante un punto de entrega sin segundo cuarto frío— está dibujado para no duplicar el pool de CIF. Un segundo local con su alquiler y su frío podría sumar fácilmente otros ${b(1500, 0)} de fijo al mes. Con la razón de contribución de ${pct(m.cmRatio)}, ese fijo extra pediría alrededor de ${b(cents(1500 / m.cmRatio))} de venta adicional solo para quedar igual. No es imposible. Es una decisión que se toma cuando el primer taller ya aplica más horas de las que hoy deja ociosas, no cuando los socios tienen ganas de una segunda dirección. El costo, otra vez, dice cuándo crecer.</p>

  <h2 id="casa">La organización Aesthetic Cute</h2>
  <p>Aesthetic Cute, S.A. es el nombre comercial del caso. El estudio abre en enero de 2027 en un local de 48 m² sobre Calle Uruguay, corregimiento de Bella Vista, Ciudad de Panamá. Se eligió esa calle y no Casco Viejo porque el alquiler de un local visible en Casco se come la contribución antes de que el ramo salga a la mesa, y no un centro comercial porque la estética del estudio —crema, blush, salvia, poco mostrador y mucho taller— se pierde en un pasillo de marcas. Bella Vista da paso de oficina y de residencia, que es de donde sale el regalo entre semana.</p>
  <p>La reseña cabe en un párrafo porque la empresa no tiene historia: se está fundando. Los socios juntan oficio y venta. ${esc(felipe.name)}, ${esc(felipe.role).toLowerCase()}, aporta ${b(felipe.contribution, 0)} y trabaja el taller con un sueldo de ${b(1200, 0)}. ${esc(camila.name)}, ${esc(camila.role).toLowerCase()}, aporta ${b(camila.contribution, 0)} y lleva la relación con clientes, suscripciones y eventos, con un sueldo de medio tiempo de ${b(560, 0)}. Hay una plaza de asistente de floristería, por ${b(780, 0)}, que se contrata al abrir. El logo del caso es una flor de cinco pétalos en blush sobre fondo rosa; va en la marca, en el empaque y en este documento como identidad, no como un gasto activado.</p>
  <p class="noindent"><strong>Misión.</strong> Diseñar y entregar flores con una estética reconocible, a un precio que cubra el tallo, el tiempo y el oficio, sin esconder la merma.</p>
  <p class="noindent"><strong>Visión.</strong> Ser, en tres años, el estudio de referencia del regalo floral cuidado en la Ciudad de Panamá, con una suscripción fiel y un solo taller que alimente más de un punto de entrega.</p>
  <p class="noindent"><strong>Valores.</strong> Oficio visible, precio explicable, pago puntual a quien corta y a quien arma, y cuidado del material que no se vende.</p>
  <p>El sector es el comercio al por menor de flores y plantas, con un tramo de servicio en los eventos íntimos. El mercado meta son personas de 22 a 40 años en Bella Vista, San Francisco, Marbella y, por entrega, Costa del Este y Punta Pacífica, más pequeños comercios que quieren flor semanal sin montar su propio florero improvisado. No es el mercado de las exequias. Esa renuncia baja volumen y sube el ticket, y obliga a que la contribución de cada ramo sea alta porque no habrá cien condolencias al mes para diluir el alquiler.</p>
  <p>La propuesta de valor es una carta corta con la misma cara en todas las piezas: paleta limitada, cinta de seda o algodón, sin espuma, con entrega el mismo día dentro de la ciudad. El plan de crecimiento a mediano plazo, doce a dieciocho meses, es llegar a ochenta suscripciones y a cuatro contratos semanales con cafés o tiendas. A largo plazo, treinta y seis meses, se abre un punto de entrega en Costa del Este que no tiene cuarto frío grande: la flor se arma en Bella Vista y se despacha. Abrir un segundo taller antes de ese plazo duplicaría el pool de CIF y empujaría el equilibrio hacia arriba sin haber llenado el primero.</p>
  <p>La inversión de los socios se reparte como muestra la Tabla 1. La caja de arranque no es un sobrante olvidado: es el colchón para comprar la flor de la primera quincena antes de que la ciudad aprenda el nombre del estudio.</p>
  ${table(
    "Tabla 1. Destino del aporte de los socios",
    ["Destino", "Monto"],
    [
      ["Cuarto frío, mobiliario, herramienta, cómputo y adecuaciones", b(m.assetCost, 0)],
      ["Depósito de garantía del local (dos meses)", b(DEPOSIT, 0)],
      ["Inventario inicial de flor, preservado y empaque", b(OPENING_INVENTORY, 0)],
      ["Constitución, aviso de operación y permisos", b(PERMITS, 0)],
      ["Campaña de apertura", b(CAMPAIGN, 0)],
      ["Caja de arranque", b(m.openingCash, 0)],
      ["Aporte total", b(CAPITAL, 0)],
    ],
  )}
  <p>El diagnóstico de partida es el de un negocio que todavía no opera. No hay estados históricos que analizar. Lo que sí hay es una estructura: activos productivos de ${b(m.assetCost, 0)}, un ciclo corto de cobranza y un inventario perecedero que no puede crecer “por si viene gente”. La necesidad operativa de fondos del mes tipo, calculada con cuatro días de flor fresca, veinte días de empaque y preservado, 8% de venta por cobrar y 30% de compra por pagar, es ${b(m.nof)}. Cabe dentro de la caja de arranque de ${b(m.openingCash, 0)} con holgura. Esa holgura es deliberada. El primer error de un estudio nuevo es quedarse sin caja el mismo día en que el mayorista no fía.</p>

  <h2 id="carta">Productos y servicio</h2>
  <p>La carta tiene cinco piezas. El Ramo Nube (${esc(nube.sku)}) es el diario: rosas garden, lisianthus y eucalipto, a ${b(nube.price, 0)}. El Ramo Editorial (${esc(editorial.sku)}) es la pieza de autor, a ${b(editorial.price, 0)}. La Caja Cute Forever (${esc(forever.sku)}) guarda seis rosas preservadas, a ${b(forever.price, 0)}, y existe para que el estudio venda también cuando no hay flor fresca bonita o cuando el cliente quiere un regalo que dure. La suscripción Semana Cute (${esc(semana.sku)}) entrega cuatro ramos pequeños al mes por ${b(semana.price, 0)}, cobrados al empezar el mes. La Mesa Íntima (${esc(mesa.sku)}), a ${b(mesa.price, 0)}, monta un centro, dos floreros pequeños y un ramo de mano para una propuesta, un baby shower o una mesa de hasta veinte personas.</p>
  <p>Las metas del mes lleno, el factor 1.00, son ${nube.target} Nube, ${editorial.target} Editoriales, ${forever.target} cajas, ${semana.target} suscripciones y ${mesa.target} mesas. No son un pronóstico de mercado con intervalo de confianza. Son el plan de capacidad: las horas de esa mezcla suman ${num(m.targetHours, 1)}, por debajo de las ${num(PRACTICAL_HOURS, 0)} prácticas. Un día típico de Nube, repartiendo la meta entre veintidós días, son ${num(dayNube, 1)} ramos. Es un número que dos personas pueden armar sin convertir el taller en una línea de producción, y es suficiente para que el estudio se vea vivo desde la calle.</p>
  <p>Los proveedores del caso se parten en tres. Rosa y lisianthus importados, por mayoristas que traen de Ecuador y Colombia, con compra dos veces por semana. Follaje y algo de flor de altura, de Boquete y Cerro Punta, una vez por semana. Preservados y empaque, con pedido más largo. Esa mezcla es la que justifica las mermas distintas. La rosa de viaje se lastima más que el preservado. El presupuesto no necesita el nombre comercial del mayorista; necesita el costo del tallo puesto en el taller, que es el que entra en la receta.</p>

  <h2 id="clas">Clasificación aplicada de los costos</h2>
  <p>La Tabla 2 clasifica el mes tipo —mezcla meta y cargas de marzo— por comportamiento y por actividad. Los variables son la flor con su merma, los insumos, el empaque, la entrega, la mano de obra eventual de las mesas y la energía variable. Los fijos son la nómina de planta ya cargada, la depreciación y los gastos de estructura. La suma de los variables debe leerse junto con el costo variable del estado de resultados del mes tipo, ${b(m.steady.variable)}. Si un lector arma la tabla y no le cuadra con ese total, hay una línea corrida de sitio; no son dos “versiones” del costo.</p>
  ${table(
    "Tabla 2. Costos del mes tipo por comportamiento y actividad",
    ["Concepto", "Comportamiento", "Actividad", "Monto"],
    [
      ...m.variableParts.map((row) => [esc(row.name), row.behavior, row.activity, b(row.amount)]),
      ...m.steadyPay.lines.map((row) => [
        esc(row.role),
        "Fijo",
        row.activity === "produccion" ? "Producción" : "Ventas",
        b(row.total),
      ]),
      ...m.dep.map((row) => [
        esc("Depreciación: " + row.name),
        "Fijo",
        row.activity === "produccion" ? "Producción" : "Administración",
        b(row.monthly),
      ]),
      ["Alquiler del taller (70%)", "Fijo", "Producción", b(1155)],
      ["Alquiler de sala y gestión (30%)", "Fijo", "Administración", b(495)],
      ["Energía y agua, cargo fijo", "Fijo", "Producción", b(150)],
      ["Mantenimiento del cuarto frío", "Fijo", "Producción", b(48)],
      ["Aseo y residuos vegetales", "Fijo", "Producción", b(70)],
      ["Internet, telefonía y software", "Fijo", "Administración", b(95)],
      ["Seguros del local", "Fijo", "Administración", b(78)],
      ["Honorarios contables", "Fijo", "Administración", b(180)],
      ["Contenido y pauta base", "Fijo", "Ventas", b(240)],
    ],
    3,
  )}
  <p>Leída por actividad, la tabla dice que el peso está en producir, como tiene que estar en un estudio, y que distribución no es “un delivery que se ve después”: es una línea propia, de ${b(m.variableParts[3].amount)} en el mes tipo, porque la suscripción entrega cuatro veces. Leída por comportamiento, dice que los fijos del mes tipo son ${b(m.steadyFixed)} y que no negocian con un sábado flojo. El alquiler partido y la energía partida son las dos decisiones de clasificación que más cambian el costo del ramo si se hacen al revés. Por eso quedan explícitas y no dentro de un rubro “gastos varios”.</p>
  <p>Los costos de febrero que no están en esta tabla —pauta de San Valentín por ${b(480, 0)} y refuerzo por ${b(320, 0)}— son fijos de ese mes, no de la estructura. No se prorratean entre los doce meses para disimular el pico. El presupuesto los pone en febrero, que es cuando se desembolsan y cuando hacen falta.</p>

  <h2 id="precio">Cálculo del precio de venta</h2>
  <p>La ficha de cada pieza sigue el mismo orden. Primero la flor de la receta. Después la merma, que lleva el costo de la flor al costo de la flor realmente comprada por cada pieza vendida. Luego insumos, empaque, entrega, energía variable y, si existe, mano de obra eventual. Esa suma es el costo variable. Encima se aplica el CIF: horas de diseño por ${b(m.cifRate)}. El total es el costo absorbente. El precio de lista se compara con los dos.</p>
  <p>El Ramo Nube, que es la pieza que más se va a repetir, se muestra completo para que el procedimiento quede visto una vez. La flor de receta cuesta ${b(nube.flower)}. Con merma de ${pct(nube.waste, 0)} el costo de flor por ramo vendido es ${b(nube.unit.flower)}. Insumos, ${b(nube.consumables)}. Empaque, ${b(nube.packaging)}. Entrega ponderada, ${b(nube.delivery)}: no todos los ramos viajan, y el que se recoge en el local no debe cargar un mensajero completo, por eso la entrega de la ficha ya es un promedio. Energía variable, ${b(nube.energy)}. Costo variable, ${b(nube.unit.total)}. En ${num(nube.hours, 2)} horas se aplican ${b(nube.cif)} de CIF. Costo absorbente, ${b(nube.full)}. Precio, ${b(nube.price, 0)}. Contribución unitaria, ${b(nube.unit.contribution)}, es decir ${pct(nube.unit.cmRatio)}. Sobre el costo absorbente el precio deja ${pct(nube.marginOnFullRatio)}.</p>
  <p>La regla de “flor por tres” daría, sobre ${b(nube.flower)} de receta sin merma, un precio cercano a ${b(nube.flower * 3, 2)}. El precio de lista está por encima de ese atajo, y tiene que estarlo: el atajo no paga empaque, entrega, merma ni hora. Usarlo solo habría dejado el ramo más barato que su propio costo absorbente o, en el mejor caso, sin aire para el alquiler. La lista de ${b(nube.price, 0)} cabe en lo que la ciudad ya paga por un ramo de regalo medio y deja contribución de ${pct(nube.unit.cmRatio, 0)}.</p>
  ${table(
    "Tabla 3. Del costo variable al precio de lista",
    ["Pieza", "Costo variable", "Horas", "CIF aplicado", "Costo absorbente", "Precio", "Razón CM"],
    priceRows,
  )}
  <p>Ninguna pieza queda por debajo de su costo variable ni de su costo absorbente. La suscripción es la de menor razón de contribución, ${pct(semana.unit.cmRatio)}, porque su entrega mensual cuesta ${b(semana.delivery)}: cuatro viajes. Se acepta esa razón porque la suscripción se cobra al inicio del mes, ordena la compra de flor y llena horas de días que de otro modo estarían ociosos. Bajarla más, para “ganar clientes”, solo tendría sentido si el mes ya cubrió el equilibrio y la hora de taller no tiene otro uso. En la apertura, no es el caso.</p>
  <p>La mesa íntima concentra ${b(mesa.unit.contribution)} de contribución en un solo trabajo de ${num(mesa.hours, 1)} horas. Por eso la hoja de orden, en el apartado siguiente, se hace sobre una mesa y no sobre una Nube. Es el objeto de costo donde equivocarse sale más caro, y donde el cliente suele pedir un descuento “porque es para una propuesta”. El piso de negociación es el costo variable de ${b(mesa.unit.total)}, y ni siquiera ese piso es aceptable como política: por debajo del absorbente de ${b(mesa.full)} el evento está usando el taller sin pagar su hora. Un descuento de cortesía, si se da, se da sobre el precio de ${b(mesa.price, 0)} y se detiene antes de ${b(mesa.full)}.</p>

  <h2 id="orden">Sistema de acumulación aplicado</h2>
  <p>El sistema es híbrido, como se anunció en el marco. Ramo Nube y suscripción se acumulan por lote diario. Ramo Editorial cuando cambia la receta del cliente, caja preservada y mesa íntima se acumulan por orden de trabajo. La Figura 1 muestra el camino común: la requisición sale del almacén, cae en la orden o en el lote, recibe CIF por hora y, el mismo día, pasa a costo de ventas.</p>
  <figure>
    ${flowChart()}
    <figcaption>Figura 1. Flujo de acumulación del costo en Aesthetic Cute.</figcaption>
  </figure>
  <p>La ilustración numérica es la orden 214, una mesa íntima del 12 de febrero, víspera de San Valentín. Se usan los costos unitarios de la ficha, que ya incluyen la merma de la receta. Materiales directos —flor con merma, insumos y empaque—: ${b(mesa.unit.materials)}. Horas de diseño: ${num(mesa.hours, 2)}. CIF aplicado: ${num(mesa.hours, 2)} × ${b(m.cifRate)} = ${b(mesa.cif)}. Entrega y montaje: ${b(mesa.delivery)}. Energía variable: ${b(mesa.energy)}. Mano de obra eventual del servicio: ${b(mesa.extraLabor)}. El costo acumulado de la orden es ${b(cents(mesa.unit.materials + mesa.cif + mesa.delivery + mesa.energy + mesa.extraLabor))}, igual al costo absorbente de la ficha, ${b(mesa.full)}. El precio es ${b(mesa.price, 0)}. La orden deja contribución y cubre su hora.</p>
  <p class="noindent">Los asientos, en balboas, quedan así.</p>
  <p class="entry">Al retirar materiales del almacén:</p>
  <p class="entry">Producción en proceso — Orden 214 <span style="float:right">${b(mesa.unit.materials)}</span></p>
  <p class="entry cr">Inventario de materiales <span style="float:right">${b(mesa.unit.materials)}</span></p>
  <p class="entry">Al aplicar el indirecto del taller:</p>
  <p class="entry">Producción en proceso — Orden 214 <span style="float:right">${b(mesa.cif)}</span></p>
  <p class="entry cr">Costos indirectos aplicados <span style="float:right">${b(mesa.cif)}</span></p>
  <p class="entry">Al pagar entrega, energía del servicio y el refuerzo de esa mesa:</p>
  <p class="entry">Producción en proceso — Orden 214 <span style="float:right">${b(cents(mesa.delivery + mesa.energy + mesa.extraLabor))}</span></p>
  <p class="entry cr">Bancos <span style="float:right">${b(cents(mesa.delivery + mesa.energy + mesa.extraLabor))}</span></p>
  <p class="entry">Al entregar, porque no queda inventario de producto terminado:</p>
  <p class="entry">Costo de ventas <span style="float:right">${b(mesa.full)}</span></p>
  <p class="entry cr">Producción en proceso — Orden 214 <span style="float:right">${b(mesa.full)}</span></p>
  <p class="entry">Al cobrar el servicio:</p>
  <p class="entry">Bancos <span style="float:right">${b(mesa.price, 0)}</span></p>
  <p class="entry cr">Ventas <span style="float:right">${b(mesa.price, 0)}</span></p>
  <p>Al cierre de un mes tipo, el pool real de producción es ${b(m.productionFixedSteady)} y lo aplicado a la mezcla meta es ${b(m.appliedAtTarget)}. La variación es subaplicada por ${b(m.underapplied)}. El asiento de cierre aumenta el costo de ventas en esa cifra y cancela la diferencia entre lo aplicado y lo real. No se prorratea de vuelta a un inventario que no existe. El efecto es el mismo que ya tiene el estado de resultados del mes, donde se restan los fijos completos y no solo los aplicados: resultado operativo de ${b(cents(m.steady.revenue - m.steady.variable - m.steadyFixed))} sobre ventas de ${b(m.steady.revenue)}.</p>
  <p>Un lote de Nube se acumula con la misma lógica y menos ceremonia. Ocho ramos —un día bueno, un poco por encima del promedio de ${num(dayNube, 1)}— cargan materiales por ${b(cents(8 * nube.unit.materials))} y CIF por ${b(cents(8 * nube.cif))}. No se abre una orden con nombre de cliente salvo que el ramo deje de ser el estándar. El día que el cliente pide otra flor, ese ramo sale del lote y entra a una orden, aunque se siga llamando ramo. El sistema sigue al trabajo, no al apodo.</p>

  <h2 id="eq">Punto de equilibrio operativo</h2>
  <p>En el mes tipo las ventas de la mezcla son ${b(m.steady.revenue)}, el costo variable es ${b(m.steady.variable)} y la contribución es ${b(m.steady.contribution)}. La razón de contribución ponderada es ${pct(m.cmRatio)}. Los costos fijos son ${b(m.steadyFixed)}. El punto de equilibrio en ventas es ${b(m.steadyFixed)} ÷ ${pct(m.cmRatio)} = ${b(m.breakEvenSales)}. En escala de la mezcla, eso es el ${pct(m.breakEvenFactor)} del plan: hace falta un poco más de la mitad del mes soñado para no perder. El margen de seguridad, si el plan se cumple, es ${pct(m.marginOfSafety)}. La Figura 2 cruza ventas, costo total y costo fijo contra la escala de la mezcla. El equilibrio es el cruce de ventas y costo total.</p>
  <figure>
    ${beChart()}
    <figcaption>Figura 2. Punto de equilibrio de la mezcla en el mes tipo. La línea punteada es el costo fijo.</figcaption>
  </figure>
  <p>La lectura gerencial es concreta. Por debajo de ${b(m.breakEvenSales)} de venta al mes, con esta mezcla y estos fijos, el estudio pierde. Enero está presupuestado en ${b(m.monthRows[0].revenue)}, justo debajo de esa línea, y por eso el primer mes pierde ${b(Math.abs(m.monthRows[0].operating))} en operación. No es un accidente del modelo: abrir a media marcha, con el alquiler ya corriendo, tiene que verse así. Febrero, en cambio, queda muy por encima. Quien promedie enero y febrero para decir que “el negocio nace en equilibrio” está tapando la única información útil, que es cuáles semanas duelen.</p>
  <p>La sensibilidad del semestre completo usa los fijos ya presupuestados, incluidos los picos, y mueve solo la contribución. Al 80% de la contribución planeada el resultado operativo del semestre sería ${b(down20)}. Al 60% sería ${b(down40)}. El equilibrio del semestre, como fracción del plan, está en ${pct(semesterBe)}. Hace falta fallar bastante —no un sábado, sino una temporada— para que los seis meses cierren en rojo. Esa holgura no autoriza a bajar los precios “para probar”. Autoriza a abrir.</p>
  <p>El equilibrio administrativo, si se quisiera mirar solo la estructura sin el taller, no cambia la decisión, porque los socios no pueden pagar el alquiler y negarse a pagar a quien arma. El que se reporta es el operativo: todos los fijos, de producción, venta y administración. Es el que tiene que cubrirse para que el patrimonio no se consuma.</p>

  <h2 id="six">Presupuesto a seis meses</h2>
  <p>La Tabla 4 resume el semestre. Cada mes aplica su factor a la mezcla meta, su tasa patronal y, si los tiene, sus gastos de pico. El resultado neto ya descuenta el incremento de la provisión de impuesto sobre la renta. La caja parte de ${b(m.openingCash)} el 1 de enero y cierra junio en ${b(m.ending.cash)}.</p>
  ${table(
    "Tabla 4. Presupuesto operativo y de caja, enero a junio de 2027",
    ["Mes", "Escala", "Ventas", "Contribución", "Operativo", "Neto", "Caja inicial", "Caja final"],
    monthTable,
  )}
  <p>Enero es el mes de aprendizaje y el único con resultado operativo negativo, ${b(m.monthRows[0].operating)}. Aun así la caja sube, porque el inventario inicial se consume en parte y porque la depreciación, que pesa en el resultado, no se paga. Febrero es el examen: ventas de ${b(m.monthRows[1].revenue, 0)}, resultado operativo de ${b(m.monthRows[1].operating, 0)}, y una semana que no cabe en las ${num(PEAK_WEEK_HOURS, 0)} horas de los dos floristas. El refuerzo está dentro de ese resultado, no después. Marzo siente la Semana Santa y la nueva tasa de la CSS; sigue positivo, ${b(m.monthRows[2].operating, 0)}, lejos del festejo de febrero y también lejos de la pérdida de enero. Mayo es el segundo mes fuerte, por graduaciones, sin llegar al pico de San Valentín.</p>
  <p>El semestre suma ventas de ${b(m.totals.revenue)}, contribución de ${b(m.totals.contribution)}, resultado operativo de ${b(m.totals.operating)} y resultado neto de ${b(m.totals.net)} después de una provisión de impuesto de ${b(m.totals.tax)}. Sobre el aporte de ${b(CAPITAL, 0)}, el neto del semestre equivale a ${pct(m.totals.net / CAPITAL)}. Es una rentabilidad alta, y se dice con la condición que la hace posible: que la mezcla ocurra. La sensibilidad ya mostró que al 60% del plan el semestre operativo se acerca a cero o pasa a pérdida. La cifra de ${pct(m.totals.net / CAPITAL)} no es una promesa de colocación. Es el resultado del caso si los factores de temporada se cumplen.</p>
  <p>El estado de situación al 30 de junio, en la Tabla 5, cuadra activos con pasivo y patrimonio, salvo un redondeo de centésimos propio de construir cada línea al centavo. La caja es holgada. El inventario volvió a la política de ${b(POLICY_INVENTORY, 0)}. El depósito sigue. Los activos fijos están netos de seis meses de depreciación. Al pasivo entran los proveedores de fin de mes y la provisión de impuesto, que no se paga dentro del semestre. El patrimonio es el aporte más la utilidad retenida. No hay dividendos.</p>
  ${table(
    "Tabla 5. Estado de situación presupuestado al 30 de junio de 2027",
    ["Partida", "Monto"],
    [
      ["Efectivo", b(m.ending.cash)],
      ["Cuentas por cobrar", b(m.ending.ar)],
      ["Inventario de materiales", b(m.ending.inventory)],
      ["Depósito en garantía", b(m.ending.deposit)],
      ["Activos fijos netos", b(m.ending.netFixedAssets)],
      ["Total de activos", b(m.ending.assets)],
      ["Cuentas por pagar a proveedores", b(m.ending.ap)],
      ["Provisión de impuesto sobre la renta", b(m.ending.taxProvision)],
      ["Total de pasivos", b(m.ending.liabilities)],
      ["Capital social", b(CAPITAL)],
      ["Utilidades retenidas", b(cents(m.ending.retained - m.ending.taxProvision))],
      ["Total de patrimonio", b(m.ending.equity)],
    ],
  )}
  <p>La lectura de fondos cierra así. Hacían falta activos, depósito, inventario, permisos, campaña y una caja que no se asustara en enero. Eso es el aporte de ${b(CAPITAL, 0)}. La necesidad operativa recurrente, ${b(m.nof)}, es mucho menor que ese aporte, porque el ciclo es corto: la flor no se financia a sesenta días y el cliente tampoco. El exceso de caja de junio no se devuelve en julio. Se deja como reserva para armar, en el segundo semestre, el presupuesto del Día de la Madre, que va a pedir más flor en una sola semana que febrero.</p>

  <h3>Comentario de cada mes</h3>
  <p>Enero abre con la mitad de la mezcla. Las ventas de ${b(m.monthRows[0].revenue, 0)} no alcanzan el equilibrio de ${b(m.breakEvenSales, 0)}, y el resultado operativo es ${b(m.monthRows[0].operating)}. Los socios tienen que ver esa cifra antes de firmar el arrendamiento, no después. La caja, en cambio, no se destruye: termina el mes en ${b(m.monthRows[0].cash, 0)}, por encima de los ${b(m.openingCash, 0)} iniciales, porque parte del inventario de apertura se convierte en ramos y porque la depreciación no se gira. Perder en el estado y no perder en el banco es una distinción que el equipo tiene que saber decir en voz alta, para no asustarse de más ni confiarse de menos.</p>
  <p>Febrero es el mes que justifica haber dimensionado el taller. Con la escala de 130% las ventas llegan a ${b(m.monthRows[1].revenue, 0)} y el operativo a ${b(m.monthRows[1].operating, 0)}, ya descontados la pauta y el refuerzo. Las horas del mes, ${num(m.monthRows[1].hours, 0)}, todavía caben en las ${num(PRACTICAL_HOURS, 0)} prácticas. Las de la semana pico, ${num(m.monthRows[1].peakHours, 0)}, no caben en ${num(PEAK_WEEK_HOURS, 0)}. El refuerzo no es un lujo de la proyección: es la única forma de no prometer ramos que el taller no puede armar el día 13. La compra de flor de esa semana se paga antes de que entre toda la venta. La caja de enero tiene que estar entera para ese lunes.</p>
  <p>Marzo junta dos hechos que no se deben mezclar. Uno comercial: la Semana Santa corta la última semana y el factor baja a 68%, con ventas de ${b(m.monthRows[2].revenue, 0)} y operativo de ${b(m.monthRows[2].operating, 0)}. Otro laboral: desde el día 1 la CSS patronal es 14.25% en lugar de 13.25%. El fijo sube un poco aunque no se venda más. Si el equipo compara marzo contra febrero y atribuye toda la caída a “la Semana Santa”, se pierde el efecto de la planilla, que no se va en abril. Abril, con factor 84% y sin pico de gasto, deja ${b(m.monthRows[3].operating, 0)} de operativo. Es el mes más parecido al mes tipo, y por eso es el mejor para medir si la merma de la receta era real o era un supuesto optimista.</p>
  <p>Mayo sube a 110% por graduaciones y se permite una pauta de ${b(180, 0)}. El operativo llega a ${b(m.monthRows[4].operating, 0)}. No se contrata refuerzo: las horas del mes son ${num(m.monthRows[4].hours, 0)} y la semana pico, al 32% de esas horas, queda en ${num(m.monthRows[4].peakHours, 0)}, por debajo de las ${num(PEAK_WEEK_HOURS, 0)}. Junio, factor 96%, es un mes de bodas tempranas y cenas, con operativo de ${b(m.monthRows[5].operating, 0)} y la caja más alta del semestre, ${b(m.monthRows[5].cash, 0)}. Cerrar junio con esa caja y repartirla sería cobrar el aprendizaje antes de haber pasado el examen de diciembre. La política del caso es retener.</p>
  <p>Sumados, los seis meses venden ${b(m.totals.revenue)} y dejan ${b(m.totals.operating)} de operación. El impuesto provisionado, ${b(m.totals.tax)}, no sale del banco en este horizonte. Quien lea solo la caja va a creer que el negocio produjo ${b(m.ending.cash)} disponibles para el socio. No es así. De esa caja, una parte es el capital que todavía no se ha consumido, otra es la utilidad retenida, y otra está reservada mentalmente para el impuesto y para la flor de diciembre. El estado de situación de la Tabla 5 existe para impedir esa lectura fácil.</p>

  <h2 id="ind">Indicadores para leer el semestre</h2>
  <p>Los estados dicen mucho y se leen mal cuando se miran como una sola cifra de “ganancia”. El caso resume el semestre en seis indicadores. Ninguno reemplaza a los otros. Una rentabilidad alta con caja vacía no se puede operar; una caja llena con contribución negativa es el capital de los socios yéndose en alquiler. La Tabla 9 los junta para que la defensa del proyecto no dependa de la cifra más halagadora.</p>
  ${table(
    "Tabla 9. Indicadores del semestre y del mes tipo",
    ["Indicador", "Cifra"],
    [
      ["Razón de contribución, mes tipo", pct(m.cmRatio)],
      ["Ventas de equilibrio, mes tipo", b(m.breakEvenSales, 0)],
      ["Margen de seguridad, mes tipo", pct(m.marginOfSafety)],
      ["Resultado operativo del semestre", b(m.totals.operating, 0)],
      ["Resultado neto del semestre", b(m.totals.net, 0)],
      ["Neto sobre el aporte de los socios", pct(m.totals.net / CAPITAL)],
      ["Caja al 30 de junio", b(m.ending.cash, 0)],
      ["Necesidad operativa de fondos, mes tipo", b(m.nof, 0)],
    ],
  )}
  <p>La razón de contribución de ${pct(m.cmRatio)} es propia de un oficio que transforma y no de una reventa de margen flaco. También es frágil: vive de que la merma se quede en la receta y de que la entrega no se dispare. Si la merma de la Nube pasa de ${pct(nube.waste, 0)} a 25% y no se corrige el precio, la contribución de la pieza que más rota baja y el equilibrio del mes sube. El indicador no se celebra; se vigila. El margen de seguridad de ${pct(m.marginOfSafety)} dice que el mes tipo aguanta una caída seria. Enero, presupuestado a propósito por debajo del equilibrio, enseña que el margen de seguridad del plan no protege al mes de apertura. Son dos lecturas y las dos son verdad.</p>
  <p>La rentabilidad de ${pct(m.totals.net / CAPITAL)} en seis meses no se anualiza en este documento a propósito. Multiplicarla por dos daría una cifra de folleto. El segundo semestre trae el 8 de diciembre, que puede mejorar el año, y también trae la misma estructura fija durante los meses flojos de lluvia y de vacaciones escolares. Anualizar el primer semestre sería usar la mejor ventana de aprendizaje como si fuera el año completo. El indicador se deja en seis meses y se acompaña de la condición ya dicha: ocurre si los factores de temporada se cumplen.</p>
  <p>La caja de ${b(m.ending.cash, 0)} frente a unos fijos mensuales de alrededor de ${b(m.steadyFixed, 0)} parece una liquidez de varios meses. Es cierta y está inflada por una decisión: no repartir. El día que se reparta, la liquidez baja y el indicador hay que volver a calcularlo, no citarlo de memoria. La necesidad operativa de fondos, ${b(m.nof, 0)}, es el dinero que el ciclo atrapa aunque la caja se vea holgada. Si el mayorista pasa de 30% a contado, esa necesidad crece en el 30% de la compra del mes y la holgura se usa de verdad. El indicador de NOF es el que dice cuánto de la caja no está de adorno.</p>
  <p>Un último indicador no cabe en la tabla porque no es un cociente: la holgura de horas. La mezcla meta usa ${num(m.targetHours, 0)} de ${num(PRACTICAL_HOURS, 0)} horas. Esa holgura es la que permite aceptar una mesa extra en un mes normal sin llamar refuerzo. En la semana del 14 de febrero la holgura desaparece y el indicador relevante pasa a ser el de la semana, no el del mes. Gerencia que mire solo el promedio mensual va a prometer de más justo el día en que el cliente menos perdona un ramo tarde. Los indicadores de este apartado se leen con el calendario al lado, o se leen mal.</p>

  <h2 id="ger">Informe de gerencia</h2>
  <p>A los socios: el estudio se puede abrir con ${b(CAPITAL, 0)} si se aceptan tres cosas. Enero pierde. Febrero solo se aguanta con refuerzo y con flor comprada a tiempo. Y la utilidad del semestre no se reparte. El control de costos, en este negocio, es lo que vuelve creíble ese crecimiento. Sin la ficha de la Nube, el precio del sábado se inventa. Sin la tasa por hora, la mesa íntima se descuenta hasta volverse un favor. Sin el presupuesto de caja, el mayorista cobra el lunes de la semana del 14 y el banco del estudio no estaba avisado.</p>
  <p>El mismo control es lo que conecta el resultado con el bienestar que el encargo pide nombrar. En lo económico, los dos socios saben qué parte de su dinero es patrimonio, qué parte es sueldo y qué parte sería utilidad. En lo social, la planilla está cargada con décimo y con CSS, y el refuerzo de febrero se paga como servicio, no como hora regalada. En lo ambiental, la merma está en la receta —se ve, se puede bajar, no se niega— y la espuma floral no entra al costo porque no entra al taller. Un informe que prometa impacto y no pueda señalar la línea donde ese impacto cuesta, no es un informe: es un cierre de presentación.</p>
  <p>La decisión que este informe recomienda firmar es abrir en enero, con la lista de precios de la Tabla 3, con la orden de trabajo obligatoria para toda mesa y todo ramo fuera de receta, y con una reunión de costos el primer lunes de cada mes: merma real contra merma de receta, horas reales contra horas de la tasa, y caja contra la Tabla 4. Si en marzo la merma de la Nube pasa de 16% de forma sostenida, se revisa proveedor o se revisa precio. No se espera a junio para sorprenderse.</p>
  <p>Conviene dejar escrito, para quien lea el trabajo sin abrir la revista, qué no está decidiendo este informe. No está decidiendo el nombre de un mayorista, ni el canon de un centro comercial, ni el sueldo final de una persona ya entrevistada. Está decidiendo la estructura: qué es variable, qué es fijo, qué hora se cobra, qué mes se acepta perder y qué caja no se reparte. Esas decisiones sobreviven a un cambio de proveedor. Un precio suelto, sin la ficha, no sobrevive ni a la primera factura de rosas.</p>
  <p>Tampoco está de más repetir el límite ético del número. Se puede mejorar el resultado de febrero comprando flor más barata y de peor aguante, o pidiéndole al asistente que se quede sin registrarlo como refuerzo. Las dos cosas bajan el costo visible y suben un costo que el estado no nombra: ramos que mueren en casa del cliente, y horas que alguien regaló. El informe no recomienda ese ahorro. Recomienda la lista, la orden, el lunes de costos y la caja quieta hasta que diciembre tenga su propio presupuesto. Si el equipo académico es de más de una persona, cada integrante agrega su conclusión con su nombre; la de este escrito es una, porque una es la firma que lo presenta.</p>
</section>

<section class="chapter" id="conc">
  <h1>Conclusiones</h1>
  <p>Se concluye, con la firma de quien presenta el trabajo, que Aesthetic Cute es un proyecto abrible: la mezcla meta deja una razón de contribución de ${pct(m.cmRatio)}, el equilibrio del mes tipo está en ${b(m.breakEvenSales)} y el semestre presupuestado cierra con utilidad operativa de ${b(m.totals.operating)} y caja de ${b(m.ending.cash)}, siempre que la temporada se comporte como los factores usados y que enero se acepte como mes de pérdida.</p>
  <p class="sign">${esc(felipe.name)}<br/>Estudiante responsable del escrito</p>
  <p class="note">Conclusión pendiente de cada integrante adicional del equipo, con su nombre y apellido. El encargo pide tantas conclusiones como integrantes.</p>

  <h2 id="rec">Recomendaciones</h2>
  <ol>
    <li>No repartir utilidad en el primer semestre. La caja de junio es la materia prima de diciembre.</li>
    <li>Armar, en julio, el presupuesto de agosto a diciembre con el Día de la Madre como semana crítica, no como un factor más del mes.</li>
    <li>Confirmar con la Caja de Seguro Social la tarifa de riesgo profesional del aviso de operación. El modelo usa ${pct(RISK_RATE, 2)} por ser la mínima. Si la actividad se clasifica más alto, el fijo sube y el equilibrio también.</li>
    <li>Cotizar por escrito la rosa, el lisianthus y el flete antes de imprimir la lista. Los precios de este caso son supuestos de plaza.</li>
    <li>Obligar la orden de trabajo en cualquier pieza que se salga de la receta, aunque el cliente la pida “parecida a la Nube”.</li>
    <li>Medir la merma real cada semana. Si supera la de la receta durante cuatro semanas, se cambia de proveedor o se ajusta el precio. No se absorbe en silencio.</li>
    <li>Revisar en marzo de 2027 la planilla con la CSS patronal de 14.25%, y volver a revisarla cuando el calendario de la Ley 462 marque el siguiente aumento.</li>
    <li>No abrir un segundo taller en el horizonte de tres años. Si el crecimiento llega, que sea un punto de entrega alimentado por Bella Vista.</li>
  </ol>

  <h2 id="refs">Referencias</h2>
  <p class="ref">Blocher, E. J., Stout, D. E., Juras, P. E. y Cokins, G. (2019). <em>Cost management: A strategic emphasis</em> (8.ª ed.). McGraw-Hill Education.</p>
  <p class="ref">Drury, C. (2018). <em>Management and cost accounting</em> (10.ª ed.). Cengage Learning.</p>
  <p class="ref">García Colín, J. (2008). <em>Contabilidad de costos</em> (3.ª ed.). McGraw-Hill Interamericana.</p>
  <p class="ref">Garrison, R. H., Noreen, E. W. y Brewer, P. C. (2006). <em>Contabilidad administrativa</em> (11.ª ed.). McGraw-Hill.</p>
  <p class="ref">Hansen, D. R. y Mowen, M. M. (2007). <em>Administración de costos: Contabilidad y control</em> (5.ª ed.). Cengage Learning.</p>
  <p class="ref">Horngren, C. T., Datar, S. M. y Rajan, M. V. (2012). <em>Contabilidad de costos: Un enfoque gerencial</em> (14.ª ed.). Pearson Educación.</p>
  <p class="ref">Ley 462 de 2025. Reforma de la Ley Orgánica de la Caja de Seguro Social. (Calendario de la cuota patronal utilizado en el presupuesto: 13.25% hasta el 28 de febrero de 2027 y 14.25% desde el 1 de marzo de 2027.)</p>
  <p class="ref">Polimeni, R. S., Fabozzi, F. J., Adelberg, A. H. y Kole, M. A. (1994). <em>Contabilidad de costos</em> (3.ª ed.). McGraw-Hill.</p>
  <p class="ref">Ramírez Padilla, D. N. (2008). <em>Contabilidad administrativa</em> (8.ª ed.). McGraw-Hill Interamericana.</p>
  <p class="ref">República de Panamá. Código de Trabajo. Disposiciones sobre el décimo tercer mes. (La provisión mensual del caso es un doceavo del salario.)</p>
  <p class="ref">Ley 13 de 1987. Seguro educativo. (Cuota patronal utilizada: ${pct(SE_RATE, 2)} del salario ordinario.)</p>

  <h2 id="anx">Anexos</h2>
  <h3>Anexo A. Supuestos numerados del caso</h3>
  <ol>
    <li>La empresa es ficticia. Los costos pretenden ser de plaza en la Ciudad de Panamá hacia la apertura de enero de 2027, y deben cotejarse con cotizaciones antes de usarse como plan de inversión real.</li>
    <li>Moneda: balboa, a la par del dólar. No hay tipo de cambio que administrar.</li>
    <li>Dos socios. ${esc(felipe.name)} aporta ${b(felipe.contribution, 0)}. ${esc(camila.name)} aporta ${b(camila.contribution, 0)} y es un personaje del caso, no una autora del escrito.</li>
    <li>Local de 48 m² en Calle Uruguay, Bella Vista, alquiler ${b(1650, 0)} al mes, depósito de dos meses. El 70% del alquiler es taller y el 30% es sala y gestión.</li>
    <li>Jornada práctica: 22 días × 6.5 horas × 2 personas = ${num(PRACTICAL_HOURS, 0)} horas. Semana pico: ${num(PEAK_WEEK_HOURS, 0)} horas.</li>
    <li>Sueldos mensuales: diseñador ${b(1200, 0)}, asistente ${b(780, 0)}, coordinación comercial ${b(560, 0)}.</li>
    <li>Décimo tercer mes: un doceavo, provisionado cada mes. CSS patronal sobre el décimo: ${pct(DECIMO_CSS, 2)}.</li>
    <li>CSS patronal sobre el salario ordinario: 13.25% en enero y febrero de 2027; 14.25% de marzo a junio. Seguro educativo patronal: ${pct(SE_RATE, 2)}. Riesgo profesional supuesto: ${pct(RISK_RATE, 2)}.</li>
    <li>No se provisiona prima de antigüedad en el primer semestre: la planilla es nueva.</li>
    <li>Mermas de receta: Nube 16%, Editorial 15%, suscripción 14%, mesa 12%, caja preservada 4%.</li>
    <li>Energía mixta: ${b(150, 0)} fijos más un cargo por pieza según la ficha.</li>
    <li>Depreciación en línea recta, sin valor residual, vidas de 60, 48, 36, 36 y 24 meses según el activo del Anexo B.</li>
    <li>Cobro: 92% en el mes, 8% al mes siguiente. La suscripción entra en ese 92% porque se cobra al inicio.</li>
    <li>Pago a proveedores de materiales: 70% en el mes, 30% al mes siguiente. Entregas, nómina y gastos se pagan en el mes.</li>
    <li>Inventario inicial ${b(OPENING_INVENTORY, 0)}. Política a partir de enero: ${b(POLICY_INVENTORY, 0)}. No hay inventario de producto terminado.</li>
    <li>Tasa de CIF sobre horas prácticas del pool de producción de marzo, ${b(m.cifRate)} por hora. La variación subaplicada del mes tipo es ${b(m.underapplied)} y se lleva a costo de ventas.</li>
    <li>Impuesto sobre la renta: provisión del ${pct(TAX_RATE, 0)} sobre la utilidad contable acumulada cuando es positiva. No es conciliación fiscal ni desembolso dentro del semestre.</li>
    <li>Febrero concentra el 45% de sus horas de diseño en una semana. De ahí el refuerzo de ${b(320, 0)} y la pauta de ${b(480, 0)}.</li>
    <li>Mayo lleva una pauta de graduaciones de ${b(180, 0)}. Los demás meses no tienen gasto de pico.</li>
    <li>No se distribuyen dividendos entre enero y junio.</li>
  </ol>

  <h3>Anexo B. Activos y depreciación mensual</h3>
  ${table(
    "Tabla 6. Depreciación en línea recta",
    ["Activo", "Costo", "Vida (meses)", "Cargo mensual"],
    m.dep.map((row) => [esc(row.name), b(row.cost, 0), String(row.months), b(row.monthly)]),
  )}

  <h3>Anexo C. Receta de costo variable por pieza</h3>
  ${table(
    "Tabla 7. Componentes del costo variable unitario",
    ["Pieza", "Flor con merma", "Insumos", "Empaque", "Entrega", "Eventual", "Energía", "Total"],
    m.catalog.map((p) => [
      esc(p.name),
      b(p.unit.flower),
      b(p.unit.consumables),
      b(p.unit.packaging),
      b(p.unit.delivery),
      b(p.unit.extraLabor),
      b(p.unit.energy),
      b(p.unit.total),
    ]),
  )}
  <p>La flor con merma ya incluye el desperdicio de la receta. Por eso no se suma otra vez un porcentaje al final del estado de resultados. La columna “eventual” solo tiene valor en la mesa íntima; en el resto es cero y se deja visible para que no parezca un olvido.</p>

  <h3>Anexo D. Horas de la mezcla meta</h3>
  ${table(
    "Tabla 8. Horas de diseño en el mes factor 1.00",
    ["Pieza", "Horas por unidad", "Unidades", "Horas del mes"],
    m.catalog.map((p) => [esc(p.name), num(p.hours, 2), String(p.target), num(p.hours * p.target, 1)]),
  )}
  <p>Total de horas de la mezcla meta: ${num(m.targetHours, 1)}. Capacidad práctica: ${num(PRACTICAL_HOURS, 0)}. Holgura mensual: ${num(PRACTICAL_HOURS - m.targetHours, 1)} horas. Esa holgura mensual no alcanza para la semana del 14 de febrero, como se calculó en el cuerpo del trabajo, porque el pico no se reparte.</p>

  <h3>Anexo E. Nota sobre el uso de este documento</h3>
  <p class="noindent">Las cifras forman un modelo cerrado: la revista digital del proyecto y este escrito salen de las mismas cuentas. Si se cambia un sueldo, una merma o el alquiler, hay que regenerar las tablas, no corregir una a mano y dejar las otras. El modelo no sustituye el criterio del profesor ni una cotización. Sustituye la costumbre de inventar un precio sin mostrar el tallo, la hora y la caja.</p>
</body>
</html>`;

const outHtml = "/workspace/print/escrito.html";
const outPdf = "/workspace/public/proyecto-aesthetic-cute.pdf";
writeFileSync(outHtml, html);

const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const page = await browser.newPage();
await page.goto("file://" + outHtml, { waitUntil: "networkidle" });
await page.pdf({
  path: outPdf,
  format: "Letter",
  printBackground: true,
  displayHeaderFooter: true,
  headerTemplate:
    '<div style="width:100%; font-size:10px; font-family: Arial, sans-serif; text-align:right; padding-right:18mm; color:#1c1914;"><span class="pageNumber"></span></div>',
  footerTemplate: "<div></div>",
  margin: { top: "16mm", right: "20mm", bottom: "16mm", left: "20mm" },
});
await browser.close();
console.log("pdf written", outPdf);
