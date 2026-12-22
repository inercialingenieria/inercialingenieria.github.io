{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const num = (v, d = 1) => v.toLocaleString("es-MX", { minimumFractionDigits: d, maximumFractionDigits: d });

/* ---------- Catálogo ---------- */
$("lista").innerHTML = PROGRAMAS.map(p => `<a class="prog" href="${esc(p.liga)}">
  <img src="${esc(p.imagen)}" alt="${esc(p.alt)}"><div><h3>${p.logo ? `<img src="${esc(p.logo)}" alt="${esc(p.nombre)}">` : esc(p.nombre)}</h3><p>${esc(p.area)}</p><p>${esc(p.texto)}</p>
  <ul>${p.datos.map(d => `<li>${esc(d)}</li>`).join("")}</ul><span>Ver el programa</span></div></a>`).join("");
$("enestudio").innerHTML = AREAS.map(a => `<li id="${esc(a.id)}"><b>${esc(a.nombre)}</b><p>${esc(a.texto)}</p>
  <a href="#contacto" data-interes="Programa de ${esc(a.nombre)}">Me interesa</a></li>`).join("");

/* ---------- Descargas ---------- */
$("bajar").innerHTML = DESCARGAS.map(d => d.liga ? `<a class="b" href="${esc(d.liga)}">Descargar para ${esc(d.sistema)}</a>` : `<button class="b" type="button" disabled>Descargar para ${esc(d.sistema)}</button>`).join("");
$("nbajar").innerHTML = (DESCARGAS.some(d => d.liga) ? "" : "<b>La descarga se activa muy pronto.</b><br>") + DESCARGAS.map(d => `${esc(d.archivo)}, ${esc(d.peso)}<details><summary>Comprobar el archivo (SHA-256)</summary>${esc(d.sha256)}</details>`).join("");

// En celular no se puede instalar: en lugar del archivo se ofrece mandar el enlace a la computadora.
if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) {
  const url = (document.querySelector("link[rel=canonical]") || location).href.split("#")[0] + "#descargar";
  $("bajar").innerHTML = '<button class="b" type="button" id="mandar">Enviar el enlace a mi computadora</button>';
  $("nbajar").innerHTML = '<span role="status" id="mandado">INERCIAL se instala en Windows. Mándate este enlace y ábrelo en tu computadora.</span>';
  $("mandar").onclick = async () => {
    try {
      if (navigator.share) await navigator.share({ title: "Descargar INERCIAL", url });
      else { await navigator.clipboard.writeText(url); $("mandado").textContent = "Enlace copiado. Pégalo en un correo o mensaje para ti y ábrelo en tu computadora."; }
    } catch (e) { if (e.name !== "AbortError") $("mandado").textContent = "Abre esta dirección en tu computadora: " + url; }
  };
}

/* ---------- Corte del puente ----------
   Armadura Warren simplemente apoyada en cada claro: claro 30 m, 6 tableros, peralte 5 m.
   Camión de 20 t con 40 % en el eje delantero y 60 % en el trasero. Fuerzas por el método de secciones. */
const S = 30, N = 6, H = 5, P = S / N, DIAG = Math.hypot(P / 2, H), SEN = H / DIAG;
function fuerzas(cargas) {            // cargas: [{x, w}] con x en metros dentro del claro
  const nodo = Array(N + 1).fill(0);
  for (const { x, w } of cargas) {
    if (x < 0 || x > S) continue;
    const i = Math.min(N - 1, Math.floor(x / P)), f = x / P - i;
    nodo[i] += w * (1 - f); nodo[i + 1] += w * f;
  }
  const RA = nodo.reduce((s, w, i) => s + w * (1 - i * P / S), 0);
  const M = x => RA * x - nodo.reduce((s, w, i) => s + (i * P < x ? w * (x - i * P) : 0), 0);
  const sup = [], inf = [], dia = [];
  for (let i = 0; i < N; i++) {
    let V = RA; for (let k = 0; k <= i; k++) V -= nodo[k];
    inf.push(M((i + .5) * P) / H);
    dia.push(-V / SEN, V / SEN);
    if (i) sup.push(-M(i * P) / H);
  }
  return { sup, inf, dia };
}
const svg = $("corte"), rango = $("camion");
let geo = null;
function dibuja() {
  const W = svg.clientWidth, A = svg.clientHeight;
  if (!W) return;
  const n = W > 1000 ? 3 : W > 620 ? 2 : 1;
  const orilla = Math.max(56, W * .13), L = (W - 2 * orilla) / n, m = L / S;
  const yT = Math.max(150, A * .34), h = H * m, yA = yT + A * .24, yF = yT + A * .33, x0 = orilla, x1 = W - orilla;
  const s = [];
  const olas = (y, a, k) => { let d = `M0 ${y}`; for (let x = 0; x <= W + 30; x += 30) d += `L${x} ${(y + a * Math.sin(x / W * k + a)).toFixed(1)}`; return d + `L${W} ${A + 2}L0 ${A + 2}Z`; };
  const cauce = `M-4 ${yT + 6}H${x0}L${x0 + 6} ${yT + 34}C${x0 + L * .16} ${yT + 60} ${x0 + L * .12} ${yF} ${x0 + L * .34} ${yF}H${x1 - L * .34}C${x1 - L * .12} ${yF} ${x1 - L * .16} ${yT + 60} ${x1 - 6} ${yT + 34}L${x1} ${yT + 6}H${W + 4}V${A + 2}H-4Z`;
  // agua, terreno y estratos
  s.push(`<rect x="${x0}" y="${yA}" width="${x1 - x0}" height="${yF - yA + 8}" fill="#a9b9c2"/><path d="M${x0} ${yA}H${x1}" stroke="#5d7887" stroke-width="2"/>`);
  s.push(`<clipPath id="terreno"><path d="${cauce}"/></clipPath><g clip-path="url(#terreno)"><rect width="${W}" height="${A + 2}" fill="#c3c0b7"/>
    <path d="${olas(yF + A * .06, 7, 7)}" fill="#97948c"/><path d="${olas(yF + A * .16, 9, 5)}" fill="#5f5e5b"/><path d="${olas(A - 34, 6, 9)}" fill="#17181a"/></g>`);
  s.push(`<path d="${cauce}" fill="none" stroke="#17181a" stroke-width="2"/>`);
  // textura de grava y arcilla
  let t = "";
  for (let i = 0; i < W / 9; i++) { const x = (i * 137.5) % W, y = yF + A * .085 + (i * 53) % (A * .05); t += `M${x.toFixed(0)} ${y.toFixed(0)}h${3 + i % 4}`; }
  s.push(`<path d="${t}" stroke="#5f5e5b" stroke-width="2"/>`);
  // carretera
  s.push(`<rect x="0" y="${yT}" width="${W}" height="7" fill="#17181a"/>`);
  // apoyos, pilas, zapatas y pilotes
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * L, borde = i === 0 || i === n, base = borde ? yT + A * .2 : yF + 14, k = borde ? 20 : 15;
    const z = borde ? 26 : 34, fin = A - 26;
    for (const d of [-.7, 0, .7]) s.push(`<rect x="${x + d * z - 4}" y="${base + 14}" width="8" height="${fin - base - 14}" fill="#e2e0d9" stroke="#17181a"/>`);
    s.push(`<path d="M${x - k} ${yT + 7}h${2 * k}v12h${-k + 9}V${base}h-18V${yT + 19}h${-k + 9}Z" fill="#eeede9" stroke="#17181a" stroke-width="2"/>
      <rect x="${x - z}" y="${base}" width="${2 * z}" height="15" fill="#eeede9" stroke="#17181a" stroke-width="2"/>`);
    s.push(`<path d="M${x} 40V${yT - 4}" stroke="#17181a" stroke-dasharray="14 4 2 4" opacity=".55"/><circle cx="${x}" cy="24" r="15" fill="none" stroke="#17181a" stroke-width="1.5"/><text x="${x}" y="30" text-anchor="middle">${i + 1}</text>`);
  }
  for (let i = 0; i < n; i++) {
    const a = x0 + i * L, b = a + L, y = 62;
    if (n > 1 && i === 1 || n === 1) continue;
    s.push(`<path d="M${a} ${y}H${b}M${a - 5} ${y + 5}l10 -10M${b - 5} ${y + 5}l10 -10" stroke="#17181a" opacity=".7"/><text x="${(a + b) / 2}" y="${y - 7}" text-anchor="middle">30.00 m</text>`);
  }
  // camión de 8.5 m
  const c = v => (v * m).toFixed(1);
  s.push(`<g id="cam"><path d="M${c(-4.25)} ${c(-1)}V${c(-3.3)}H${c(1.9)}V${c(-1)}Z" fill="#8d8b85"/><path d="M${c(2.1)} ${c(-.7)}V${c(-2.9)}H${c(3.4)}L${c(4.1)} ${c(-1.8)}V${c(-.7)}Z" fill="#17181a"/><path d="M${c(2.7)} ${c(-2.6)}H${c(3.3)}L${c(3.7)} ${c(-1.85)}H${c(2.7)}Z" fill="#eeede9"/><rect x="${c(-4.25)}" y="${c(-1.05)}" width="${c(8.3)}" height="${c(.4)}" fill="#17181a"/>
    ${[-3.2, -2.1, 2.9].map(x => `<circle cx="${c(x)}" cy="${c(-.5)}" r="${c(.5)}" fill="#17181a"/><circle cx="${c(x)}" cy="${c(-.5)}" r="${c(.2)}" fill="#d3d1ca"/>`).join("")}</g>`);
  // armaduras
  for (let i = 0; i < n; i++) {
    const a = x0 + i * L, p = L / N, li = [];
    const linea = (q, xa, ya, xb, yb) => li.push(`<line data-b="${i}-${q}" x1="${xa}" y1="${ya}" x2="${xb}" y2="${yb}" stroke-linecap="round"/>`);
    for (let j = 0; j < N; j++) {
      linea("inf-" + j, a + j * p, yT, a + (j + 1) * p, yT);
      linea("dia-" + 2 * j, a + j * p, yT, a + (j + .5) * p, yT - h);
      linea("dia-" + (2 * j + 1), a + (j + .5) * p, yT - h, a + (j + 1) * p, yT);
      if (j) linea("sup-" + (j - 1), a + (j - .5) * p, yT - h, a + (j + .5) * p, yT - h);
    }
    s.push(li.join(""));
  }
  // estación total y brigada
  const e = orilla * .5;
  s.push(`<g transform="translate(${e} ${yT})" stroke="#17181a" stroke-width="2.2" fill="none" stroke-linecap="round"><path d="M0 -21L-9 0M0 -21L9 0M0 -21V-2"/><rect x="-5" y="-31" width="10" height="9" fill="#17181a"/><path d="M5 -27h5"/><circle cx="-17" cy="-31" r="3.6" fill="#17181a"/><path d="M-17 -26V-12L-20 0M-17 -12L-13 0M-17 -23L-8 -25"/></g>`);
  // rótulos: cada uno lleva a su área
  const liga = (id, x, y, txt, anc, col) => `<a href="#${id}"><text x="${x}" y="${y}" text-anchor="${anc}"${col ? ` style="fill:${col}"` : ""}>${txt}</text></a>`;
  const xe = n === 1 ? x0 + L / 2 : x0 + L * (n > 2 ? 1.5 : 1.5);
  s.push(liga("inercial", xe, 68, "Estructuras: INERCIAL", "middle"), `<path d="M${xe} 76V${yT - h - 5}" stroke="#17181a"/><circle cx="${xe}" cy="${yT - h - 4}" r="3.5" fill="#17181a"/>`);
  if (n === 1) s.push(`<rect x="44" y="${yT - 78}" width="24" height="22" fill="#eeede9"/>`);
  s.push(liga("topografia", n === 1 ? 6 : e, yT - (n === 1 ? 62 : 46), "Topografía", n === 1 ? "start" : "middle"));
  s.push(liga("vias", n === 1 ? W - 6 : W - e, yT - (n === 1 ? 62 : 14), W < 1100 ? "Vías" : "Vías terrestres", n === 1 ? "end" : "middle"));
  const xh = x0 + L * .5;
  s.push(`<path d="M${xh - 50} ${yA - 1}l-7 -11h14Z" fill="none" stroke="#17181a" stroke-width="1.5"/>`, liga("hidraulica", xh - 34, yA + 21, "Hidráulica", "start"));
  s.push(liga("geotecnia", n === 1 ? x0 + L / 2 : x0 + L * .5, n === 1 ? (yF + A * .16 + A - 34) / 2 + 4 : yF + A * .235, "Geotecnia", "middle", "#eeede9"));
  svg.setAttribute("viewBox", `0 0 ${W} ${A}`);
  svg.innerHTML = s.join("");
  geo = { n, x0, L, m, yT, W, barras: [...svg.querySelectorAll("line[data-b]")], cam: svg.querySelector("#cam") };
  mueve();
}
const mezcla = (a, b, t) => "rgb(" + a.map((v, i) => Math.round(v + (b[i] - v) * t)) + ")";
function mueve() {
  if (!geo) return;
  const { n, x0, L, m, yT, W, barras, cam } = geo;
  const total = n * S, xm = -4 + rango.value / 1000 * (total + 8);
  cam.setAttribute("transform", `translate(${(x0 + xm * m).toFixed(1)} ${yT})`);
  const f = [];
  for (let i = 0; i < n; i++) f.push(fuerzas([{ x: xm + 2.9 - i * S, w: 8 }, { x: xm - 2.65 - i * S, w: 12 }]));
  let mayor = 0;
  for (const l of barras) {
    const [i, q, j] = l.dataset.b.split("-"), v = f[i][q][j], t = Math.min(1, Math.abs(v) / 16);
    if (Math.abs(v) > Math.abs(mayor)) mayor = v;
    l.setAttribute("stroke", mezcla([23, 24, 26], v < 0 ? [176, 58, 48] : [40, 108, 156], Math.min(1, t * 2.2)));
    l.setAttribute("stroke-width", (3 + 5 * t).toFixed(1));
  }
  $("lectura").innerHTML = Math.abs(mayor) < .05 ? "Camión de 20 t, claros de 30 m. Entra al puente para ver las fuerzas en la armadura."
    : `Camión de 20 t: la barra más cargada lleva ${num(Math.abs(mayor))} t a ${mayor < 0 ? "compresión" : "tensión"}. <span class="rojo">Rojo, compresión.</span> <span class="azul">Azul, tensión.</span>`;
}
let parar = false;
const meta = () => { const n = geo ? geo.n : 1; return ((n === 1 ? .5 : 1.5) * S + 4) / (n * S + 8) * 1000; };
rango.addEventListener("input", () => { parar = true; mueve(); });
// también se arrastra el camión con el dedo o el ratón sobre el dibujo
let toma = false;
const lleva = e => { const x = e.clientX - svg.getBoundingClientRect().left, tot = geo.n * S; rango.value = ((x - geo.x0) / geo.m + 4) / (tot + 8) * 1000; parar = true; mueve(); };
svg.addEventListener("pointerdown", e => { if (geo && !e.target.closest("a") && e.offsetY < geo.yT + 30 && e.offsetY > geo.yT - 80) { toma = true; svg.setPointerCapture(e.pointerId); lleva(e); } });
svg.addEventListener("pointermove", e => { if (toma) lleva(e); });
for (const t of ["pointerup", "pointercancel"]) svg.addEventListener(t, () => { toma = false; });
const roCorte = new ResizeObserver(dibuja); roCorte.observe(svg);
if (matchMedia("(prefers-reduced-motion:reduce)").matches) rango.value = meta();
else {                                  // entra una sola vez y se detiene
  let t0 = null;
  const paso = t => { if (parar) return; t0 ??= t; const k = Math.min(1, (t - t0) / 6000); rango.value = 60 + (meta() - 60) * (1 - (1 - k) ** 2); mueve(); if (k < 1) requestAnimationFrame(paso); };
  requestAnimationFrame(paso);
}

/* ---------- Calculadora de viga ---------- */
const CASOS = {                         // V0 y M0 en el extremo izquierdo, M extremos y flecha, con w = L = 1
  simple:    { V0: .5,   M0: 0,       flecha: 5 / 384, izq: "a", der: "a" },
  empotrada: { V0: .5,   M0: -1 / 12, flecha: 1 / 384, izq: "e", der: "e" },
  mixta:     { V0: .625, M0: -1 / 8,  flecha: 1 / 185, izq: "e", der: "a" },
  voladizo:  { V0: 1,    M0: -1 / 2,  flecha: 1 / 8,   izq: "e", der: "" }
};
const T = 9.80665;
const lee = id => { const e = $(id), v = parseFloat(e.value); return v >= +e.min && v <= +e.max ? v : NaN; };
let uAnt = "kn";
function viga() {
  const u = $("uni").value, uf = u === "t" ? "t" : "kN", um = u === "t" ? "t·m" : "kN·m", k = u === "t" ? T : 1;
  if (u !== uAnt) { const v = parseFloat($("carga").value); if (v) $("carga").value = +(u === "t" ? v / T : v * T).toFixed(3); uAnt = u; }
  $("lcarga").textContent = `Carga total (${uf}/m)`;
  const c = CASOS[$("apoyo").value], L = lee("claro"), w = lee("carga"), b = lee("base"), h = lee("peralte"), fc = lee("fc");
  const sv = $("dviga"), W = sv.clientWidth, A = sv.clientHeight;
  if (!W) return;
  if (![L, w, b, h, fc].every(Number.isFinite)) { sv.innerHTML = ""; $("rviga").innerHTML = "<p>Revisa los datos: hay un valor vacío o fuera de rango. f'c va de 200 a 400 kg/cm².</p>"; return; }
  const V = x => c.V0 * w * L - w * x, M = x => c.M0 * w * L * L + c.V0 * w * L * x - w * x * x / 2;
  const xs = Array.from({ length: 81 }, (_, i) => i * L / 80), xm = c.V0 * L, Mp = Math.max(0, M(xm)), Mn = Math.min(M(0), M(L), 0);
  const Vm = Math.max(Math.abs(V(0)), Math.abs(V(L))), Mm = Math.max(Mp, -Mn);
  const E = 14000 * Math.sqrt(fc) * .0980665 * 1000, I = b * h ** 3 / 12 * 1e-8;   // kN/m², m⁴
  const d = c.flecha * w * k * L ** 4 / (E * I) * 1000;
  const x = v => 46 + v / L * (W - 92), y1 = A * .2, y2 = A * .5, y3 = A * .8, a = A * .11;
  const curva = (f, y, e, r, col) => `<path d="M${x(0)} ${y}${xs.map(v => `L${x(v).toFixed(1)} ${(y + r * f(v) / e * a).toFixed(1)}`).join("")}L${x(L)} ${y}Z" fill="${col}" fill-opacity=".2" stroke="${col}" stroke-width="2"/><path d="M${x(0)} ${y}H${x(L)}" stroke="#17181a"/>`;
  const apoyo = (q, v, s) => q === "a" ? `<path d="M${v} ${y1 + 6}l-10 16h20Z" fill="#eeede9" stroke="#17181a" stroke-width="2"/>` : q === "e" ? `<path d="M${v} ${y1 - 22}V${y1 + 24}" stroke="#17181a" stroke-width="3"/><path d="${[-20, -10, 0, 10, 20].map(j => `M${v} ${y1 + j}l${s * 9} 7`).join("")}" stroke="#17181a"/>` : "";
  let fl = ""; const nf = Math.max(6, Math.round(W / 50));
  for (let i = 0; i <= nf; i++) { const p = x(i * L / nf); fl += `M${p} ${y1 - 30}V${y1 - 7}m-3.500 -6l3.500 6l3.500 -6`; }
  const tx = (px, py, s, an = "middle") => `<text x="${px}" y="${py}" text-anchor="${an}">${s}</text>`;
  sv.setAttribute("viewBox", `0 0 ${W} ${A}`);
  sv.innerHTML = `<path d="${fl}M${x(0)} ${y1 - 30}H${x(L)}" fill="none" stroke="#5d5c59" stroke-width="1.4"/><rect x="${x(0)}" y="${y1 - 5}" width="${x(L) - x(0)}" height="11" fill="#17181a"/>${apoyo(c.izq, x(0), -1)}${apoyo(c.der, x(L), 1)}`
    + tx(W / 2, y1 - 38, `w = ${num(w, u === "t" ? 2 : 1)} ${uf}/m`) + tx(W / 2, y1 + 27, `L = ${num(L, 2)} m`)
    + curva(V, y2, Vm, -1, "#286c9c") + tx(x(0) + 6, y2 - a * V(0) / Vm - 6, `${num(V(0))} ${uf}`, "start") + (V(L) < -1e-9 ? tx(x(L) - 6, y2 + a * -V(L) / Vm + 17, `${num(V(L))} ${uf}`, "end") : "")
    + curva(M, y3, Mm, 1, "#b03a30") + (Mp > 1e-9 ? tx(x(xm), y3 + a * Mp / Mm + 18, `${num(Mp)} ${um}`) : "") + (Mn < -1e-9 ? tx(x(0) + 8, y3 - a * -M(0) / Mm - 5, `${num(M(0))} ${um}`, "start") : "") + (M(L) < -1e-6 * Mm ? tx(x(L) - 8, y3 - a * -M(L) / Mm - 5, `${num(M(L))} ${um}`, "end") : "");
  const rel = L * 1000 / d;
  $("rviga").innerHTML = [["Momento máximo", num(Mm), um], ["Cortante máximo", num(Vm), uf], ["Flecha inmediata", num(d, d < 1 ? 2 : 1), "mm"], ["Flecha y claro", "L/" + Math.round(rel).toLocaleString("es-MX"), ""]].map(r => `<div><span>${r[0]}</span><b>${r[1]} ${r[2]}</b></div>`).join("");
}
$("fviga").addEventListener("input", viga);
$("fviga").addEventListener("submit", e => e.preventDefault());
const roViga = new ResizeObserver(viga); roViga.observe($("dviga"));

/* ---------- Celular: menú y botón fijo ---------- */
$("menu").addEventListener("click", e => { if (e.target.closest("a")) $("menu").open = false; });
document.addEventListener("click", e => { if (!e.target.closest("#menu")) $("menu").open = false; });
const vistos = new Set();               // el botón se esconde donde estorba o ya hay otro igual
const ioBarra = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target)); $("barra").hidden = vistos.size > 0; });
document.querySelectorAll(".portada, .mando, #descargar, #viga, #contacto, footer").forEach(e => ioBarra.observe(e));

/* ---------- Contacto ---------- */
$("interes").innerHTML = [...PROGRAMAS.map(p => "Licencia de " + p.nombre), ...AREAS.map(a => "Programa de " + a.nombre), "Otra cosa"].map(o => `<option>${esc(o)}</option>`).join("");
document.addEventListener("click", e => { const a = e.target.closest("[data-interes]"); if (a) $("interes").value = a.dataset.interes; });
const texto = () => [`Hola, me interesa: ${$("interes").value}.`, $("nombre").value.trim() && `Soy ${$("nombre").value.trim()}.`, $("mensaje").value.trim()].filter(Boolean).join("\n");
const wa = CONTACTO.whatsapp.replace(/\D/g, ""), co = CONTACTO.correo.trim();
$("envios").innerHTML = (wa ? '<a class="b" id="wa" target="_blank" rel="noopener">Abrir en WhatsApp</a>' : "") + (co ? '<a class="b" id="mail">Abrir en el correo</a>' : "") + '<button class="b" type="button" id="copiar">Copiar mensaje</button>';
$("directo").textContent = wa || co ? [wa && "WhatsApp: +" + wa, co && "Correo: " + co].filter(Boolean).join(" · ") : "Muy pronto publicaremos aquí el correo y el WhatsApp de contacto.";
$("fcontacto").hidden = !wa && !co;      // sin datos de contacto no se muestra el formulario
const ligas = () => { if (wa) $("wa").href = `https://wa.me/${wa}?text=${encodeURIComponent(texto())}`; if (co) $("mail").href = `mailto:${co}?subject=${encodeURIComponent($("interes").value)}&body=${encodeURIComponent(texto())}`; };
$("fcontacto").addEventListener("input", ligas); document.addEventListener("click", ligas, true); ligas();
$("fcontacto").addEventListener("submit", e => e.preventDefault());
$("copiar").addEventListener("click", async () => { try { await navigator.clipboard.writeText(texto()); $("aviso").textContent = "Mensaje copiado."; } catch { $("aviso").textContent = "Tu navegador no dejó copiar. Este es el mensaje: " + texto(); } });
}
