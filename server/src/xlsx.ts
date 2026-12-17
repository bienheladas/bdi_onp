// Generación EN VIVO de los artefactos ADI en Excel (sin archivos estáticos).
// Replica el diseño oficial LCP: banda (3 filas) + metadatos + glosa de metodología
// + bloque de trazabilidad de campos + datos. ADI-08 va como ficha vertical.
import ExcelJS from "exceljs";

const NAVY = "FF1F3864", BLUE = "FF2F5496", GRAY = "FFF2F2F2",
  STEEL = "FFD6E0F0", ZEBRA = "FFEAF1FB", WHITE = "FFFFFFFF", LINKC = "FF0563C1";
const SEV: Record<string, string> = {
  "Crítica": "FF7F0000", "Critica": "FF7F0000", "Alta": "FFC00000",
  "Media": "FFBF8F00", "Medio": "FFBF8F00", "Baja": "FF548235",
};
const A1 = "Consorcio LCP — Líderes en Competencia Personal EIRL & Ascendant Group SAC";
const VERSION_VAL = "v2.1  ·  2026-12-13  ·  Consolidado AS-IS subsanado (absolución de observaciones E2, 2.º levantamiento) — validado por LCP, pendiente de conformidad ONP";
const EST_TAG: Record<string, string> = {
  derivado: "   ·   (derivado por cálculo)", manual: "   ·   (análisis experto LCP)",
};

const GLOSA_P1 =
  "El contenido de este artefacto se construyó sobre un modelo de datos único en el que LCP integró dos tipos de " +
  "insumos. Por un lado, las fuentes institucionales entregadas por la ONP —inventarios de aplicaciones, bases de " +
  "datos y servidores, documentos de arquitectura y de procesos, políticas y el modelo conceptual del SIIP—, que se " +
  "normalizaron y depuraron para eliminar duplicidades y homologar nomenclaturas. Por otro lado, información relevada " +
  "directamente por LCP, que generó nuevas fuentes de evidencia: la extracción de volumetría, estructura física y " +
  "metadata de las bases de datos mediante cuentas de solo lectura, el análisis de las integraciones (DataStage y " +
  "enlaces de base de datos) y las actas de las entrevistas con gestores y áreas usuarias. Cada fuente quedó " +
  "registrada y codificada (F-01 … F-34) en el artefacto ADI-01.";
const GLOSA_P2 =
  "Una vez integrada esa información, cada columna de este artefacto tiene un origen conocido y declarado. Algunas " +
  "columnas se toman directamente de una o varias fuentes; otras se obtienen mediante un cálculo o una derivación a " +
  "partir de los datos ya integrados, en cuyo caso se explica la regla, fórmula o criterio que sustenta el valor. Para " +
  "facilitar la revisión, el «Diccionario de campos» que aparece a continuación consolida, columna por columna, su " +
  "descripción, la fuente o fuentes de la que proviene y la regla de cálculo con que se obtuvo, de manera que cualquier " +
  "dato pueda verificarse desde este artefacto hasta su origen.";

type Meta = { a2: string; a3: string; meta: Record<string, string> };
const METALABELS = ["Tipo de artefacto", "Marco de referencia", "Responsable(s)",
  "Insumo requerido", "Stakeholder del insumo", "Versión / Fecha / Estado"];
const M: Record<string, Meta> = {
  "ADI-01": { a2: "ADI-01 · Fuentes de Información y Evidencias Técnicas", a3: "Entregable 2 · Diagnostico del ecosistema de datos (AS-IS)   |   Actividad 1 · Revisión y análisis de fuentes de información institucionales", meta: { "Tipo de artefacto": "Catálogo / Matriz (tabla rellenable)", "Marco de referencia": "TOGAF Fase C (Data Architecture) · DAMA-DMBOK: Metadata / Data Quality — inventario documental", "Responsable(s)": "Arquitecto de Datos, Especialista BD Senior", "Insumo requerido": "Documentos normativos, de arquitectura, diagramas, manuales, inventarios y reportes previos.", "Stakeholder del insumo": "UE003 / OTI / Áreas Usuarias" } },
  "ADI-02": { a2: "ADI-02 · Registro de Levantamiento y Validación Técnica-Funcional", a3: "Entregable 2 · Diagnostico del ecosistema de datos (AS-IS)   |   Actividad 2 · Levantamiento y validación técnica-funcional de información", meta: { "Tipo de artefacto": "Catálogo / Matriz (tabla rellenable)", "Marco de referencia": "TOGAF: Stakeholder Management / requirements gathering · DAMA: Data Governance (engagement)", "Responsable(s)": "JP, Arq. Datos, Esp. BD Senior, Esp. Doc. Equivalente, Analistas", "Insumo requerido": "Actas, listas de asistencia y memorandos de entrevistas realizadas.", "Stakeholder del insumo": "Interlocutores ONP" } },
  "ADI-03": { a2: "ADI-03 · Catálogo AS-IS de Fuentes de Datos Institucionales", a3: "Entregable 2 · Diagnostico del ecosistema de datos (AS-IS)   |   Actividad 3 · Identificación y caracterización de fuentes de datos", meta: { "Tipo de artefacto": "Catálogo / Matriz (tabla rellenable)", "Marco de referencia": "TOGAF: Data Component catalog · DAMA: Data Architecture / Metadata — catálogo de fuentes", "Responsable(s)": "Arquitecto de Datos, Especialista BD Senior, Analistas", "Insumo requerido": "Especificaciones de BD transaccionales, analíticas e históricas.", "Stakeholder del insumo": "OTI" } },
  "ADI-04": { a2: "ADI-04 · Matriz de Fuentes de Datos por Dominio Funcional", a3: "Entregable 2 · Diagnostico del ecosistema de datos (AS-IS)   |   Actividad 4 · Clasificación de fuentes de datos por dominio funcional", meta: { "Tipo de artefacto": "Catálogo / Matriz (tabla rellenable)", "Marco de referencia": "TOGAF: Data Entity/Business Function matrix · DAMA: Data Architecture", "Responsable(s)": "Arquitecto de Datos, Especialista BD Senior, Analistas", "Insumo requerido": "Clasificación institucional de datos por procesos misionales.", "Stakeholder del insumo": "Áreas Usuarias / Arq. Datos" } },
  "ADI-05": { a2: "ADI-05 · Mapa de Relaciones e Integraciones entre Fuentes de Datos", a3: "Entregable 2 · Diagnostico del ecosistema de datos (AS-IS)   |   Actividad 5 · Identificación de relaciones e integraciones entre fuentes", meta: { "Tipo de artefacto": "Catálogo / Matriz (tabla rellenable)", "Marco de referencia": "TOGAF: Data Dissemination diagram / Application-Data matrix", "Responsable(s)": "Arquitecto de Datos, Especialista BD Senior, Analistas", "Insumo requerido": "Documentación de interfaces, APIs y servicios de interoperabilidad.", "Stakeholder del insumo": "OTI" } },
  "ADI-07": { a2: "ADI-07 · Matriz de Volumetría y Criticidad de Fuentes de Datos", a3: "Entregable 2 · Diagnostico del ecosistema de datos (AS-IS)   |   Actividad 7 · Análisis de volumetría y criticidad de fuentes de datos", meta: { "Tipo de artefacto": "Catálogo / Matriz (tabla rellenable)", "Marco de referencia": "DAMA: Data Storage & Operations — volumetría · TOGAF: análisis de criticidad de datos", "Responsable(s)": "Especialista BD Senior, Especialista Funcional, Analistas", "Insumo requerido": "Reportes de almacenamiento, crecimiento (8 GB/mes) y criticidad.", "Stakeholder del insumo": "OTI (DBAs internos)" } },
  "ADI-08": { a2: "ADI-08 · Matriz de Brechas, Riesgos y Restricciones del Ecosistema de Datos", a3: "Entregable 2 · Diagnostico del ecosistema de datos (AS-IS)   |   Actividad 8 · Identificación de brechas, riesgos y restricciones", meta: { "Tipo de artefacto": "Catálogo / Matriz (tabla rellenable)", "Marco de referencia": "TOGAF: Gap Analysis (matriz de brechas) · gestión de riesgos de arquitectura", "Responsable(s)": "Arquitecto de Datos, Especialista BD Senior, Analistas", "Insumo requerido": "Reportes de incidentes, obsolescencia tecnológica y fallas de BD.", "Stakeholder del insumo": "OTI / Riesgos" } },
  "ADI-09": { a2: "ADI-09 · Modelo de Correspondencia Procesos, Dominios y Fuentes de Datos", a3: "Entregable 2 · Diagnostico del ecosistema de datos (AS-IS)   |   Actividad 9 · Correspondencia entre procesos, dominios y fuentes de datos", meta: { "Tipo de artefacto": "Catálogo / Matriz (tabla rellenable)", "Marco de referencia": "TOGAF: Data Entity/Business Function matrix — insumo del modelo conceptual", "Responsable(s)": "Arquitecto de Datos, Especialista BD Senior, Esp. Funcional, Analistas", "Insumo requerido": "Mapeo de actividades de negocio vs. repositorios (Anexo 01).", "Stakeholder del insumo": "Áreas Usuarias" } },
};

export type Traza = { columna_art: string; fuente_id: string | null; origen_pg: string; estado: string; nota: string | null };

const solid = (argb: string) => ({ type: "pattern" as const, pattern: "solid" as const, fgColor: { argb } });
const thin = { style: "thin" as const, color: { argb: "FFD9D9D9" } };
const BORDER = { bottom: thin, right: thin };

function txtH(text: string, totw: number, base = 14, pad = 4) {
  const cpl = Math.max(totw * 0.78, 50);
  let lines = 0;
  for (const p of String(text).split("\n")) lines += Math.max(1, Math.ceil(p.length / cpl));
  return Math.max(16, lines * base + pad);
}

function isUrl(s: string) { return /^(https?:\/\/|www\.)/.test(s); }

export function newWorkbook() {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Consorcio LCP"; wb.created = new Date();
  return wb;
}

// banda + metadatos + metodología + trazabilidad. Devuelve la fila de inicio del contenido.
function topSection(ws: ExcelJS.Worksheet, lastC: number, id: string, traza: Traza[], totw: number, withTraza = true, columns: string[] = [], desc: Record<string, string> = {}): number {
  const md = M[id];
  const two = lastC === 2;
  const full = (r: number, text: string, font: any, fillArgb: string | null, h: number | null, va = "middle") => {
    ws.mergeCells(r, 1, r, lastC);
    const c = ws.getCell(r, 1);
    c.value = text; c.font = font;
    if (fillArgb) c.fill = solid(fillArgb);
    c.alignment = { horizontal: "left", vertical: va as any, wrapText: true };
    if (h) ws.getRow(r).height = h;
    return c;
  };
  const labF = { name: "Calibri", size: 10, bold: true, color: { argb: NAVY } };
  const valF = { name: "Calibri", size: 10 };
  let r = 1;
  full(r++, A1, { name: "Calibri", size: 11, bold: true, color: { argb: WHITE } }, NAVY, 20);
  full(r++, md.a2, { name: "Calibri", size: 13, bold: true, color: { argb: WHITE } }, BLUE, 24);
  full(r++, md.a3, { name: "Calibri", size: 9, bold: true, color: { argb: NAVY } }, GRAY, 26);
  const metaAll: Record<string, string> = { ...md.meta, "Versión / Fecha / Estado": VERSION_VAL };
  for (const lab of METALABELS) {
    if (!(lab in metaAll)) continue;
    const val = metaAll[lab];
    if (two) {
      const k = ws.getCell(r, 1); k.value = lab; k.font = labF; k.fill = solid(GRAY);
      k.alignment = { horizontal: "left", vertical: "middle", wrapText: true };
      const v = ws.getCell(r, 2); v.value = val; v.font = valF;
      v.alignment = { horizontal: "left", vertical: "middle", wrapText: true };
    } else {
      ws.mergeCells(r, 1, r, 2);
      const k = ws.getCell(r, 1); k.value = lab; k.font = labF; k.fill = solid(GRAY);
      k.alignment = { horizontal: "left", vertical: "middle", wrapText: true };
      ws.mergeCells(r, 3, r, lastC);
      const v = ws.getCell(r, 3); v.value = val; v.font = valF;
      v.alignment = { horizontal: "left", vertical: "middle", wrapText: true };
    }
    ws.getRow(r).height = txtH(val, two ? totw : totw * 0.9);
    r++;
  }
  if (id === "ADI-01") {
    const intro = "Qué es este inventario: registra las fuentes de información —documentos, inventarios, scripts, " +
      "transcripciones de entrevistas y demás insumos— que LCP recopiló de la ONP o generó durante el servicio. A " +
      "partir de ellas se construyó el repositorio del Documento Equivalente (modelo PostgreSQL de LCP), donde la " +
      "información fue consolidada, actualizada y validada. Ese repositorio está a su vez registrado como fuente de " +
      "información (F-29) —por constituir la síntesis AS-IS consolidada por LCP— y es la fuente única de la que se " +
      "derivan todos los artefactos (ADI-*). La fuente F-29 incluye además las instrucciones, el respaldo (backup/dump) " +
      "y los binarios para su instalación, validación y actualización por parte de la ONP.";
    full(r++, intro, { name: "Calibri", size: 9, italic: true, color: { argb: NAVY } }, null, txtH(intro, totw), "top");
  }
  if (["ADI-03", "ADI-04", "ADI-07"].includes(id)) {
    // OTI.UIT 2.6.7/2.10.1: las BD 'De baja' no forman parte del inventario ni de ningún artefacto (base_de_datos.en_inventario)
    const excl = "Exclusión: las 24 bases de datos con estado «De baja» (18 DB2 de la plataforma IBM BPM, HangFireJobs y " +
      "5 bases SharePoint de la comunidad «Muestra de Firmas») no forman parte del inventario ni de los demás artefactos, " +
      "al no aportar al análisis de la BDI; su registro lo conserva la OTI (Unidad de Infraestructura y Soporte " +
      "Tecnológico). Inventario vigente: 148 de las 172 BD de producción. Las candidatas a dar de baja sí se incluyen.";
    full(r++, excl, { name: "Calibri", size: 9, italic: true, color: { argb: NAVY } }, null, txtH(excl, totw), "top");
  }
  if (id === "ADI-07") {
    // Revisión 2026-11-29 (O-18): justifica la ausencia de las fuentes EXT y FNE del ADI-03
    const noinc = "Fuentes no incluidas: " +
      "esta matriz caracteriza la volumetría y la criticidad de las 148 bases de datos del inventario vigente (filas FTE del ADI-03). No incluye las 32 fuentes adicionales del catálogo ADI-03: las 3 fuentes externas (EXT: SUNAT NETI/Novedades por transferencia, y EsSalud consultada vía DB Link), porque no son bases de datos de la ONP —su volumetría interna no es medible en la plataforma de la ONP y su criticidad no se deriva de aplicaciones propias—; y las 29 fuentes de información no estructurada (FNE: servidores de archivos, servidor de digitalización, IBM FileNet y MinIO), porque no son bases de datos ni forman parte de la BDI —su capacidad de disco, según F-34, se consigna en la columna «Tamaño (GB)» del ADI-03—.";
    full(r++, noinc, { name: "Calibri", size: 9, italic: true, color: { argb: NAVY } }, null, txtH(noinc, totw), "top");
  }
  if (id === "ADI-04") {
    // Brecha de cobertura: hay dominios del Mapa de Procesos sin fuente de datos catalogada (no generan fila en esta matriz)
    const cob = "Cobertura de dominios: esta matriz Fuente × Dominio solo incluye los dominios con al menos una fuente de datos " +
      "catalogada. El dominio «Atención y Relacionamiento» (proceso de soporte S6 «Gestión del relacionamiento») figura en el " +
      "Mapa de Procesos ONP 2026 pero ninguna aplicación del relevamiento (F-22) lo soporta; por ello no genera fila aquí y se " +
      "reporta como brecha de cobertura del AS-IS en el ADI-09 (columna Aplicaciones = «Sin aplicación catalogada»).";
    full(r++, cob, { name: "Calibri", size: 9, italic: true, color: { argb: NAVY } }, null, txtH(cob, totw), "top");
  }
  if (id === "ADI-05") {
    // OBS-15 / Humberto 25-nov: en artefactos solo integraciones de PRODUCCIÓN (mallas del Excel), sin autoflujos
    const cnt = "Conteo de integraciones: este mapa presenta las 416 integraciones de producción entre fuentes del AS-IS " +
      "(235 ETL DataStage de mallas declaradas en el Excel de producción de la ONP + 157 DB Link + 6 Servicio web PIDE + 3 Replicación " +
      "+ 15 integraciones por package PL/SQL: 2 cargas vía DB Link Informix [NETI], 12 cargas de archivos SUNAT Novedades —una por archivo: 2 diarios, 8 semanales y 2 mensuales, según F-31— y 1 generación de archivo plano). " +
      "Se representan únicamente las integraciones indicadas como producción; se excluyen los autoflujos " +
      "intra-BD (origen = destino en la misma base) y las ETL cuya malla no fue declarada de producción (quedan relevadas en el modelo, " +
      "fuera del artefacto)." +
      "\na) Hallazgo: en el ambiente de calidad hay jobs y proyectos DataStage adicionales que no figuran en el inventario de mallas de producción. No se incluyen en el ADI-05 porque no están declarados como producción, pero quedan relevados en el repositorio F-29 (tabla integraciones del modelo: 126 ETL no declaradas como producción). Con la información disponible se consideran candidatos a no ser incluidos. Se recomienda que la OTI sincere la homologación QA–PROD y que una evaluación posterior, con acceso al ambiente productivo, confirme su exclusión." +
      "\nb) Autoflujos: 189 flujos ETL tienen origen y destino en la misma base de datos (procesos internos, p. ej. los del maestro en BDPRDBDI). Se excluyen del ADI-05 porque una relación entre fuentes requiere dos bases de datos distintas (definición de fuente del ADI-03). Quedan relevados en F-29 y se detallan, con su esquema de origen y destino, en el anexo Adicional 2 «Autoflujos DataStage con esquema origen/destino»." +
      "\nc) Punto de mejora: en BDPRDBDI hay esquemas intermedios (p. ej. EQVSYS) que reciben datos de otras fuentes (NETI/SUNAT, NSP, SISREC) y los vuelcan al esquema principal de la BDI (BDISYS). La exportación DataStage disponible no registra de forma completa el esquema de cada tabla, por lo que se recomienda mapear las ETL a nivel de esquema en la siguiente etapa o servicio." +
      "\nd) Anexo: en la carpeta Adicional, «Aplicaciones y esquemas de base de datos», que muestra la relación indirecta entre fuentes a través de las aplicaciones. Incluye solo aplicaciones de alta, con las columnas aplicación, servidor, instancia, base de datos (descripción), motor y esquemas. Se genera desde el repositorio F-29.";
    full(r++, cnt, { name: "Calibri", size: 9, italic: true, color: { argb: NAVY } }, null, txtH(cnt, totw), "top");
  }
  if (id === "ADI-08") {
    // OBS-07 / O-09: constancia formal de las dimensiones del TDR VI.1 act.8 sin evidencia relevada
    const dims = "Cobertura de dimensiones (TDR VI.1, act. 8): el ADI-08 registra fichas de Documentación (BR-01), " +
      "Obsolescencia de motores (BR-02), Licenciamiento —Restricción— (BR-03), Seguridad de integraciones / DB Links " +
      "(BR-04), Fragmentación (BR-05), Dispersión (BR-06) y Protección de datos personales / cifrado en reposo (BR-07). Sobre el " +
      "relevamiento del AS-IS no se halló evidencia que sustente brechas, riesgos o restricciones específicas de " +
      "interoperabilidad, trazabilidad ni procesos manuales, por lo que no se registran como fichas; su ausencia se " +
      "declara formalmente como parte del alcance de este diagnóstico. La calidad de datos se aborda en el 4.º " +
      "entregable (Documento Equivalente), que la dimensionará con la línea base de este diagnóstico.";
    full(r++, dims, { name: "Calibri", size: 9, italic: true, color: { argb: NAVY } }, null, txtH(dims, totw), "top");
  }
  if (id === "ADI-03") {
    // O-03: el catálogo incluye, además de las BD, fuentes externas (EXT) y no estructuradas (FNE)
    const comp = "Composición del catálogo (180 registros = 148 FTE + 3 EXT + 29 FNE): (1) FTE-### — bases de datos relacionales de producción vigentes; (2) EXT-## — fuentes de datos externas: SUNAT por transferencia (NETI y Novedades, F-30/F-31, vía DataStage) y la base de datos externa de EsSalud, consultada vía DB Link (F-25); el acceso por DB Link al Informix de SUNAT se registra como canal de la fuente NETI; (3) FNE-## — fuentes de información no estructurada de producción (servidores de archivos, servidor de digitalización, gestor de contenidos IBM FileNet y almacenamiento de objetos MinIO), identificadas a partir del inventario de infraestructura F-34 (un servidor por fila: 29 = 21 servidores virtuales y 8 LPAR de IBM FileNet; 8 servidores tienen el mismo nombre en COT4 y COT5, son servidores distintos —N° de inventario y disco propios en F-34— y su relación de réplica no está confirmada); se registran para la visión completa del ecosistema, pero no forman parte de la BDI y su tamaño corresponde al disco del servidor.";
    full(r++, comp, { name: "Calibri", size: 9, italic: true, color: { argb: NAVY } }, null, txtH(comp, totw), "top");
  }
  const glosa = GLOSA_P1 + (withTraza ? "\n" + GLOSA_P2 : "");
  full(r++, "Metodología de consolidación y relevamiento", labF, STEEL, 16);
  full(r++, glosa, { name: "Calibri", size: 9 }, null, txtH(glosa, totw), "top");
  // Diccionario de campos: consolida, por columna, su descripción + fuente(s) + regla/cálculo
  // (antes eran dos bloques separados: la trazabilidad arriba y la leyenda de columnas al final).
  const titDic = withTraza
    ? "Diccionario de campos  (campo  ·  descripción  ·  fuente(s)  ·  regla / cálculo)"
    : "Diccionario de campos  (campo  ·  descripción)";
  full(r++, titDic, labF, STEEL, 16);
  const tz: Record<string, Traza> = {};
  for (const t of traza) tz[t.columna_art] = t;
  for (const c of columns) {
    const d = desc[c] || "";
    const t = withTraza ? tz[c] : undefined;
    let txt = d ? `${c}:   ${d}` : c;
    if (t) {
      const fu = (t.fuente_id == null || t.fuente_id === "" || t.fuente_id === "-") ? "—" : t.fuente_id;
      const regla = (t.nota && t.nota.trim()) ? t.nota.trim() : t.origen_pg;
      txt += `\n        Fuente(s): ${fu}   ·   Regla / cálculo: ${regla}`;
    }
    full(r, txt, { name: "Calibri", size: 9 }, (r % 2 ? ZEBRA : null), txtH(txt, totw), "top");
    r++;
  }
  r++; // separador
  return r;
}

// Leyenda de columnas al final de la hoja: una celda por columna (nombre + descripción).
function addLegend(ws: ExcelJS.Worksheet, lastC: number, startRow: number, columns: string[],
  desc: Record<string, string>, totw: number) {
  let r = startRow + 1; // separador
  ws.mergeCells(r, 1, r, lastC);
  const b = ws.getCell(r, 1); b.value = "Leyenda de columnas";
  b.font = { name: "Calibri", size: 10, bold: true, color: { argb: NAVY } }; b.fill = solid(STEEL);
  b.alignment = { horizontal: "left", vertical: "middle", wrapText: true }; ws.getRow(r).height = 16; r++;
  for (const c of columns) {
    const d = desc[c] || "";
    const txt = d ? `${c}:   ${d}` : c;
    ws.mergeCells(r, 1, r, lastC);
    const cell = ws.getCell(r, 1); cell.value = txt;
    cell.font = { name: "Calibri", size: 9 };
    cell.alignment = { horizontal: "left", vertical: "top", wrapText: true };
    if (r % 2) cell.fill = solid(ZEBRA);
    ws.getRow(r).height = txtH(txt, totw); r++;
  }
}

export function addSheet(wb: ExcelJS.Workbook, id: string, columns: string[], rows: string[][], traza: Traza[], desc: Record<string, string> = {}) {
  const ws = wb.addWorksheet(id, { views: [] });
  if (id === "ADI-08") { addFicha(ws, columns, rows, traza, desc); return; }
  const ncol = columns.length;
  const maxlen = columns.map((c) => c.length);
  for (const row of rows) row.forEach((v, i) => { const s = v == null ? "" : String(v); if (s.length > maxlen[i]) maxlen[i] = s.length; });
  const widths = maxlen.map((ml) => Math.min(Math.max(ml + 2, 9), 60));
  widths.forEach((wd, i) => { ws.getColumn(i + 1).width = wd; });
  const totw = widths.reduce((a, b) => a + b, 0);
  const hr = topSection(ws, ncol, id, traza, totw, id !== "ADI-01" && id !== "ADI-02", columns, desc);
  // cabecera de tabla
  columns.forEach((c, i) => {
    const cell = ws.getCell(hr, i + 1);
    cell.value = c; cell.font = { name: "Calibri", size: 10, bold: true, color: { argb: WHITE } };
    cell.fill = solid(NAVY); cell.alignment = { horizontal: "left", vertical: "middle", wrapText: true };
  });
  ws.getRow(hr).height = 30;
  rows.forEach((row, ri) => {
    const rr = hr + 1 + ri;
    const zebra = ri % 2 ? ZEBRA : null;
    row.forEach((v, i) => {
      const s = v == null ? "" : String(v);
      const cell = ws.getCell(rr, i + 1);
      cell.font = { name: "Calibri", size: 10 };
      cell.alignment = { vertical: "top", wrapText: s.length > 40 };
      cell.border = BORDER;
      if (zebra) cell.fill = solid(zebra);
      if (isUrl(s)) { cell.value = { text: s, hyperlink: s }; cell.font = { name: "Calibri", size: 10, color: { argb: LINKC }, underline: true }; }
      else cell.value = s;
    });
  });
  // Congela solo la banda (3 filas): el preámbulo (metadatos/metodología/trazabilidad)
  // queda desplazable para poder llegar a los registros.
  ws.views = [{ state: "frozen", ySplit: 3 }];
  ws.autoFilter = { from: { row: hr, column: 1 }, to: { row: hr + rows.length, column: ncol } };
}

function addFicha(ws: ExcelJS.Worksheet, columns: string[], rows: string[][], traza: Traza[], desc: Record<string, string>) {
  ws.getColumn(1).width = 30; ws.getColumn(2).width = 108;
  let r = topSection(ws, 2, "ADI-08", traza, 138);
  const idx: Record<string, number> = {}; columns.forEach((c, i) => (idx[c] = i));
  const labF = { name: "Calibri", size: 10, bold: true, color: { argb: NAVY } };
  const valF = { name: "Calibri", size: 10 };
  const skip = new Set(["ID", "Tema"]);
  for (const row of rows) {
    const v: Record<string, string> = {}; columns.forEach((c, i) => (v[c] = row[i] == null ? "" : String(row[i])));
    ws.mergeCells(r, 1, r, 2);
    const hc = ws.getCell(r, 1); hc.value = `${v["ID"] || ""}  ·  ${v["Tema"] || ""}`;
    hc.font = { name: "Calibri", size: 11, bold: true, color: { argb: WHITE } };
    hc.fill = solid(SEV[v["Severidad"]] || NAVY);
    hc.alignment = { horizontal: "left", vertical: "middle" };
    ws.getRow(r).height = 20; r++;
    let bi = 0;
    for (const c of columns) {
      if (skip.has(c)) continue;
      const k = ws.getCell(r, 1); k.value = c; k.font = labF; k.fill = solid(GRAY);
      k.alignment = { horizontal: "left", vertical: "top", wrapText: true }; k.border = BORDER;
      const val = ws.getCell(r, 2); val.value = v[c]; val.font = valF;
      val.alignment = { horizontal: "left", vertical: "top", wrapText: true }; val.border = BORDER;
      if (bi % 2) val.fill = solid(ZEBRA);
      bi++; r++;
    }
    r++;
  }
  addLegend(ws, 2, r, columns, desc, 138);
}

export function addPortada(wb: ExcelJS.Workbook, ids: string[]) {
  const ws = wb.addWorksheet("Portada", { views: [] });
  ws.getColumn(1).width = 30; for (let i = 2; i <= 6; i++) ws.getColumn(i).width = 22;
  const full = (r: number, text: string, font: any, fillArgb: string | null, h: number | null, va = "middle") => {
    ws.mergeCells(r, 1, r, 6); const c = ws.getCell(r, 1); c.value = text; c.font = font;
    if (fillArgb) c.fill = solid(fillArgb);
    c.alignment = { horizontal: "left", vertical: va as any, wrapText: true };
    if (h) ws.getRow(r).height = h; return c;
  };
  full(1, A1, { name: "Calibri", size: 11, bold: true, color: { argb: WHITE } }, NAVY, 22);
  full(2, "Documento Equivalente de la BDI — Artefactos del Diagnóstico AS-IS", { name: "Calibri", size: 15, bold: true, color: { argb: WHITE } }, BLUE, 30);
  full(3, "Entregable 2 · Diagnóstico del ecosistema de datos (AS-IS)", { name: "Calibri", size: 10, bold: true, color: { argb: NAVY } }, GRAY, 22);
  full(4, VERSION_VAL, { name: "Calibri", size: 9, italic: true }, null, 18);
  const alcanceTxt = ids.some((id) => ["ADI-03", "ADI-04", "ADI-07"].includes(id))
    ? "Alcance: se consideran únicamente las fuentes de datos en ambiente de Producción, según lo delimitado en el Acta de inicio del servicio (Kick off, AR-001-DE_BDI, 16/09/2026 — F-32): «del total de BD mapeadas, 172 se encuentran en producción y son las que se tomarán en cuenta como parte del presente servicio». · "
    : "";
  const exclTxt = ids.some((id) => ["ADI-03", "ADI-04", "ADI-07"].includes(id))
    ? "Exclusión: las 24 bases de datos con estado «De baja» (18 DB2 de la plataforma IBM BPM, HangFireJobs y 5 bases SharePoint de la comunidad «Muestra de Firmas») no forman parte del inventario ni de los demás artefactos, al no aportar al análisis de la BDI; su registro lo conserva la OTI (Unidad de Infraestructura y Soporte Tecnológico). Inventario vigente: 148 de las 172 BD de producción. Las candidatas a dar de baja sí se incluyen. · "
    : "";
  const compTxt = ids.includes("ADI-03") ? "Composición del catálogo (180 registros = 148 FTE + 3 EXT + 29 FNE): (1) FTE-### — bases de datos relacionales de producción vigentes; (2) EXT-## — fuentes de datos externas: SUNAT por transferencia (NETI y Novedades, F-30/F-31, vía DataStage) y la base de datos externa de EsSalud, consultada vía DB Link (F-25); el acceso por DB Link al Informix de SUNAT se registra como canal de la fuente NETI; (3) FNE-## — fuentes de información no estructurada de producción (servidores de archivos, servidor de digitalización, gestor de contenidos IBM FileNet y almacenamiento de objetos MinIO), identificadas a partir del inventario de infraestructura F-34 (un servidor por fila: 29 = 21 servidores virtuales y 8 LPAR de IBM FileNet; 8 servidores tienen el mismo nombre en COT4 y COT5, son servidores distintos —N° de inventario y disco propios en F-34— y su relación de réplica no está confirmada); se registran para la visión completa del ecosistema, pero no forman parte de la BDI y su tamaño corresponde al disco del servidor. · " : "";
  const noincTxt = ids.includes("ADI-07") ? "ADI-07 — Fuentes no incluidas: esta matriz caracteriza la volumetría y la criticidad de las 148 bases de datos del inventario vigente (filas FTE del ADI-03). No incluye las 32 fuentes adicionales del catálogo ADI-03: las 3 fuentes externas (EXT: SUNAT NETI/Novedades por transferencia, y EsSalud consultada vía DB Link), porque no son bases de datos de la ONP —su volumetría interna no es medible en la plataforma de la ONP y su criticidad no se deriva de aplicaciones propias—; y las 29 fuentes de información no estructurada (FNE: servidores de archivos, servidor de digitalización, IBM FileNet y MinIO), porque no son bases de datos ni forman parte de la BDI —su capacidad de disco, según F-34, se consigna en la columna «Tamaño (GB)» del ADI-03—. · " : "";
  full(5, alcanceTxt + exclTxt + compTxt + noincTxt + "Procedencia: todos los valores de los artefactos ADI provienen del repositorio del Documento Equivalente (modelo PostgreSQL de LCP) y son calculados o derivados de datos recopilados de las fuentes institucionales (F-01…F-34); ninguno es inferido sin sustento (ver matriz de trazabilidad).", { name: "Calibri", size: 9, italic: true, color: { argb: NAVY } }, null, (alcanceTxt ? 52 : 30) + (exclTxt ? 40 : 0) + (compTxt ? 52 : 0) + (noincTxt ? 44 : 0), "top");
  full(6, "Contenido", { name: "Calibri", size: 11, bold: true, color: { argb: NAVY } }, STEEL, 16);
  let r = 7;
  for (const id of ids) { full(r, `${id}  ·  ${M[id]?.a2.split("· ")[1] || id}`, { name: "Calibri", size: 10 }, (r % 2 ? ZEBRA : null), 16); r++; }
  r++;
  full(r++, "Metodología de consolidación y relevamiento", { name: "Calibri", size: 11, bold: true, color: { argb: NAVY } }, STEEL, 16);
  const glosaFull = GLOSA_P1 + "\n" + GLOSA_P2;
  full(r, glosaFull, { name: "Calibri", size: 9 }, null, txtH(glosaFull, 180), "top");
}
