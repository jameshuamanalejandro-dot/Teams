// Verificación obligatoria de sesión y rol en el backend PHP.
document.documentElement.style.visibility = 'hidden';
(async () => {
  try {
    const r = await fetch('backend-php/public/api/me.php', { credentials: 'same-origin' });
    const d = await r.json();
    if (!r.ok || !d.authenticated || d.user?.role !== 'docente') throw new Error('No autorizado');
    sessionStorage.setItem('auth','true'); sessionStorage.setItem('rol','docente');
    sessionStorage.setItem('docenteNombre',d.user.name); sessionStorage.setItem('docenteEmail',d.user.email);
    document.documentElement.style.visibility = 'visible';
  } catch (_) { window.location.replace('docente-login.html'); }
})();

// ========== Cargar datos del docente ==========
const nombre = sessionStorage.getItem('docenteNombre') || 'Docente';
const email = sessionStorage.getItem('docenteEmail') || 'docente@unheval.edu.pe';

const setText = (id, value) => {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
};

setText('nombreDocente', nombre);
setText('emailDocente', email);
setText('saludoNombre', nombre);
setText('perfilNombre', nombre);
setText('perfilEmail', email);

const avatar = document.getElementById('avatarInicial');
if (avatar) avatar.textContent = nombre.charAt(0).toUpperCase();

// Fecha actual en español (Perú)
const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
setText('fechaActual', new Date().toLocaleDateString('es-PE', opciones));

// ========== Navegación entre secciones ==========
const titles = {
  inicio: 'Inicio',
  perfil: 'Mi Perfil',
  clases: 'Mis Clases',
  asistencia: 'Registrar Asistencia',
  libros: 'Libros Virtuales'
};

function showSection(sectionId) {
  document.querySelectorAll('.content-section').forEach(sec => {
    sec.classList.remove('active');
  });

  const target = document.getElementById(`section-${sectionId}`);
  if (target) target.classList.add('active');

  setText('pageTitle', titles[sectionId] || 'Inicio');

  document.querySelectorAll('.menu-item').forEach(item => {
    item.classList.remove('active');
    if (item.dataset.section === sectionId) {
      item.classList.add('active');
    }
  });

  closeMobileMenu();

  if (sectionId === 'asistencia') renderTablaAsistencia();
  if (sectionId === 'clases') renderMisClases();
}

// Eventos de menú y tarjetas rápidas (solo elementos internos con data-section)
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

if (overlay) {
  overlay.addEventListener('click', closeMobileMenu);
}

function closeMobileMenu() {
  if (sidebar) sidebar.classList.remove('open');
  if (overlay) overlay.classList.add('hidden');
}

// ========== Cerrar sesión → volver al index ==========
const btnLogout = document.getElementById('btnLogout');
if (btnLogout) {
  btnLogout.addEventListener('click', () => {
    fetch('backend-php/public/api/me.php',{credentials:'same-origin'}).then(r=>r.json()).then(d=>fetch('backend-php/public/api/logout.php',{method:'POST',credentials:'same-origin',headers:{'X-CSRF-Token':d.csrf_token||''}})).finally(()=>{sessionStorage.clear();window.location.href='index.html';});
  });
}

// ============================================================
// ========== PROGRESO DE JORNADA DOCENTE ======================
// ============================================================
const horariosDocentesUNHEVAL = [
  { nombre: 'Prof. Carlos Mendoza', email: 'carlos.mendoza@unheval.edu.pe', curso: 'Matemática I - Sección A', inicio: '08:00', fin: '10:00' },
  { nombre: 'Dra. Ana Torres', email: 'ana.torres@unheval.edu.pe', curso: 'Programación I - Sección B', inicio: '09:00', fin: '11:30' },
  { nombre: 'Mg. Luis Ramírez', email: 'luis.ramirez@unheval.edu.pe', curso: 'Base de Datos', inicio: '10:30', fin: '13:00' },
  { nombre: 'Mg. Carmen Salazar', email: 'carmen.salazar@unheval.edu.pe', curso: 'Arquitectura de Software', inicio: '08:30', fin: '12:00' }
];

function minutosHoraDocente(h) {
  const [hh, mm] = h.split(':').map(Number);
  return hh * 60 + mm;
}

function renderProgresoJornadaDocente() {
  const emailActual = (sessionStorage.getItem('docenteEmail') || '').toLowerCase();
  const nombreActual = (sessionStorage.getItem('docenteNombre') || '').toLowerCase();
  const horario = horariosDocentesUNHEVAL.find(h =>
    h.email.toLowerCase() === emailActual || h.nombre.toLowerCase() === nombreActual
  ) || horariosDocentesUNHEVAL[0];

  const elBarra = document.getElementById('barraJornadaDocente');
  const elPct = document.getElementById('porcentajeJornadaDocente');
  const elEstado = document.getElementById('estadoJornadaDocente');
  const elInicio = document.getElementById('horaInicioJornadaDocente');
  const elFin = document.getElementById('horaFinJornadaDocente');
  const elDetalleInicio = document.getElementById('detalleIngresoJornadaDocente');
  const elDetalleFin = document.getElementById('detalleSalidaJornadaDocente');
  if (!elBarra) return;

  elInicio.textContent = horario.inicio;
  elFin.textContent = horario.fin;
  elDetalleInicio.textContent = `Ingreso: ${horario.inicio}`;
  elDetalleFin.textContent = `Salida: ${horario.fin}`;

  const ahora = new Date();
  const inicio = minutosHoraDocente(horario.inicio);
  const fin = minutosHoraDocente(horario.fin);
  let porcentaje = 0;
  let estado = 'Programado';
  let clasesEstado = 'bg-slate-100 text-slate-600';

  if (ahora.getDay() !== 6) {
    estado = 'Disponible el sábado';
  } else {
    const mins = ahora.getHours() * 60 + ahora.getMinutes() + ahora.getSeconds() / 60;
    if (mins <= inicio) {
      porcentaje = 0; estado = 'Próxima reunión';
    } else if (mins >= fin) {
      porcentaje = 100; estado = 'Horario completo'; clasesEstado = 'bg-green-100 text-green-800';
    } else {
      porcentaje = ((mins - inicio) / (fin - inicio)) * 100;
      estado = 'En horario'; clasesEstado = 'bg-blue-100 text-blue-800';
    }
  }

  porcentaje = Math.round(Math.max(0, Math.min(100, porcentaje)) * 10) / 10;
  elBarra.style.width = `${porcentaje}%`;
  elPct.textContent = `${porcentaje.toFixed(1)}%`;
  elEstado.className = `text-xs font-semibold px-3 py-1.5 rounded-full ${clasesEstado}`;
  elEstado.textContent = estado;
}

renderProgresoJornadaDocente();
setInterval(renderProgresoJornadaDocente, 1000);

// ============================================================
// ========== REGISTRO DE ASISTENCIA (DOCENTE) ================
// ============================================================

// Alumnos por curso (datos de ejemplo)
const alumnosPorCurso = {
  'Matematica I': [
    { codigo: '2021100521', nombre: 'Alexa Perez Rojas' },
    { codigo: '2021100522', nombre: 'Bryan Salazar Diaz' },
    { codigo: '2021100523', nombre: 'Carla Huaman Vega' }
  ],
  'Programacion': [
    { codigo: '2021100524', nombre: 'Diego Torres Leon' },
    { codigo: '2021100525', nombre: 'Estefany Rios Campos' },
    { codigo: '2021100526', nombre: 'Franco Meza Ponce' }
  ]
};

const estados = [
  { key: 'asistio', label: 'Asistió' },
  { key: 'falto', label: 'Falto' },
  { key: 'ausente', label: 'Ausente' },
  { key: 'justificado', label: 'Justificado' }
];

const selCurso = document.getElementById('selCurso');
const fechaAsistencia = document.getElementById('fechaAsistencia');
const tablaAsistencia = document.getElementById('tablaAsistencia');
const btnGuardarAsistencia = document.getElementById('btnGuardarAsistencia');
const guardadoMsg = document.getElementById('guardadoMsg');

// Fecha por defecto: hoy
if (fechaAsistencia) {
  const hoy = new Date();
  const yyyy = hoy.getFullYear();
  const mm = String(hoy.getMonth() + 1).padStart(2, '0');
  const dd = String(hoy.getDate()).padStart(2, '0');
  fechaAsistencia.value = `${yyyy}-${mm}-${dd}`;
}

function claveAsistencia() {
  const curso = selCurso ? selCurso.value : 'Matematica I';
  const fecha = fechaAsistencia ? fechaAsistencia.value : '';
  return `asistencia_${curso}_${fecha}`;
}

function cargarAsistenciaGuardada() {
  try {
    const data = localStorage.getItem(claveAsistencia());
    return data ? JSON.parse(data) : {};
  } catch (e) {
    return {};
  }
}

function renderTablaAsistencia() {
  if (!tablaAsistencia || !selCurso) return;

  const curso = selCurso.value;
  const alumnos = alumnosPorCurso[curso] || [];
  const guardado = cargarAsistenciaGuardada();

  tablaAsistencia.innerHTML = '';

  alumnos.forEach(alumno => {
    const estadoActual = guardado[alumno.codigo] || null;

    const tr = document.createElement('tr');

    const tdNombre = document.createElement('td');
    tdNombre.className = 'py-3 pr-4 font-medium text-[#1B5E20]';
    tdNombre.textContent = alumno.nombre;

    const tdCodigo = document.createElement('td');
    tdCodigo.className = 'py-3 pr-4 text-slate-500';
    tdCodigo.textContent = alumno.codigo;

    const tdEstado = document.createElement('td');
    tdEstado.className = 'py-3';

    const wrap = document.createElement('div');
    wrap.className = 'flex flex-wrap gap-2';

    estados.forEach(estado => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = estado.label;
      btn.className = 'att-btn' + (estadoActual === estado.key ? ` active-${estado.key}` : '');
      btn.dataset.codigo = alumno.codigo;
      btn.dataset.estado = estado.key;

      btn.addEventListener('click', () => {
        wrap.querySelectorAll('.att-btn').forEach(b => {
          b.className = 'att-btn';
        });
        btn.className = `att-btn active-${estado.key}`;
        actualizarContadores();
      });

      wrap.appendChild(btn);
    });

    tdEstado.appendChild(wrap);
    tr.appendChild(tdNombre);
    tr.appendChild(tdCodigo);
    tr.appendChild(tdEstado);
    tablaAsistencia.appendChild(tr);
  });

  if (guardadoMsg) guardadoMsg.classList.add('hidden');
  actualizarContadores();
}

function actualizarContadores() {
  const contadores = { asistio: 0, falto: 0, ausente: 0, justificado: 0 };

  tablaAsistencia.querySelectorAll('tr').forEach(tr => {
    estados.forEach(estado => {
      const btnActivo = tr.querySelector(`.att-btn.active-${estado.key}`);
      if (btnActivo) contadores[estado.key]++;
    });
  });

  setText('countAsistio', contadores.asistio);
  setText('countFalto', contadores.falto);
  setText('countAusente', contadores.ausente);
  setText('countJustificado', contadores.justificado);
}

if (selCurso) selCurso.addEventListener('change', renderTablaAsistencia);
if (fechaAsistencia) fechaAsistencia.addEventListener('change', renderTablaAsistencia);

if (btnGuardarAsistencia) {
  btnGuardarAsistencia.addEventListener('click', () => {
    const registro = {};

    tablaAsistencia.querySelectorAll('tr').forEach(tr => {
      const btnActivo = tr.querySelector('.att-btn[class*="active-"]');
      if (btnActivo) {
        registro[btnActivo.dataset.codigo] = btnActivo.dataset.estado;
      }
    });

    try {
      localStorage.setItem(claveAsistencia(), JSON.stringify(registro));
    } catch (e) {
      // localStorage no disponible; se ignora en modo demo
    }

    if (guardadoMsg) {
      guardadoMsg.classList.remove('hidden');
      setTimeout(() => guardadoMsg.classList.add('hidden'), 3000);
    }
  });
}

// Si la sección de asistencia ya está activa al cargar, renderizar
if (document.getElementById('section-asistencia')?.classList.contains('active')) {
  renderTablaAsistencia();
}

// ============================================================
// ========== MIS CLASES (CREAR ENLACE DE REUNIÓN) =============
// ============================================================

// Cursos que dicta el docente (datos de ejemplo)
const cursosDocente = [
  { id: 'Matematica I', nombre: 'Matemática I', horario: 'Lunes y Miércoles', alumnos: 3 },
  { id: 'Programacion', nombre: 'Programación', horario: 'Martes y Jueves', alumnos: 3 }
];

const listaClasesDocente = document.getElementById('listaClasesDocente');

function fechaHoyISO() {
  const hoy = new Date();
  const yyyy = hoy.getFullYear();
  const mm = String(hoy.getMonth() + 1).padStart(2, '0');
  const dd = String(hoy.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function fechaHoyBonita() {
  const opcionesCorta = { weekday: 'long', day: 'numeric', month: 'long' };
  const texto = new Date().toLocaleDateString('es-PE', opcionesCorta);
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function claveClase(cursoId) {
  return `clase_link::${email}::${cursoId}::${fechaHoyISO()}`;
}

function getClaseGuardada(cursoId) {
  try {
    const data = localStorage.getItem(claveClase(cursoId));
    return data ? JSON.parse(data) : null;
  } catch (e) {
    return null;
  }
}

function guardarClase(cursoId, hora, link) {
  const registro = { hora, link, fecha: fechaHoyISO(), creado: new Date().toISOString() };
  try {
    localStorage.setItem(claveClase(cursoId), JSON.stringify(registro));
  } catch (e) {
    // localStorage no disponible; se ignora en modo demo
  }
}

function eliminarClase(cursoId) {
  try {
    localStorage.removeItem(claveClase(cursoId));
  } catch (e) {}
}

function horaBonita(hora24) {
  if (!hora24) return '';
  const [h, m] = hora24.split(':').map(Number);
  const periodo = h >= 12 ? 'p. m.' : 'a. m.';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${periodo}`;
}

function esLinkValido(valor) {
  try {
    const url = new URL(valor.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (e) {
    return false;
  }
}

function renderMisClases() {
  if (!listaClasesDocente) return;
  listaClasesDocente.innerHTML = '';

  cursosDocente.forEach(curso => {
    const clase = getClaseGuardada(curso.id);
    const card = document.createElement('div');
    card.className = 'border border-slate-200 rounded-xl p-4 hover:border-[#2E7D32]/30 transition-colors';

    const cabecera = document.createElement('div');
    cabecera.className = 'flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-1';
    cabecera.innerHTML = `
      <div>
        <h4 class="font-semibold text-[#1B5E20]">${curso.nombre}</h4>
        <p class="text-sm text-slate-500">${curso.horario} · ${curso.alumnos} alumnos</p>
      </div>
    `;
    card.appendChild(cabecera);

    if (clase && clase.link) {
      // ===== Bloque morado con el link ya creado =====
      const bloque = document.createElement('div');
      bloque.className = 'clase-link-block p-4 mt-3';
      bloque.innerHTML = `
        <div class="flex items-start justify-between gap-3 relative">
          <div class="flex-1 min-w-0">
            <p class="text-[11px] uppercase tracking-wide text-white/70 font-semibold mb-1">
              <i class="fa-solid fa-video mr-1"></i> Clase virtual creada
            </p>
            <p class="text-sm text-white/90 mb-2">
              <i class="fa-solid fa-calendar-day mr-1"></i> ${fechaHoyBonita()}
              &nbsp;·&nbsp;
              <i class="fa-solid fa-clock mr-1"></i> ${horaBonita(clase.hora)}
            </p>
            <p class="clase-link-url text-xs text-white/95 px-3 py-2 mb-3 truncate" title="${clase.link}">
              ${clase.link}
            </p>
            <div class="flex flex-wrap items-center gap-2">
              <a href="${clase.link}" target="_blank" rel="noopener noreferrer"
                 class="bg-white text-[#4B53BC] font-semibold px-4 py-2 rounded-xl text-sm flex items-center gap-2 hover:bg-white/90 transition-colors">
                <i class="fa-brands fa-microsoft"></i> Dictar en Teams
              </a>
              <button type="button" data-accion="editar" data-curso="${curso.id}"
                      class="clase-link-icon-btn" title="Editar">
                <i class="fa-solid fa-pen text-xs"></i>
              </button>
              <button type="button" data-accion="eliminar" data-curso="${curso.id}"
                      class="clase-link-icon-btn" title="Eliminar">
                <i class="fa-solid fa-trash text-xs"></i>
              </button>
            </div>
          </div>
        </div>
      `;
      card.appendChild(bloque);
    } else {
      // ===== Formulario para crear la clase =====
      const form = document.createElement('form');
      form.className = 'crear-clase-form mt-3 bg-[#F6FAF6] border border-slate-200 rounded-xl p-4';
      form.dataset.curso = curso.id;
      form.innerHTML = `
        <div class="grid sm:grid-cols-2 gap-3 mb-3">
          <div>
            <label class="block text-xs font-medium text-slate-500 mb-1">Fecha (automática)</label>
            <input type="text" value="${fechaHoyBonita()}" disabled
                   class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-500 bg-slate-100 cursor-not-allowed">
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-500 mb-1">Hora <span class="text-red-500">*</span></label>
            <input type="time" required name="hora"
                   class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-[#1B5E20] focus:outline-none focus:border-[#2E7D32]">
          </div>
        </div>
        <div class="mb-3">
          <label class="block text-xs font-medium text-slate-500 mb-1">Link de tu reunión de Teams <span class="text-red-500">*</span></label>
          <input type="url" required name="link" placeholder="https://teams.microsoft.com/l/meetup-join/..."
                 class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-[#1B5E20] focus:outline-none focus:border-[#2E7D32]">
          <p class="error-link hidden text-xs text-red-500 mt-1">Ingresa un link válido (debe empezar con http:// o https://).</p>
        </div>
        <button type="submit" class="teams-link text-white px-4 py-2 rounded-xl text-sm flex items-center gap-2">
          <i class="fa-solid fa-video"></i> Crear clase y publicar enlace
        </button>
      `;

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const hora = form.querySelector('[name="hora"]').value;
        const link = form.querySelector('[name="link"]').value.trim();
        const errorMsg = form.querySelector('.error-link');

        if (!esLinkValido(link)) {
          errorMsg.classList.remove('hidden');
          return;
        }
        errorMsg.classList.add('hidden');

        guardarClase(curso.id, hora, link);
        renderMisClases();
      });

      card.appendChild(form);
    }

    listaClasesDocente.appendChild(card);
  });

  // Delegación de eventos para editar/eliminar
  listaClasesDocente.querySelectorAll('[data-accion]').forEach(btn => {
    btn.addEventListener('click', () => {
      const cursoId = btn.dataset.curso;
      if (btn.dataset.accion === 'eliminar') {
        eliminarClase(cursoId);
        renderMisClases();
      } else if (btn.dataset.accion === 'editar') {
        eliminarClase(cursoId);
        renderMisClases();
      }
    });
  });
}

// Si la sección de clases ya está activa al cargar, renderizar
if (document.getElementById('section-clases')?.classList.contains('active')) {
  renderMisClases();
}
