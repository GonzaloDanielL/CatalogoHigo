// =============================================
//  Catálogo Interactivo - Fundo La Kiarita
// =============================================

const CATEGORIA_CLASES = {
  'Dulces y Conservas': 'cat-dulces',
  'Repostería':         'cat-reposteria',
  'Postres rápidos':    'cat-postres',
  'Entradas y Salados': 'cat-entradas',
};

let datos = null;
let categoriaActiva = 'Todas';

// ─── Utilidades ───────────────────────────────
function getCategoriaClase(cat) {
  return CATEGORIA_CLASES[cat] || 'cat-dulces';
}

function imgTag(src, alt, cls = '') {
  if (!src) return '';
  return `<img src="${src}" alt="${alt}" class="${cls}" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling && (this.nextElementSibling.style.display='flex')">`;
}

// ─── VARIEDADES ───────────────────────────────
function renderVariedades(variedades) {
  const grid = document.getElementById('grid-variedades');

  grid.innerHTML = variedades.map(v => {
    const imgHTML = v.imagen
      ? `<img src="${v.imagen}" alt="${v.nombre}" loading="lazy"
               onerror="this.parentElement.innerHTML='<div class=\\'img-placeholder\\'>🌿</div>'">`
      : `<div class="img-placeholder">🌿</div>`;

    return `
      <article class="card-variedad" onclick="abrirModalVariedad('${v.id}')" role="button" tabindex="0"
               onkeydown="if(event.key==='Enter') abrirModalVariedad('${v.id}')">
        <div class="img-wrapper">
          ${imgHTML}
          <span class="badge-variedad">Variedad</span>
        </div>
        <div class="card-body">
          <h3>${v.nombre}</h3>
          <p>${v.descripcion}</p>
          <span class="ver-mas">Ver detalles →</span>
        </div>
      </article>`;
  }).join('');
}

function abrirModalVariedad(id) {
  const v = datos.variedades.find(x => x.id === id);
  if (!v) return;

  const imgHTML = v.imagen
    ? `<img src="${v.imagen}" alt="${v.nombre}" class="modal-img"
             onerror="this.style.display='none'">`
    : `<div class="modal-img-placeholder">🌿</div>`;

  document.getElementById('modal-contenido').innerHTML = `
    ${imgHTML}
    <div class="modal-body">
      <span class="modal-tag">🌿 Variedad</span>
      <h2>${v.nombre}</h2>
      <p class="descripcion">${v.descripcion}</p>
    </div>`;

  abrirModal();
}

// ─── RECETAS ──────────────────────────────────
function getCategorias(recetas) {
  const cats = [...new Set(recetas.map(r => r.categoria))];
  return ['Todas', ...cats];
}

function renderFiltros(recetas) {
  const contenedor = document.getElementById('filtros-recetas');
  const categorias = getCategorias(recetas);

  contenedor.innerHTML = categorias.map(cat => `
    <button class="btn-filtro ${cat === categoriaActiva ? 'activo' : ''}"
            onclick="filtrarRecetas('${cat}')">
      ${cat}
    </button>`).join('');
}

function filtrarRecetas(categoria) {
  categoriaActiva = categoria;

  // Actualizar botones
  document.querySelectorAll('.btn-filtro').forEach(btn => {
    btn.classList.toggle('activo', btn.textContent.trim() === categoria);
  });

  const filtradas = categoria === 'Todas'
    ? datos.recetas
    : datos.recetas.filter(r => r.categoria === categoria);

  renderGridRecetas(filtradas);
}

function renderGridRecetas(recetas) {
  const grid = document.getElementById('grid-recetas');

  grid.innerHTML = recetas.map(r => {
    const clsCat = getCategoriaClase(r.categoria);
    const imgHTML = r.imagen
      ? `<img src="${r.imagen}" alt="${r.nombre}" loading="lazy"
               onerror="this.parentElement.innerHTML='<div class=\\'img-placeholder\\'>🍽️</div>'">`
      : `<div class="img-placeholder">🍽️</div>`;

    const ingPrev = r.ingredientes.slice(0, 3).join(', ')
      + (r.ingredientes.length > 3 ? '…' : '');

    return `
      <article class="card-receta" role="button" tabindex="0"
               onclick="abrirModalReceta('${r.id}')"
               onkeydown="if(event.key==='Enter') abrirModalReceta('${r.id}')">
        <div class="img-wrapper">
          ${imgHTML}
          <span class="categoria-badge ${clsCat}">${r.categoria}</span>
        </div>
        <div class="card-body">
          <h3>${r.nombre}</h3>
          <p class="receta-ingredientes-preview">
            <strong>Ingredientes:</strong> ${ingPrev}
          </p>
          <button class="btn-ver-receta" onclick="event.stopPropagation(); abrirModalReceta('${r.id}')">
            Ver receta completa
          </button>
        </div>
      </article>`;
  }).join('');
}

function abrirModalReceta(id) {
  const r = datos.recetas.find(x => x.id === id);
  if (!r) return;

  const clsCat = getCategoriaClase(r.categoria);

  const imgHTML = r.imagen
    ? `<img src="${r.imagen}" alt="${r.nombre}" class="modal-img"
             onerror="this.style.display='none'">`
    : `<div class="modal-img-placeholder">🍽️</div>`;

  const ingredientesHTML = r.ingredientes.map(ing =>
    `<li>${ing}</li>`
  ).join('');

  const pasosHTML = r.preparacion.map((paso, i) =>
    `<li>
       <span class="paso-num">${i + 1}</span>
       <span class="paso-texto">${paso}</span>
     </li>`
  ).join('');

  document.getElementById('modal-contenido').innerHTML = `
    ${imgHTML}
    <div class="modal-body">
      <span class="modal-tag ${clsCat}" style="background:unset; padding:0; letter-spacing:1px; font-size:0.75rem; opacity:0.7">
        📂 ${r.categoria}
      </span>
      <h2>${r.nombre}</h2>

      <h3 class="modal-seccion-titulo">🛒 Ingredientes</h3>
      <ul class="ingredientes-lista">${ingredientesHTML}</ul>

      <h3 class="modal-seccion-titulo">👨‍🍳 Preparación</h3>
      <ol class="pasos-lista">${pasosHTML}</ol>
    </div>`;

  abrirModal();
}

// ─── MODAL ────────────────────────────────────
function abrirModal() {
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.add('abierto');
  document.body.style.overflow = 'hidden';

  // Scroll al tope del modal
  overlay.querySelector('.modal').scrollTop = 0;
}

function cerrarModal() {
  document.getElementById('modal-overlay').classList.remove('abierto');
  document.body.style.overflow = '';
}

// ─── NAVEGACIÓN DE SECCIONES ──────────────────
function mostrarSeccion(seccion) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('activo'));
  document.querySelectorAll('.btn-seccion').forEach(b => b.classList.remove('activo'));

  document.getElementById(`panel-${seccion}`).classList.add('activo');
  document.getElementById(`btn-${seccion}`).classList.add('activo');
}

// ─── INIT ─────────────────────────────────────
async function init() {
  try {
    const res = await fetch('datos.json');
    datos = await res.json();

    // Actualizar empresa en header
    document.getElementById('nombre-empresa').textContent = datos.empresa;
    document.getElementById('footer-empresa').textContent = datos.empresa;

    // Renderizar variedades
    renderVariedades(datos.variedades);

    // Renderizar recetas
    renderFiltros(datos.recetas);
    renderGridRecetas(datos.recetas);

    // Mostrar sección inicial
    mostrarSeccion('variedades');

  } catch (err) {
    console.error('Error cargando datos:', err);
    document.getElementById('grid-variedades').innerHTML =
      '<p style="color:red;text-align:center">Error al cargar los datos. Asegúrate de abrir el sitio desde un servidor local.</p>';
  }
}

// ─── EVENTOS ──────────────────────────────────
document.addEventListener('DOMContentLoaded', init);

// Cerrar modal con Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') cerrarModal();
});

// Cerrar modal al hacer clic fuera
document.getElementById('modal-overlay').addEventListener('click', e => {
  if (e.target === document.getElementById('modal-overlay')) cerrarModal();
});
