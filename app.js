const STORAGE_KEY = "colepol_filial2_aspirantes_v1";
const AUTH_KEY = "colepol_filial2_auth_v1";
const LIMITE_HORAS_FRANCO = 500;

const DEFAULT_ASPIRANTES = [
  {
    id: "asp-101",
    nombre: "Marcos Antonio",
    apellido: "Rojas Cáceres",
    edad: 21,
    cedula: "5.112.840",
    residencia: "Encarnación, Itapúa",
    telefono: "0981 550 112",
    telPadre: "0982 410 220",
    telMadre: "0983 612 904",
    comisaria: "Comisaría 1ª — Encarnación",
    fotoDataUrl: "assets/escudo-colepol.jpg",
    sanciones: [
      { articulo: "Art. 18 Inc. a", texto: "Tardanza leve a formación matutina", horas: 48 }
    ]
  },
  {
    id: "asp-102",
    nombre: "Diego Alejandro",
    apellido: "Vera Giménez",
    edad: 22,
    cedula: "4.890.312",
    residencia: "Cambyretá, Itapúa",
    telefono: "0985 771 309",
    telPadre: "0981 309 881",
    telMadre: "0984 902 115",
    comisaria: "Comisaría 24ª — Cambyretá",
    fotoDataUrl: "assets/escudo-colepol.jpg",
    sanciones: [
      { articulo: "Art. 34 Inc. c", texto: "Falta de cuidado y limpieza del equipo asignado", horas: 280 },
      { articulo: "Art. 51 Inc. d", texto: "Incumplimiento reiterado de orden interno", horas: 260 }
    ]
  }
];

let aspirantes = [];
let draftSanciones = [];
let draftFotoDataUrl = "";

const loginView = document.getElementById("login-view");
const appShell = document.getElementById("app-shell");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const btnLogout = document.getElementById("btn-logout");

function cargarDatos() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    aspirantes = [...DEFAULT_ASPIRANTES];
    guardarDatos();
  } else {
    try {
      const parsed = JSON.parse(raw);
      aspirantes = Array.isArray(parsed) ? parsed : [...DEFAULT_ASPIRANTES];
    } catch {
      aspirantes = [...DEFAULT_ASPIRANTES];
    }
  }
}

function guardarDatos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(aspirantes));
}

function calcularHorasSancion(sanciones) {
  return (sanciones || []).reduce((acc, s) => acc + (Number(s.horas) || 0), 0);
}

function obtenerEstadoConducta(aspirante) {
  const totalHoras = calcularHorasSancion(aspirante.sanciones);
  const tieneSanciones = (aspirante.sanciones && aspirante.sanciones.length > 0) || totalHoras > 0;
  return tieneSanciones ? "INDISCIPLINADO" : "BUENA CONDUCTA";
}

function superaLimite500(aspirante) {
  return calcularHorasSancion(aspirante.sanciones) > LIMITE_HORAS_FRANCO;
}

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const user = document.getElementById("login-user").value.trim();
  const pass = document.getElementById("login-pass").value.trim();

  if (user === "colepol" && pass === "colepol") {
    loginError.classList.add("hidden");
    sessionStorage.setItem(AUTH_KEY, "1");
    mostrarApp();
  } else {
    loginError.classList.remove("hidden");
  }
});

btnLogout.addEventListener("click", () => {
  sessionStorage.removeItem(AUTH_KEY);
  appShell.classList.add("hidden");
  loginView.classList.remove("hidden");
  loginForm.reset();
});

function mostrarApp() {
  loginView.classList.add("hidden");
  appShell.classList.remove("hidden");
  cargarDatos();
  renderAll();
}

const navTiles = document.querySelectorAll(".nav-tile");
const panels = document.querySelectorAll(".panel");

function activarTab(tabName) {
  navTiles.forEach((tile) => {
    tile.classList.toggle("active", tile.dataset.tab === tabName);
  });
  panels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === `tab-${tabName}`);
  });
}

navTiles.forEach((tile) => {
  tile.addEventListener("click", () => activarTab(tile.dataset.tab));
});

document.getElementById("btn-notificaciones").addEventListener("click", () => {
  activarTab("notificaciones");
});

const fotoInput = document.getElementById("foto-input");
const fotoPreviewBox = document.getElementById("foto-preview-box");
const fotoPreview = document.getElementById("foto-preview");
const btnClearFoto = document.getElementById("btn-clear-foto");

fotoInput.addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    alert("Seleccione un archivo de imagen válido.");
    fotoInput.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    draftFotoDataUrl = reader.result;
    fotoPreview.src = draftFotoDataUrl;
    fotoPreviewBox.classList.remove("hidden");
  };
  reader.readAsDataURL(file);
});

btnClearFoto.addEventListener("click", () => {
  draftFotoDataUrl = "";
  fotoInput.value = "";
  fotoPreview.src = "";
  fotoPreviewBox.classList.add("hidden");
});

const btnAddSancion = document.getElementById("btn-add-sancion");
const formSancionesTbody = document.getElementById("form-sanciones-tbody");
const formTotalHoras = document.getElementById("form-total-horas");

function renderDraftSanciones() {
  const total = calcularHorasSancion(draftSanciones);
  formTotalHoras.textContent = `${total} h`;

  if (draftSanciones.length === 0) {
    formSancionesTbody.innerHTML = `<tr class="empty-row"><td colspan="4">No hay sanciones cargadas para este registro.</td></tr>`;
    return;
  }

  formSancionesTbody.innerHTML = draftSanciones
    .map(
      (s, idx) => `
      <tr>
        <td><strong>${escapeHtml(s.articulo)}</strong></td>
        <td>${escapeHtml(s.texto)}</td>
        <td><strong>${Number(s.horas)} h</strong></td>
        <td>
          <button type="button" class="btn btn-danger-outline btn-sm" onclick="eliminarDraftSancion(${idx})">Eliminar</button>
        </td>
      </tr>
    `
    )
    .join("");
}

window.eliminarDraftSancion = function (index) {
  draftSanciones.splice(index, 1);
  renderDraftSanciones();
};

btnAddSancion.addEventListener("click", () => {
  const articulo = document.getElementById("sancion-articulo").value.trim();
  const texto = document.getElementById("sancion-texto").value.trim();
  const horas = Number(document.getElementById("sancion-horas").value);

  if (!articulo || !texto || !horas || horas <= 0) {
    alert("Complete el artículo, el texto de la sanción y una cantidad válida de horas menos de franco.");
    return;
  }

  draftSanciones.push({ articulo, texto, horas });
  document.getElementById("sancion-articulo").value = "";
  document.getElementById("sancion-texto").value = "";
  document.getElementById("sancion-horas").value = "";
  renderDraftSanciones();
});

const aspiranteForm = document.getElementById("aspirante-form");
const btnCancelEdit = document.getElementById("btn-cancel-edit");

aspiranteForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const editId = document.getElementById("edit-id").value;

  if (!draftFotoDataUrl) {
    alert("Debe seleccionar una foto del aspirante desde su dispositivo.");
    return;
  }

  const record = {
    id: editId || `asp-${Date.now()}`,
    nombre: document.getElementById("nombre").value.trim(),
    apellido: document.getElementById("apellido").value.trim(),
    edad: Number(document.getElementById("edad").value),
    cedula: document.getElementById("cedula").value.trim(),
    residencia: document.getElementById("residencia").value.trim(),
    telefono: document.getElementById("telefono").value.trim(),
    telPadre: document.getElementById("tel-padre").value.trim(),
    telMadre: document.getElementById("tel-madre").value.trim(),
    comisaria: document.getElementById("comisaria").value.trim(),
    fotoDataUrl: draftFotoDataUrl,
    sanciones: [...draftSanciones]
  };

  if (editId) {
    const idx = aspirantes.findIndex((a) => a.id === editId);
    if (idx !== -1) aspirantes[idx] = record;
  } else {
    aspirantes.unshift(record);
  }

  guardarDatos();
  resetForm();
  renderAll();
  activarTab("ver");
});

function resetForm() {
  aspiranteForm.reset();
  document.getElementById("edit-id").value = "";
  document.getElementById("form-heading").textContent = "Registrar Nuevo Aspirante";
  btnCancelEdit.classList.add("hidden");
  draftSanciones = [];
  draftFotoDataUrl = "";
  fotoPreview.src = "";
  fotoPreviewBox.classList.add("hidden");
  renderDraftSanciones();
}

btnCancelEdit.addEventListener("click", resetForm);

window.editarAspirante = function (id) {
  const asp = aspirantes.find((a) => a.id === id);
  if (!asp) return;

  document.getElementById("edit-id").value = asp.id;
  document.getElementById("form-heading").textContent = `Editando Aspirante: ${asp.nombre} ${asp.apellido}`;
  btnCancelEdit.classList.remove("hidden");

  document.getElementById("nombre").value = asp.nombre;
  document.getElementById("apellido").value = asp.apellido;
  document.getElementById("edad").value = asp.edad;
  document.getElementById("cedula").value = asp.cedula;
  document.getElementById("residencia").value = asp.residencia;
  document.getElementById("telefono").value = asp.telefono;
  document.getElementById("tel-padre").value = asp.telPadre;
  document.getElementById("tel-madre").value = asp.telMadre;
  document.getElementById("comisaria").value = asp.comisaria;

  draftFotoDataUrl = asp.fotoDataUrl || "";
  if (draftFotoDataUrl) {
    fotoPreview.src = draftFotoDataUrl;
    fotoPreviewBox.classList.remove("hidden");
  }

  draftSanciones = (asp.sanciones || []).map((s) => ({ ...s }));
  renderDraftSanciones();
  activarTab("agregar");
  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.eliminarAspirante = function (id) {
  if (!confirm("¿Desea eliminar este registro de aspirante?")) return;
  aspirantes = aspirantes.filter((a) => a.id !== id);
  guardarDatos();
  renderAll();
};

function renderAspiranteCard(asp) {
  const totalHoras = calcularHorasSancion(asp.sanciones);
  const conducta = obtenerEstadoConducta(asp);
  const esBuena = conducta === "BUENA CONDUCTA";
  const excede500 = totalHoras > LIMITE_HORAS_FRANCO;

  return `
    <article class="aspirante-card">
      <div class="aspirante-top">
        <img src="${escapeHtml(asp.fotoDataUrl || "assets/escudo-colepol.jpg")}" alt="Foto de ${escapeHtml(asp.nombre)}" class="aspirante-avatar" />
        <div>
          <div class="aspirante-name">${escapeHtml(asp.nombre)} ${escapeHtml(asp.apellido)}</div>
          <div class="aspirante-meta">CI: ${escapeHtml(asp.cedula)} • ${Number(asp.edad)} años</div>
          <div class="aspirante-meta">${escapeHtml(asp.comisaria)}</div>
          <span class="conducta-badge ${esBuena ? "good" : "bad"}">${conducta}</span>
        </div>
      </div>

      <div class="horas-line">
        <span>Horas menos de franco: <strong>${totalHoras} h</strong></span>
        ${excede500 ? `<span class="exceed-tag">+500h SUPERADO</span>` : ""}
      </div>

      <div class="card-actions">
        <button type="button" class="btn btn-secondary btn-sm" onclick="verDetalle('${asp.id}')">Ver Ficha</button>
        <button type="button" class="btn btn-ghost btn-sm" onclick="editarAspirante('${asp.id}')">Editar</button>
        <button type="button" class="btn btn-danger-outline btn-sm" onclick="eliminarAspirante('${asp.id}')">Eliminar</button>
      </div>
    </article>
  `;
}

function coincideBusqueda(asp, query) {
  if (!query) return true;
  const q = query.toLowerCase().trim();
  const hay = [
    asp.nombre,
    asp.apellido,
    asp.cedula,
    asp.residencia,
    asp.telefono,
    asp.telPadre,
    asp.telMadre,
    asp.comisaria,
    obtenerEstadoConducta(asp)
  ]
    .join(" ")
    .toLowerCase();
  return hay.includes(q);
}

function renderAll() {
  const total = aspirantes.length;
  const buenos = aspirantes.filter((a) => obtenerEstadoConducta(a) === "BUENA CONDUCTA");
  const malos = aspirantes.filter((a) => obtenerEstadoConducta(a) === "INDISCIPLINADO");
  const alertas500 = aspirantes.filter((a) => superaLimite500(a));

  document.getElementById("stat-total").textContent = total;
  document.getElementById("stat-good").textContent = buenos.length;
  document.getElementById("stat-bad").textContent = malos.length;
  document.getElementById("stat-over500").textContent = alertas500.length;
  document.getElementById("notif-badge").textContent = alertas500.length;

  const listTodos = document.getElementById("list-todos");
  listTodos.innerHTML =
    total === 0
      ? `<p class="empty-state">No hay aspirantes registrados todavía.</p>`
      : aspirantes.map(renderAspiranteCard).join("");

  renderBusquedaGeneral();

  const qBuena = document.getElementById("search-buena-conducta").value;
  const qMala = document.getElementById("search-indisciplinados").value;

  const buenosFiltrados = buenos.filter((a) => coincideBusqueda(a, qBuena));
  const malosFiltrados = malos.filter((a) => coincideBusqueda(a, qMala));

  document.getElementById("count-buena-conducta").textContent = buenosFiltrados.length;
  document.getElementById("count-indisciplinados").textContent = malosFiltrados.length;

  document.getElementById("list-buena-conducta").innerHTML =
    buenosFiltrados.length === 0
      ? `<p class="empty-state">Sin aspirantes de BUENA CONDUCTA en este filtro.</p>`
      : buenosFiltrados.map(renderAspiranteCard).join("");

  document.getElementById("list-indisciplinados").innerHTML =
    malosFiltrados.length === 0
      ? `<p class="empty-state">Sin aspirantes INDISCIPLINADOS en este filtro.</p>`
      : malosFiltrados.map(renderAspiranteCard).join("");

  const listNotif = document.getElementById("list-notificaciones");
  if (alertas500.length === 0) {
    listNotif.innerHTML = `<p class="empty-state">Ningún aspirante supera actualmente las 500 horas menos de franco.</p>`;
  } else {
    listNotif.innerHTML = alertas500
      .map((asp) => {
        const horas = calcularHorasSancion(asp.sanciones);
        return `
          <div class="notif-banner">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <div>
                <strong class="status-bad-text">⚠️ ALERTA DE LÍMITE SUPERADO (+500 HORAS MENOS DE FRANCO)</strong>
                <div style="font-size:1rem;font-weight:700;margin-top:4px;">${escapeHtml(asp.nombre)} ${escapeHtml(asp.apellido)} (CI: ${escapeHtml(asp.cedula)})</div>
                <div style="font-size:0.85rem;color:#475569;">Comisaría: ${escapeHtml(asp.comisaria)} • Total acumulado: <strong>${horas} horas</strong> (exceso de ${horas - LIMITE_HORAS_FRANCO} h)</div>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" onclick="verDetalle('${asp.id}')">Ver Sanciones</button>
            </div>
          </div>
        `;
      })
      .join("");
  }
}

function renderBusquedaGeneral() {
  const q = document.getElementById("search-general").value;
  const resultados = aspirantes.filter((a) => coincideBusqueda(a, q));
  const container = document.getElementById("list-busqueda-general");

  container.innerHTML =
    resultados.length === 0
      ? `<p class="empty-state">No se encontraron aspirantes que coincidan con la búsqueda.</p>`
      : resultados.map(renderAspiranteCard).join("");
}

document.getElementById("search-general").addEventListener("input", renderBusquedaGeneral);
document.getElementById("btn-clear-search-general").addEventListener("click", () => {
  document.getElementById("search-general").value = "";
  renderBusquedaGeneral();
});
document.getElementById("search-buena-conducta").addEventListener("input", renderAll);
document.getElementById("search-indisciplinados").addEventListener("input", renderAll);

const detailModal = document.getElementById("detail-modal");
const modalBody = document.getElementById("modal-body");

window.verDetalle = function (id) {
  const asp = aspirantes.find((a) => a.id === id);
  if (!asp) return;

  const totalHoras = calcularHorasSancion(asp.sanciones);
  const conducta = obtenerEstadoConducta(asp);
  const esBuena = conducta === "BUENA CONDUCTA";

  const filasSanciones =
    asp.sanciones && asp.sanciones.length > 0
      ? asp.sanciones
          .map(
            (s) => `
          <tr>
            <td><strong>${escapeHtml(s.articulo)}</strong></td>
            <td>${escapeHtml(s.texto)}</td>
            <td><strong>${Number(s.horas)} h</strong></td>
          </tr>
        `
          )
          .join("")
      : `<tr class="empty-row"><td colspan="3">Sin sanciones registradas.</td></tr>`;

  modalBody.innerHTML = `
    <div class="aspirante-top">
      <img src="${escapeHtml(asp.fotoDataUrl || "assets/escudo-colepol.jpg")}" alt="Foto" class="aspirante-avatar" style="width:86px;height:86px;" />
      <div>
        <h4 style="font-size:1.15rem;color:var(--navy);">${escapeHtml(asp.nombre)} ${escapeHtml(asp.apellido)}</h4>
        <div class="aspirante-meta">Cédula: <strong>${escapeHtml(asp.cedula)}</strong> • Edad: <strong>${Number(asp.edad)} años</strong></div>
        <span class="conducta-badge ${esBuena ? "good" : "bad"}">${conducta}</span>
      </div>
    </div>

    <div class="detail-grid">
      <div><strong>Residencia:</strong> ${escapeHtml(asp.residencia)}</div>
      <div><strong>Comisaría Jurisdiccional:</strong> ${escapeHtml(asp.comisaria)}</div>
      <div><strong>Teléfono:</strong> ${escapeHtml(asp.telefono)}</div>
      <div><strong>Tel. del Padre:</strong> ${escapeHtml(asp.telPadre)}</div>
      <div><strong>Tel. de la Madre:</strong> ${escapeHtml(asp.telMadre)}</div>
      <div><strong>Total Horas Menos de Franco:</strong> <strong class="${totalHoras > LIMITE_HORAS_FRANCO ? "status-bad-text" : ""}">${totalHoras} h</strong></div>
    </div>

    <h4 style="margin-top:12px;margin-bottom:8px;color:var(--navy);">Detalle de Sanciones</h4>
    <div class="table-responsive">
      <table class="data-table">
        <thead>
          <tr>
            <th>Artículo</th>
            <th>Texto</th>
            <th>Horas menos de franco</th>
          </tr>
        </thead>
        <tbody>${filasSanciones}</tbody>
      </table>
    </div>
  `;

  detailModal.classList.remove("hidden");
};

document.getElementById("btn-close-modal").addEventListener("click", () => detailModal.classList.add("hidden"));
document.getElementById("modal-backdrop").addEventListener("click", () => detailModal.classList.add("hidden"));

if (sessionStorage.getItem(AUTH_KEY) === "1") {
  mostrarApp();
}
renderDraftSanciones();
