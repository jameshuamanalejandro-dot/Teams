// ========== Protección de sesión ==========
if (sessionStorage.getItem('auth') !== 'true' || sessionStorage.getItem('rol') !== 'estudiante') {
  window.location.replace('estudiante.html');
}

// ========== Datos del estudiante ==========
const nombre = sessionStorage.getItem('estudianteNombre') || 'Estudiante';
const email = sessionStorage.getItem('estudianteEmail') || 'estudiante@unheval.edu.pe';

const setText = (id, value) => {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
};

// Código de estudiante estable derivado del usuario
function generarCodigo(base) {
  let hash = 0;
  for (let i = 0; i < base.length; i++) {
    hash = (hash * 31 + base.charCodeAt(i)) % 100000;
  }
  return '2021' + String(hash).padStart(6, '0').slice(0, 6);
}

// Cumpleaños estable derivado del usuario (para que no cambie en cada recarga)
function generarCumple(base) {
  let hash = 0;
  for (let i = 0; i < base.length; i++) {
    hash = (hash * 17 + base.charCodeAt(i)) & 0xffffffff;
  }
  hash = Math.abs(hash);
  const meses = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
  ];
  const dia = (hash % 28) + 1;
  const mes = meses[hash % 12];
  const anio = 2002 + (hash % 5); // 2002 - 2006
  return `${dia} de ${mes} de ${anio}`;
}

const codigo = generarCodigo(nombre);
const cumple = generarCumple(nombre);

setText('nombreEstudiante', nombre);
setText('emailEstudiante', email);
setText('saludoNombre', nombre);
setText('perfilNombre', nombre);
setText('perfilUsuario', nombre);
setText('perfilEmail', email);
setText('perfilCodigo', codigo);
setText('perfilCumpleTexto', cumple);

const inicial = nombre.charAt(0).toUpperCase();
const avatar = document.getElementById('avatarInicial');
if (avatar) avatar.textContent = inicial;
const perfilAvatar = document.getElementById('perfilAvatar');
if (perfilAvatar) perfilAvatar.textContent = inicial;

// Fecha actual en español (Perú)
const hoy = new Date();
const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
setText('fechaActual', hoy.toLocaleDateString('es-PE', opciones));

// ========== Datos académicos (solo lectura) ==========
const cursos = [
  { nombre: 'Matemática I', docente: 'Dr. Luis Ramírez', horario: 'Lun y Mié · 08:00 - 10:00', creditos: 4, parcial: 15, final: 17 },
  { nombre: 'Programación', docente: 'Mg. Ana Torres', horario: 'Mar y Jue · 10:00 - 12:00', creditos: 4, parcial: 18, final: 16 },
  { nombre: 'Comunicación', docente: 'Lic. Rosa Vega', horario: 'Vie · 08:00 - 11:00', creditos: 3, parcial: 14, final: 15 },
  { nombre: 'Física General', docente: 'Ing. Carlos Díaz', horario: 'Lun y Mié · 14:00 - 16:00', creditos: 4, parcial: 13, final: 14 },
  { nombre: 'Base de Datos', docente: 'Mg. Jorge Palma', horario: 'Mar y Jue · 16:00 - 18:00', creditos: 3, parcial: 17, final: 18 }
];

// ---------- Mis Cursos ----------
function renderCursos() {
  const cont = document.getElementById('listaCursos');
  if (!cont) return;
  cont.innerHTML = '';

  cursos.forEach(c => {
    const div = document.createElement('div');
    div.className = 'border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#2E7D32]/30 transition-colors';
    div.innerHTML = `
      <div>
        <h4 class="font-semibold text-[#1B5E20]">${c.nombre}</h4>
        <p class="text-sm text-slate-500">${c.horario} · ${c.creditos} créditos</p>
        <p class="text-xs text-slate-400 mt-0.5"><i class="fa-solid fa-chalkboard-user mr-1"></i>${c.docente}</p>
      </div>
      <a href="https://teams.microsoft.com/go" target="_blank" rel="noopener noreferrer"
         class="teams-link text-white px-4 py-2 rounded-xl text-sm self-start sm:self-auto flex items-center gap-2">
        <i class="fa-brands fa-microsoft"></i> Ir a Teams
      </a>`;
    cont.appendChild(div);
  });
}

// ---------- Mis Notas (solo lectura) ----------
function estadoNota(prom) {
  if (prom >= 11) {
    return '<span class="badge-count bg-[#E3F3E5] text-[#15669C]">Aprobado</span>';
  }
  return '<span class="badge-count bg-[#FDE9E8] text-[#C81E23]">Desaprobado</span>';
}

function renderNotas() {
  const tbody = document.getElementById('tablaNotas');
  if (!tbody) return;
  tbody.innerHTML = '';

  cursos.forEach(c => {
    const prom = Math.round((c.parcial + c.final) / 2);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="py-3 pr-4 font-medium text-[#1B5E20]">${c.nombre}</td>
      <td class="py-3 pr-4 text-center text-slate-600">${c.parcial}</td>
      <td class="py-3 pr-4 text-center text-slate-600">${c.final}</td>
      <td class="py-3 pr-4 text-center font-bold text-[#1B5E20]">${prom}</td>
      <td class="py-3 text-center">${estadoNota(prom)}</td>`;
    tbody.appendChild(tr);
  });
}

// ---------- Mi Asistencia (solo lectura) ----------
function renderAsistencia() {
  const cont = document.getElementById('listaAsistencia');
  if (!cont) return;
  cont.innerHTML = '';

  cursos.forEach((c, i) => {
    const total = 16;
    const asistio = total - (i % 4); // valor estable de ejemplo
    const porcentaje = Math.round((asistio / total) * 100);
    const color = porcentaje >= 80 ? '#1E88C7' : porcentaje >= 60 ? '#D4A017' : '#E4342F';

    const div = document.createElement('div');
    div.className = 'border border-slate-200 rounded-xl p-4';
    div.innerHTML = `
      <div class="flex items-center justify-between mb-2">
        <h4 class="font-semibold text-[#1B5E20]">${c.nombre}</h4>
        <span class="text-sm font-bold" style="color:${color}">${porcentaje}%</span>
      </div>
      <p class="text-xs text-slate-500 mb-2">${asistio} de ${total} sesiones asistidas</p>
      <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
        <div class="h-full rounded-full" style="width:${porcentaje}%; background:${color}"></div>
      </div>`;
    cont.appendChild(div);
  });
}

// ============================================================
// ========== CAMPANITA: NOTIFICACIONES DE ADMINISTRADORA =====
// ============================================================
function obtenerAnunciosAdmin() {
  try {
    const anuncios = JSON.parse(localStorage.getItem('anunciosUNHEVAL') || '[]');
    return anuncios.filter(a => a.destinatarios === 'todos' || a.destinatarios === 'alumnos');
  } catch (_) {
    return [];
  }
}

const clasesHoy = [
  { curso: 'Matemática I', docente: 'Dr. Luis Ramírez', hora: '08:00', aula: 'Aula Virtual' },
  { curso: 'Programación', docente: 'Mg. Ana Torres', hora: '10:00', aula: 'Aula Virtual' }
];

function renderNotificaciones() {
  const lista = document.getElementById('listaNotif');
  const badge = document.getElementById('badgeCampana');
  const notifFecha = document.getElementById('notifFecha');
  const anuncios = obtenerAnunciosAdmin();
  const total = anuncios.length + clasesHoy.length;

  if (notifFecha) notifFecha.textContent = hoy.toLocaleDateString('es-PE', opciones);
  if (badge) {
    badge.textContent = total;
    badge.classList.toggle('hidden', total === 0);
  }
  if (!lista) return;

  lista.innerHTML = '';
  anuncios.forEach(a => {
    const item = document.createElement('div');
    item.className = 'px-4 py-3 hover:bg-slate-50 transition-colors';
    item.innerHTML = `
      <div class="flex items-start gap-3">
        <div class="w-9 h-9 rounded-lg bg-[#FFF3E0] text-[#E65100] flex items-center justify-center shrink-0">
          <i class="fa-solid fa-bullhorn"></i>
        </div>
        <div class="min-w-0">
          <p class="text-sm font-semibold text-[#1B5E20]">${escapeHtml(a.titulo || 'Anuncio')}</p>
          <p class="text-xs text-slate-500 mt-1">${escapeHtml(a.mensaje || '')}</p>
          ${a.imagen ? `<img src="${a.imagen}" class="mt-2 max-h-28 rounded-lg border border-slate-200" alt="Imagen del anuncio">` : ''}
        </div>
      </div>`;
    lista.appendChild(item);
  });

  clasesHoy.forEach(cl => {
    const item = document.createElement('div');
    item.className = 'px-4 py-3 flex items-start gap-3 hover:bg-slate-50 transition-colors';
    item.innerHTML = `
      <div class="w-9 h-9 rounded-lg bg-[#E3F2FB] text-[#2E7D32] flex items-center justify-center shrink-0">
        <i class="fa-solid fa-chalkboard"></i>
      </div>
      <div class="min-w-0">
        <p class="text-sm font-semibold text-[#1B5E20] truncate">${escapeHtml(cl.curso)}</p>
        <p class="text-xs text-slate-500">${cl.hora} · ${escapeHtml(cl.aula)}</p>
        <p class="text-[11px] text-slate-400 truncate">${escapeHtml(cl.docente)}</p>
      </div>`;
    lista.appendChild(item);
  });

  if (total === 0) {
    lista.innerHTML = '<div class="px-4 py-6 text-center text-sm text-slate-500">No tienes notificaciones.</div>';
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
}

function renderClasesHoyInicio() {
  const cont = document.getElementById('clasesHoyInicio');
  if (!cont) return;
  cont.innerHTML = clasesHoy.map(cl => `
    <div class="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-[#F6FAF6]">
      <div class="w-10 h-10 rounded-lg bg-white text-[#2E7D32] flex items-center justify-center shrink-0 shadow-sm"><i class="fa-solid fa-clock"></i></div>
      <div class="min-w-0"><p class="text-sm font-semibold text-[#1B5E20]">${escapeHtml(cl.curso)}</p><p class="text-xs text-slate-500">${cl.hora} · ${escapeHtml(cl.aula)} · ${escapeHtml(cl.docente)}</p></div>
    </div>`).join('');
}

// Toggle panel de campanita
const btnCampana = document.getElementById('btnCampana');
const panelCampana = document.getElementById('panelCampana');
if (btnCampana && panelCampana) {
  btnCampana.addEventListener('click', (e) => {
    e.stopPropagation();
    panelCampana.classList.toggle('hidden');
  });
  document.addEventListener('click', (e) => {
    if (!panelCampana.contains(e.target) && !btnCampana.contains(e.target)) panelCampana.classList.add('hidden');
  });
}

// ========== Navegación entre secciones ==========
const titles = {
  inicio: 'Inicio',
  perfil: 'Mi Perfil',
  cursos: 'Mis Cursos',
  notas: 'Mis Notas',
  asistencia: 'Mi Asistencia',
  libros: 'Libros Virtuales'
};

function showSection(sectionId) {
  document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
  const target = document.getElementById(`section-${sectionId}`);
  if (target) target.classList.add('active');

  setText('pageTitle', titles[sectionId] || 'Inicio');

  document.querySelectorAll('.menu-item').forEach(item => {
    item.classList.remove('active');
    if (item.dataset.section === sectionId) item.classList.add('active');
  });

  closeMobileMenu();
}

document.querySelectorAll('[data-section]').forEach(el => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    const section = el.dataset.section;
    if (section) showSection(section);
  });
});

// ========== Submenú Académico ==========
const btnAcademico = document.getElementById('btnAcademico');
const submenu = document.getElementById('submenuAcademico');
const iconAcademico = document.getElementById('iconAcademico');
if (btnAcademico && submenu && iconAcademico) {
  btnAcademico.addEventListener('click', () => {
    submenu.classList.toggle('open');
    iconAcademico.classList.toggle('rotate-180');
  });
}

// ========== Menú móvil ==========
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('overlay');
const btnMenuMobile = document.getElementById('btnMenuMobile');
if (btnMenuMobile) {
  btnMenuMobile.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('hidden');
  });
}
if (overlay) overlay.addEventListener('click', closeMobileMenu);
function closeMobileMenu() {
  if (sidebar) sidebar.classList.remove('open');
  if (overlay) overlay.classList.add('hidden');
}

// ========== Cerrar sesión ==========
const btnLogout = document.getElementById('btnLogout');
if (btnLogout) {
  btnLogout.addEventListener('click', () => {
    sessionStorage.clear();
    window.location.href = 'estudiante.html';
  });
}

// ========== Render inicial ==========
renderCursos();
renderNotas();
renderAsistencia();
renderNotificaciones();
renderClasesHoyInicio();
