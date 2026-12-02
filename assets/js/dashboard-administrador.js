/* =====================================================
   UNHEVAL - Portal de Administración
   dashboard-administrador.js
   ===================================================== */

document.documentElement.style.visibility = 'hidden';
(async () => {
  try { const r=await fetch('backend-php/public/api/me.php',{credentials:'same-origin'}); const d=await r.json();
    if(!r.ok || !d.authenticated || d.user?.role !== 'administradora') throw new Error('No autorizado');
    sessionStorage.setItem('auth','true'); sessionStorage.setItem('rol','administradora');
    sessionStorage.setItem('adminNombre',d.user.name); sessionStorage.setItem('adminEmail',d.user.email);
    document.documentElement.style.visibility='visible';
  } catch (_) { window.location.replace('index.html'); }
})();

document.addEventListener('DOMContentLoaded', () => {

  // ====================== ELEMENTOS ======================
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');
  const btnMenuMobile = document.getElementById('btnMenuMobile');
  const pageTitle = document.getElementById('pageTitle');
  const fechaActual = document.getElementById('fechaActual');
  const btnAcademico = document.getElementById('btnAcademico');
  const submenuAcademico = document.getElementById('submenuAcademico');
  const iconAcademico = document.getElementById('iconAcademico');
  const btnLogout = document.getElementById('btnLogout');
  const adminNombre = sessionStorage.getItem('adminNombre') || 'Administradora';
  const adminEmail = sessionStorage.getItem('adminEmail') || 'admin@unheval.edu.pe';
  const adminNombreEl = document.getElementById('nombreDocente');
  const adminEmailEl = document.getElementById('emailDocente');
  const saludoNombreEl = document.getElementById('saludoNombre');
  const perfilAdminNombre = document.getElementById('perfilAdminNombre');
  const perfilAdminEmail = document.getElementById('perfilAdminEmail');
  if (adminNombreEl) adminNombreEl.textContent = adminNombre;
  if (adminEmailEl) adminEmailEl.textContent = adminEmail;
  if (saludoNombreEl) saludoNombreEl.textContent = adminNombre;
  if (perfilAdminNombre) perfilAdminNombre.textContent = adminNombre;
  if (perfilAdminEmail) perfilAdminEmail.textContent = adminEmail;

  // Secciones
  const sections = document.querySelectorAll('.content-section');
  const menuItems = document.querySelectorAll('[data-section]');

  // Elementos del reloj de monitoreo: se declaran antes de usarlos.
  const horaActualMonitoreo = document.getElementById('horaActualMonitoreo');
  const fechaMonitoreo = document.getElementById('fechaMonitoreo');

  // ====================== FECHA Y HORA ======================
  function actualizarFechaHora() {
    const ahora = new Date();
    const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    
    if (fechaActual) {
      fechaActual.textContent = ahora.toLocaleDateString('es-PE', opciones);
    }
    
    if (horaActualMonitoreo) {
      horaActualMonitoreo.textContent = ahora.toLocaleTimeString('es-PE', {
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  }
  
  actualizarFechaHora();
  setInterval(actualizarFechaHora, 30000);

  // ====================== NAVEGACIÓN DE SECCIONES ======================
  function mostrarSeccion(id) {
    sections.forEach(sec => sec.classList.remove('active'));
    
    const target = document.getElementById(`section-${id}`);
    if (target) {
      target.classList.add('active');
    }

    // Títulos actualizados (incluye anuncios)
    const titulos = {
      inicio: 'Inicio',
      perfil: 'Mi Perfil',
      clases: 'Mis Clases',
      asistencia: 'Registrar Asistencia',
      monitoreo: 'Docentes',
      anuncios: 'Anuncios y Notificaciones',
      libros: 'Libros Virtuales'
    };
    
    if (pageTitle) {
      pageTitle.textContent = titulos[id] || 'Inicio';
    }

    // Marcar menú activo
    document.querySelectorAll('.menu-item').forEach(item => {
      item.classList.remove('active');
    });
    
    const activeItem = document.querySelector(`[data-section="${id}"]`);
    if (activeItem) {
      activeItem.classList.add('active');
    }

    // Cerrar menú móvil
    if (window.innerWidth < 900) {
      sidebar?.classList.remove('open');
      overlay?.classList.add('hidden');
      btnMenuMobile?.setAttribute('aria-expanded', 'false');
    }
  }

  menuItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const section = item.getAttribute('data-section');
      if (section) {
        mostrarSeccion(section);
      }
    });
  });

  // ====================== SUBMENÚ ACADÉMICO ======================
  if (btnAcademico && submenuAcademico && iconAcademico) {
    btnAcademico.addEventListener('click', () => {
      submenuAcademico.classList.toggle('open');
      iconAcademico.classList.toggle('rotate-180');
    });
  }

  // ====================== MENÚ MÓVIL ======================
  // ====================== MENÚ MÓVIL ROBUSTO ======================
  // En pantallas pequeñas el sidebar usa exclusivamente la clase "open".
  // Esto evita conflictos con las utilidades de Tailwind (-translate-x-full).
  function abrirMenuMovil() {
    if (!sidebar || window.innerWidth >= 900) return;
    sidebar.classList.add('open');
    overlay?.classList.remove('hidden');
    btnMenuMobile?.setAttribute('aria-expanded', 'true');
  }

  function cerrarMenuMovil() {
    if (!sidebar) return;
    sidebar.classList.remove('open');
    overlay?.classList.add('hidden');
    btnMenuMobile?.setAttribute('aria-expanded', 'false');
  }

  if (btnMenuMobile) {
    btnMenuMobile.setAttribute('aria-expanded', 'false');
    btnMenuMobile.setAttribute('aria-controls', 'sidebar');
    btnMenuMobile.addEventListener('click', () => {
      if (sidebar.classList.contains('open')) {
        cerrarMenuMovil();
      } else {
        abrirMenuMovil();
      }
    });
  }

  if (overlay) {
    overlay.addEventListener('click', cerrarMenuMovil);
  }

  // Al cambiar el tamaño de la ventana (incluido al abrir/cerrar DevTools),
  // dejamos el estado coherente con el breakpoint.
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 900) {
      sidebar?.classList.remove('open');
      overlay?.classList.add('hidden');
      btnMenuMobile?.setAttribute('aria-expanded', 'false');
    }
  });

  // ====================== LOGOUT (CORREGIDO) ======================
  if (btnLogout) {
    btnLogout.addEventListener('click', () => {
      if (confirm('¿Deseas cerrar sesión?')) {
        fetch('backend-php/public/api/me.php',{credentials:'same-origin'}).then(r=>r.json()).then(d=>fetch('backend-php/public/api/logout.php',{method:'POST',credentials:'same-origin',headers:{'X-CSRF-Token':d.csrf_token||''}})).finally(()=>{localStorage.clear();sessionStorage.clear();window.location.href='index.html';});
      }
    });
  }

  // ====================== MONITOREO DE DOCENTES ======================
  // Jornada semanal: SÁBADOS. Cada docente tiene su propio horario.
  // La barra se calcula entre la hora de inicio y la hora de término asignadas.
  const listaDocentesMonitoreo = document.getElementById('listaDocentesMonitoreo');
  const countDocentesEnClase = document.getElementById('countDocentesEnClase');
  const countDocentesParcial = document.getElementById('countDocentesParcial');
  const countDocentesCompletos = document.getElementById('countDocentesCompletos');
  const countDocentesTotal = document.getElementById('countDocentesTotal');
  const btnFinalizarClasePdf = document.getElementById('btnFinalizarClasePdf');
  const btnActualizarMonitoreo = document.getElementById('btnActualizarMonitoreo');
  const btnGuardarMonitoreo = document.getElementById('btnGuardarMonitoreo');
  const msgGuardadoMonitoreo = document.getElementById('msgGuardadoMonitoreo');
  // Ejemplo de docentes/reuniones asignadas. Los horarios son independientes.
  // En producción, estos datos deben venir de la base de datos.
  const docentesBase = [
    {
      id: 1, nombre: 'Prof. Carlos Mendoza', email: 'carlos.mendoza@unheval.edu.pe',
      curso: 'Matemática I - Sección A', iniciales: 'CM',
      dia: 6, horaInicio: '08:00', horaFin: '10:00'
    },
    {
      id: 2, nombre: 'Dra. Ana Torres', email: 'ana.torres@unheval.edu.pe',
      curso: 'Programación I - Sección B', iniciales: 'AT',
      dia: 6, horaInicio: '09:00', horaFin: '11:30'
    },
    {
      id: 3, nombre: 'Mg. Luis Ramírez', email: 'luis.ramirez@unheval.edu.pe',
      curso: 'Base de Datos', iniciales: 'LR',
      dia: 6, horaInicio: '10:30', horaFin: '13:00'
    },
    {
      id: 4, nombre: 'Mg. Carmen Salazar', email: 'carmen.salazar@unheval.edu.pe',
      curso: 'Arquitectura de Software', iniciales: 'CS',
      dia: 6, horaInicio: '08:30', horaFin: '12:00'
    }
  ];

  function fechaLocalISO(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function proximoSabado(date = new Date()) {
    const d = new Date(date);
    const dias = (6 - d.getDay() + 7) % 7;
    if (dias === 0) return d;
    d.setDate(d.getDate() + dias);
    return d;
  }

  function esSabadoFecha(valor) {
    if (!valor) return false;
    const [y,m,d] = valor.split('-').map(Number);
    return new Date(y, m - 1, d).getDay() === 6;
  }

  if (fechaMonitoreo && !fechaMonitoreo.value) {
    fechaMonitoreo.value = fechaLocalISO(new Date());
    if (!esSabadoFecha(fechaMonitoreo.value)) {
      fechaMonitoreo.value = fechaLocalISO(proximoSabado(new Date()));
    }
  }

  if (fechaMonitoreo) {
    fechaMonitoreo.addEventListener('change', () => {
      if (!esSabadoFecha(fechaMonitoreo.value)) {
        alert('El monitoreo de docentes corresponde únicamente a los sábados.');
        fechaMonitoreo.value = fechaLocalISO(proximoSabado(new Date()));
      }
      renderDocentesMonitoreo();
    });
  }

  function minutosDeHora(hora) {
    const [h, m] = hora.split(':').map(Number);
    return h * 60 + m;
  }

  function horaActualMinutos() {
    const ahora = new Date();
    return ahora.getHours() * 60 + ahora.getMinutes() + ahora.getSeconds() / 60;
  }

  function minutosFecha(valor) {
    const [h, m] = valor.split(':').map(Number);
    return h * 60 + m;
  }

  function cargarDocentesMonitoreo() {
    let guardados = {};
    try { guardados = JSON.parse(localStorage.getItem('seguimientoDocentesUNHEVAL') || '{}'); } catch (_) {}
    return docentesBase.map(base => ({
      ...base,
      ...(guardados[base.id] || {})
    }));
  }

  let docentesMonitoreo = cargarDocentesMonitoreo();

  function fechaSeleccionadaEsHoy() {
    return fechaMonitoreo?.value === fechaLocalISO(new Date());
  }

  function porcentajeDocente(docente) {
    const inicio = minutosDeHora(docente.horaInicio);
    const fin = minutosDeHora(docente.horaFin);
    const duracion = Math.max(1, fin - inicio);

    // Si existe una salida anticipada registrada, la barra queda congelada.
    if (docente.horaSalida) {
      const salida = minutosDeHora(docente.horaSalida);
      return Math.round(Math.min(100, Math.max(0, ((salida - inicio) / duracion) * 100)) * 10) / 10;
    }

    // El progreso corre automáticamente solo el sábado y solo para la fecha de hoy.
    if (!fechaSeleccionadaEsHoy() || new Date().getDay() !== 6) {
      return docente.porcentajeCongelado ?? 0;
    }

    const ahora = horaActualMinutos();
    if (ahora <= inicio) return 0;
    if (ahora >= fin) return 100;

    return Math.round((((ahora - inicio) / duracion) * 100) * 10) / 10;
  }

  function horasTrabajadasDocente(docente) {
    const porcentaje = porcentajeDocente(docente);
    const duracion = minutosDeHora(docente.horaFin) - minutosDeHora(docente.horaInicio);
    return Math.round((duracion * porcentaje / 100 / 60) * 100) / 100;
  }

  function estadoDocente(docente) {
    const porcentaje = porcentajeDocente(docente);
    const inicio = minutosDeHora(docente.horaInicio);
    const fin = minutosDeHora(docente.horaFin);
    const ahora = horaActualMinutos();

    if (docente.horaSalida) {
      if (minutosDeHora(docente.horaSalida) < fin) {
        return { texto: 'No completó su horario', clase: 'bg-amber-100 text-amber-800', icono: 'fa-person-walking-arrow-right' };
      }
      return { texto: 'Horario completo', clase: 'bg-green-100 text-green-800', icono: 'fa-circle-check' };
    }

    if (!fechaSeleccionadaEsHoy() || new Date().getDay() !== 6) {
      return { texto: 'Programado', clase: 'bg-slate-100 text-slate-600', icono: 'fa-calendar-day' };
    }

    if (ahora < inicio) return { texto: 'Próxima reunión', clase: 'bg-slate-100 text-slate-600', icono: 'fa-clock' };
    if (ahora >= fin || porcentaje >= 100) return { texto: 'Horario completo', clase: 'bg-green-100 text-green-800', icono: 'fa-circle-check' };
    return { texto: 'En horario', clase: 'bg-blue-100 text-blue-800', icono: 'fa-circle-play' };
  }

  function guardarSeguimiento(mostrarMensaje = true) {
    const data = {};
    docentesMonitoreo.forEach(d => { data[d.id] = d; });
    localStorage.setItem('seguimientoDocentesUNHEVAL', JSON.stringify(data));
    localStorage.setItem('seguimientoDocentesFecha', fechaMonitoreo?.value || fechaLocalISO());
    if (mostrarMensaje && msgGuardadoMonitoreo) {
      msgGuardadoMonitoreo.classList.remove('hidden');
      setTimeout(() => msgGuardadoMonitoreo.classList.add('hidden'), 3000);
    }
  }

  function mostrarToast(texto, color = '#1B5E20') {
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-6 right-6 text-white px-5 py-3 rounded-xl shadow-lg text-sm z-50 flex items-center gap-2';
    toast.style.background = color;
    toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${texto}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  }

  function renderDocentesMonitoreo() {
    if (!listaDocentesMonitoreo) return;

    const fechaEsSabado = esSabadoFecha(fechaMonitoreo?.value);
    if (!fechaEsSabado) {
      listaDocentesMonitoreo.innerHTML = `
        <div class="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center text-amber-800">
          <i class="fa-solid fa-calendar-xmark text-3xl mb-3"></i>
          <p class="font-bold">El monitoreo de docentes funciona los sábados.</p>
          <p class="text-sm mt-1">Selecciona una fecha sábado para ver las reuniones asignadas.</p>
        </div>`;
      actualizarContadoresDocentes();
      return;
    }

    listaDocentesMonitoreo.innerHTML = docentesMonitoreo.map(docente => {
      const porcentaje = porcentajeDocente(docente);
      const horas = horasTrabajadasDocente(docente);
      const estado = estadoDocente(docente);
      const ancho = Math.max(0, Math.min(100, porcentaje));
      const salida = docente.horaSalida || (porcentaje >= 100 ? docente.horaFin : '—');
      const duracionMin = minutosDeHora(docente.horaFin) - minutosDeHora(docente.horaInicio);
      const puedeRegistrarSalida = fechaSeleccionadaEsHoy() && new Date().getDay() === 6 &&
        !docente.horaSalida && porcentaje > 0 && porcentaje < 100;

      return `
        <article class="rounded-2xl border border-slate-200 bg-slate-50 p-5 hover:shadow-sm transition-shadow">
          <div class="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div class="flex items-center gap-3 min-w-0 xl:w-[31%]">
              <div class="w-12 h-12 shrink-0 rounded-full bg-[#D4A017] flex items-center justify-center text-[#1B5E20] font-bold">${docente.iniciales}</div>
              <div class="min-w-0">
                <p class="font-bold text-[#1B5E20] truncate">${docente.nombre}</p>
                <p class="text-xs text-slate-500 truncate">${docente.email}</p>
                <p class="text-sm text-slate-600 mt-1">${docente.curso}</p>
              </div>
            </div>

            <div class="xl:w-[19%]">
              <p class="text-[11px] uppercase tracking-wide text-slate-400 font-semibold">Reunión asignada</p>
              <p class="font-bold text-slate-700">${docente.horaInicio} — ${docente.horaFin}</p>
              <p class="text-xs text-slate-500">${Math.floor(duracionMin/60)} h ${duracionMin%60 ? (duracionMin%60)+' min' : ''} · Sábado</p>
            </div>

            <div class="xl:w-[34%]">
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-xs font-semibold text-slate-600">${docente.horaInicio}</span>
                <span class="text-sm font-extrabold text-[#1B5E20]">${porcentaje.toFixed(1)}%</span>
                <span class="text-xs font-semibold text-slate-600">${docente.horaFin}</span>
              </div>
              <div class="h-5 w-full rounded-full bg-slate-200 overflow-hidden border border-slate-300/70">
                <div class="h-full rounded-full transition-all duration-700 bg-gradient-to-r from-[#1E88C7] via-[#2E7D32] to-[#1B5E20]" style="width:${ancho}%"></div>
              </div>
              <div class="flex justify-between mt-1 text-[11px] text-slate-500">
                <span>Inicio: ${docente.horaInicio}</span>
                <span>${horas.toFixed(2)} h realizadas</span>
                <span>Salida: ${salida}</span>
              </div>
            </div>

            <div class="xl:w-[16%] flex flex-col items-start xl:items-end gap-2">
              <span class="text-xs font-semibold px-3 py-1.5 rounded-full ${estado.clase}">
                <i class="fa-solid ${estado.icono} mr-1"></i>${estado.texto}
              </span>
              ${puedeRegistrarSalida ? `<button data-salida-id="${docente.id}" class="btn-registrar-salida bg-[#E65100] hover:bg-[#BF360C] text-white px-3 py-2 rounded-lg text-xs font-semibold"><i class="fa-solid fa-right-from-bracket mr-1"></i>Registrar salida reportada</button>` : ''}
            </div>
          </div>
        </article>`;
    }).join('');

    document.querySelectorAll('.btn-registrar-salida').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.salidaId);
        const docente = docentesMonitoreo.find(d => d.id === id);
        if (!docente) return;
        const ahora = new Date();
        const salida = ahora.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false });
        docente.horaSalida = salida;
        docente.porcentajeCongelado = porcentajeDocente(docente);
        guardarSeguimiento(false);
        renderDocentesMonitoreo();
        mostrarToast(`${docente.nombre}: salida reportada a las ${salida}. El porcentaje quedó congelado.`, '#E65100');
      });
    });

    actualizarContadoresDocentes();
  }

  function actualizarContadoresDocentes() {
    const total = docentesMonitoreo.length;
    const enClase = docentesMonitoreo.filter(d => estadoDocente(d).texto === 'En horario').length;
    const completos = docentesMonitoreo.filter(d => estadoDocente(d).texto === 'Horario completo').length;
    const parciales = docentesMonitoreo.filter(d => estadoDocente(d).texto === 'No completó su horario').length;

    if (countDocentesTotal) countDocentesTotal.textContent = total;
    if (countDocentesEnClase) countDocentesEnClase.textContent = enClase;
    if (countDocentesCompletos) countDocentesCompletos.textContent = completos;
    if (countDocentesParcial) countDocentesParcial.textContent = parciales;
  }

  function actualizarMonitoreo() {
    if (!btnActualizarMonitoreo) return;
    btnActualizarMonitoreo.disabled = true;
    btnActualizarMonitoreo.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Actualizando...';
    setTimeout(() => {
      docentesMonitoreo = cargarDocentesMonitoreo();
      renderDocentesMonitoreo();
      btnActualizarMonitoreo.disabled = false;
      btnActualizarMonitoreo.innerHTML = '<i class="fa-solid fa-rotate"></i> Actualizar ahora';
      mostrarToast('Monitoreo de docentes actualizado.');
    }, 400);
  }

  function descargarReporteDocentesPDF() {
    if (!window.jspdf?.jsPDF) {
      alert('No se pudo cargar el generador de PDF. Revisa tu conexión a Internet.');
      return;
    }

    const fecha = fechaMonitoreo?.value || fechaLocalISO();
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('UNHEVAL - Reporte de monitoreo de docentes', 14, 18);
    doc.setFontSize(10);
    doc.text(`Fecha: ${fecha} | Jornada: sábado`, 14, 27);
    doc.text('Cada docente posee un horario de reunión independiente.', 14, 33);

    let y = 45;
    docentesMonitoreo.forEach((d, index) => {
      const porcentaje = porcentajeDocente(d);
      const horas = horasTrabajadasDocente(d);
      const estado = estadoDocente(d).texto;
      if (y > 250) { doc.addPage(); y = 20; }

      doc.setFont(undefined, 'bold');
      doc.setFontSize(12);
      doc.text(`${index + 1}. ${d.nombre}`, 14, y);
      y += 6;
      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      doc.text(`Curso: ${d.curso}`, 18, y); y += 5;
      doc.text(`Reunión: sábado ${d.horaInicio} - ${d.horaFin}`, 18, y); y += 5;
      doc.text(`Ingreso: ${d.horaInicio} | Salida: ${d.horaSalida || (porcentaje >= 100 ? d.horaFin : 'En horario')}`, 18, y); y += 5;
      doc.text(`Permanencia: ${horas.toFixed(2)} h de ${((minutosDeHora(d.horaFin)-minutosDeHora(d.horaInicio))/60).toFixed(2)} h | Porcentaje: ${porcentaje.toFixed(1)}%`, 18, y); y += 5;
      doc.text(`Estado: ${estado}`, 18, y); y += 6;

      const xBar = 18, yBar = y, wBar = 165, hBar = 6;
      doc.setFillColor(225, 231, 235);
      doc.roundedRect(xBar, yBar, wBar, hBar, 2, 2, 'F');
      doc.setFillColor(porcentaje >= 100 ? 46 : 30, porcentaje >= 100 ? 125 : 136, porcentaje >= 100 ? 50 : 199);
      doc.roundedRect(xBar, yBar, wBar * porcentaje / 100, hBar, 2, 2, 'F');
      doc.setDrawColor(190, 198, 202);
      doc.roundedRect(xBar, yBar, wBar, hBar, 2, 2, 'S');
      y += 13;
    });

    const completos = docentesMonitoreo.filter(d => porcentajeDocente(d) >= 100).length;
    const parciales = docentesMonitoreo.filter(d => estadoDocente(d).texto === 'No completó su horario').length;
    doc.setFont(undefined, 'bold');
    doc.setFontSize(10);
    doc.text(`Docentes: ${docentesMonitoreo.length} | Completaron: ${completos} | No completaron: ${parciales}`, 14, y + 4);
    doc.save(`UNHEVAL_${fecha}_monitoreo_docentes.pdf`);
    guardarSeguimiento(false);
    mostrarToast('PDF de monitoreo docente generado.', '#7B1FA2');
  }

  if (btnActualizarMonitoreo) btnActualizarMonitoreo.addEventListener('click', actualizarMonitoreo);
  if (btnGuardarMonitoreo) btnGuardarMonitoreo.addEventListener('click', () => guardarSeguimiento(true));
  if (btnFinalizarClasePdf) btnFinalizarClasePdf.addEventListener('click', descargarReporteDocentesPDF);

  renderDocentesMonitoreo();

  // Actualiza las barras en vivo cada segundo, sin que la administradora entre a Teams.
  setInterval(() => {
    if (document.getElementById('section-monitoreo')?.classList.contains('active')) {
      renderDocentesMonitoreo();
    }
    actualizarFechaHora();
  }, 1000);

  // ====================== ANUNCIOS Y NOTIFICACIONES ======================
  const anuncioTitulo = document.getElementById('anuncioTitulo');
  const anuncioMensaje = document.getElementById('anuncioMensaje');
  const anuncioDestinatarios = document.getElementById('anuncioDestinatarios');
  const anuncioImagen = document.getElementById('anuncioImagen');
  const nombreImagen = document.getElementById('nombreImagen');
  const previewImagen = document.getElementById('previewImagen');
  const imgPreview = document.getElementById('imgPreview');
  const btnEnviarAnuncio = document.getElementById('btnEnviarAnuncio');
  const btnLimpiarAnuncio = document.getElementById('btnLimpiarAnuncio');
  const listaAnuncios = document.getElementById('listaAnuncios');

  let imagenBase64 = null;
  let anuncios = JSON.parse(localStorage.getItem('anunciosUNHEVAL') || '[]');

  // Vista previa de imagen
  if (anuncioImagen) {
    anuncioImagen.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        if (file.size > 3 * 1024 * 1024) {
          alert('La imagen no debe superar los 3 MB');
          anuncioImagen.value = '';
          return;
        }
        
        nombreImagen.textContent = file.name;
        
        const reader = new FileReader();
        reader.onload = (ev) => {
          imagenBase64 = ev.target.result;
          if (imgPreview) imgPreview.src = imagenBase64;
          if (previewImagen) previewImagen.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Limpiar formulario
  function limpiarFormularioAnuncio() {
    if (anuncioTitulo) anuncioTitulo.value = '';
    if (anuncioMensaje) anuncioMensaje.value = '';
    if (anuncioDestinatarios) anuncioDestinatarios.value = 'todos';
    if (anuncioImagen) anuncioImagen.value = '';
    if (nombreImagen) nombreImagen.textContent = 'Ninguna imagen seleccionada';
    if (previewImagen) previewImagen.classList.add('hidden');
    imagenBase64 = null;
  }

  if (btnLimpiarAnuncio) {
    btnLimpiarAnuncio.addEventListener('click', limpiarFormularioAnuncio);
  }

  // Renderizar lista de anuncios
  function renderAnuncios() {
    if (!listaAnuncios) return;

    if (anuncios.length === 0) {
      listaAnuncios.innerHTML = `
        <div class="text-center py-10 text-slate-400 text-sm">
          <i class="fa-regular fa-bell text-3xl mb-3 block"></i>
          Aún no has enviado ningún anuncio
        </div>`;
      return;
    }

    listaAnuncios.innerHTML = anuncios.map((a, index) => `
      <div class="border border-slate-200 rounded-2xl p-5 hover:shadow-md transition-shadow">
        <div class="flex items-start justify-between gap-4">
          <div class="flex-1">
            <div class="flex items-center gap-2 mb-1">
              <h5 class="font-bold text-[#1B5E20]">${a.titulo}</h5>
              <span class="text-[10px] font-medium px-2 py-0.5 rounded-full ${
                a.destinatarios === 'todos' ? 'bg-blue-100 text-blue-700' :
                a.destinatarios === 'alumnos' ? 'bg-green-100 text-green-700' :
                'bg-purple-100 text-purple-700'
              }">
                ${a.destinatarios === 'todos' ? 'Todos' : a.destinatarios === 'alumnos' ? 'Alumnos' : 'Docentes'}
              </span>
            </div>
            <p class="text-sm text-slate-600 mb-3 whitespace-pre-line">${a.mensaje}</p>
            ${a.imagen ? `<img src="${a.imagen}" alt="Anuncio" class="max-h-40 rounded-xl border border-slate-200 mb-3">` : ''}
            <p class="text-xs text-slate-400">
              <i class="fa-regular fa-clock mr-1"></i>
              Enviado el ${new Date(a.fecha).toLocaleString('es-PE')}
            </p>
          </div>
          <button onclick="eliminarAnuncio(${index})" class="text-red-400 hover:text-red-600 transition-colors" title="Eliminar">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    `).join('');
  }

  // Eliminar anuncio
  window.eliminarAnuncio = function(index) {
    if (confirm('¿Eliminar este anuncio?')) {
      anuncios.splice(index, 1);
      localStorage.setItem('anunciosUNHEVAL', JSON.stringify(anuncios));
      renderAnuncios();
    }
  };

  // Enviar anuncio
  if (btnEnviarAnuncio) {
    btnEnviarAnuncio.addEventListener('click', () => {
      const titulo = anuncioTitulo?.value.trim();
      const mensaje = anuncioMensaje?.value.trim();
      const destinatarios = anuncioDestinatarios?.value || 'todos';

      if (!titulo || !mensaje) {
        alert('Por favor completa el título y el mensaje');
        return;
      }

      const nuevoAnuncio = {
        id: Date.now(),
        titulo,
        mensaje,
        destinatarios,
        imagen: imagenBase64,
        fecha: new Date().toISOString()
      };

      anuncios.unshift(nuevoAnuncio);
      localStorage.setItem('anunciosUNHEVAL', JSON.stringify(anuncios));

      renderAnuncios();
      limpiarFormularioAnuncio();

      // Toast de éxito
      const toast = document.createElement('div');
      toast.className = 'fixed bottom-6 right-6 bg-[#1B5E20] text-white px-5 py-3 rounded-xl shadow-lg text-sm z-50 flex items-center gap-2';
      toast.innerHTML = '<i class="fa-solid fa-circle-check"></i> Anuncio enviado correctamente';
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 3500);
    });
  }

  // ====================== INICIALIZACIÓN ======================
  renderAnuncios();
  mostrarSeccion('inicio');

});