// AQUÍ SE EDITA EL SITIO. No hace falta tocar otro archivo para lo de todos los días.

// 1. Contacto. En cuanto se llenen, el formulario abre WhatsApp o el correo.
//    whatsapp: solo números con lada de país, por ejemplo "5215500000000".
const CONTACTO = { whatsapp: "526442599800", correo: "ing.ivanlujanc@gmail.com" };

// 2. Descargas. Pega en "liga" la dirección directa del archivo. Sin liga, el botón sale apagado.
const DESCARGAS = [
  { sistema: "Windows", archivo: "INERCIAL-Instalador-1.26.0.exe", peso: "107 MB", liga: "https://github.com/IvanLujan2318/inercial-descargas/releases/download/v1.26.0/INERCIAL-Instalador-1.26.0.exe",
    sha256: "eac68bf0a8a762ef957ce976d96a97113809e909493025a6c7508f3ae244f60b" }
];

// 3. Programas. Para agregar uno nuevo, copia el bloque { ... } completo y cambia los datos.
const PROGRAMAS = [
  {
    nombre: "INERCIAL",
    area: "Cálculo estructural",
    texto: "Modela en 3D, analiza y revisa acero, concreto y madera. Entrega la memoria de cálculo, los planos y la cuantificación del mismo modelo.",
    datos: ["Versión 1.26.0", "Windows y Linux", "NTC 2017", "3 días de prueba"],
    imagen: "img/modelo.jpg",
    alt: "Nave industrial de acero modelada en INERCIAL",
    liga: "#inercial"
  }
];

// 4. Áreas que todavía no tienen programa. Cuando salga uno, quita el área de aquí y agrégalo arriba.
const AREAS = [
  { id: "geotecnia",  nombre: "Geotecnia",        texto: "Capacidad de carga, asentamientos, empujes y estabilidad de taludes." },
  { id: "hidraulica", nombre: "Hidráulica",       texto: "Redes de agua y drenaje, canales, bombeo y gasto de diseño." },
  { id: "vias",       nombre: "Vías terrestres",  texto: "Alineamientos, curvas, secciones y espesores de pavimento." },
  { id: "topografia", nombre: "Topografía",       texto: "Curvas de nivel, perfiles y volúmenes de corte y terraplén." },
  { id: "costos",     nombre: "Costos y obra",    texto: "Generadores, precios unitarios, estimaciones y programa de obra." }
];
