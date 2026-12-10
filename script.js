// =========================================================
// NAVEGACIÓN ENTRE LAS 3 PANTALLAS DE SEGMENTOS
// =========================================================
const segmentButtons = document.querySelectorAll('.segment-btn');
const screens = document.querySelectorAll('.screen');

segmentButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const targetId = btn.dataset.screen;

    segmentButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    screens.forEach((screen) => {
      screen.classList.toggle('active', screen.id === targetId);
    });
  });
});

// =========================================================
// PANTALLA 1: PASAJEROS CON EQUIPAJE (ESTACIONES FICTICIAS)
// =========================================================
const stationsData = [
  {
    id: 1,
    name: 'Estación Central del Sol',
    line: 'Línea Azul · Troncal Norte',
    enabled: true,
    distanceMeters: 320,
    distanceText: '320 m',
    detail: 'Ascensor panorámico operativo, rampa nivelada y torniquete ancho para maletas grandes.'
  },
  {
    id: 2,
    name: 'Estación Plaza Jardín',
    line: 'Línea Azul · Sector Centro',
    enabled: false,
    distanceMeters: 540,
    distanceText: '540 m',
    detail: 'Acceso únicamente mediante escaleras fijas y torniquetes estándar estrechos.'
  },
  {
    id: 3,
    name: 'Estación Terminal Aurora',
    line: 'Línea Verde · Expreso Este',
    enabled: true,
    distanceMeters: 890,
    distanceText: '890 m',
    detail: 'Ingreso sin desniveles, zona de espera amplia y asistencia para equipaje.'
  },
  {
    id: 4,
    name: 'Estación Puente Viejo',
    line: 'Línea Roja · Corredor Histórico',
    enabled: false,
    distanceMeters: 1200,
    distanceText: '1.2 km',
    detail: 'Pasillo subterráneo angosto sin ascensor ni rampa mecánica.'
  },
  {
    id: 5,
    name: 'Estación Parque Industrial',
    line: 'Línea Verde · Ramal Sur',
    enabled: true,
    distanceMeters: 1600,
    distanceText: '1.6 km',
    detail: 'Ascensor de alta capacidad y puertas laterales habilitadas para bultos.'
  },
  {
    id: 6,
    name: 'Estación Mirador Sur',
    line: 'Línea Roja · Mirador',
    enabled: false,
    distanceMeters: 2100,
    distanceText: '2.1 km',
    detail: 'Puente peatonal elevado con 48 escalones; no apto para maletas con ruedas.'
  },
  {
    id: 7,
    name: 'Estación Campus Universitario',
    line: 'Línea Azul · Circuito Académico',
    enabled: true,
    distanceMeters: 2500,
    distanceText: '2.5 km',
    detail: 'Acceso universal completo y embarque a nivel de plataforma.'
  },
  {
    id: 8,
    name: 'Estación Mercado Antiguo',
    line: 'Línea Roja · Zona Comercial',
    enabled: false,
    distanceMeters: 3000,
    distanceText: '3.0 km',
    detail: 'Entrada reducida por obras temporales; solo paso peatonal ligero.'
  }
];

const stationsGrid = document.getElementById('stations-grid');
const sortSelect = document.getElementById('sort-stations');

function renderStations(sortBy = 'distance') {
  const sorted = [...stationsData].sort((a, b) => {
    if (sortBy === 'status') {
      if (a.enabled === b.enabled) return a.distanceMeters - b.distanceMeters;
      return a.enabled ? -1 : 1;
    }
    return a.distanceMeters - b.distanceMeters;
  });

  stationsGrid.innerHTML = sorted
    .map(
      (st) => `
      <article class="station-card ${st.enabled ? 'is-enabled' : 'is-disabled'}">
        <div>
          <div class="station-top">
            <span class="status-badge ${st.enabled ? 'enabled' : 'disabled'}">
              ${st.enabled ? '✓ Habilitada con equipaje' : '✕ No habilitada'}
            </span>
            <span class="distance-chip">A ${st.distanceText} de ti</span>
          </div>
          <h2 class="station-name">${st.name}</h2>
          <p class="station-line">${st.line}</p>
        </div>
        <p class="station-detail">${st.detail}</p>
      </article>
    `
    )
    .join('');
}

sortSelect.addEventListener('change', (e) => {
  renderStations(e.target.value);
});

renderStations('distance');

// =========================================================
// PANTALLA 2: PASAJEROS QUE COMPARTEN RUTAS (MAPA Y CÁLCULO)
// =========================================================
const mapStations = {
  sol: { x: 110, y: 320, label: 'Est. Central del Sol' },
  jardin: { x: 220, y: 240, label: 'Est. Plaza Jardín' },
  campus: { x: 150, y: 120, label: 'Est. Campus Univ.' },
  centro: { x: 350, y: 210, label: 'Nodo Centro' },
  aurora: { x: 560, y: 110, label: 'Terminal Aurora' },
  industrial: { x: 580, y: 280, label: 'Parque Industrial' },
  mirador: { x: 430, y: 350, label: 'Est. Mirador Sur' }
};

const routePaths = {
  'sol-aurora': ['sol', 'jardin', 'centro', 'aurora'],
  'sol-industrial': ['sol', 'mirador', 'industrial'],
  'sol-mirador': ['sol', 'mirador'],
  'jardin-aurora': ['jardin', 'centro', 'aurora'],
  'jardin-industrial': ['jardin', 'centro', 'industrial'],
  'jardin-mirador': ['jardin', 'centro', 'mirador'],
  'campus-aurora': ['campus', 'centro', 'aurora'],
  'campus-industrial': ['campus', 'jardin', 'centro', 'industrial'],
  'campus-mirador': ['campus', 'centro', 'mirador']
};

const modeModifiers = {
  optimal: { label: 'Ruta Óptima', timeFactor: 1, costFactor: 1, extraRiders: 1, occupancy: 'Moderado (65%)' },
  fast: { label: 'Más Rápida', timeFactor: 0.82, costFactor: 1.25, extraRiders: 0, occupancy: 'Bajo (45%)' },
  shared: { label: 'Máximo Ahorro', timeFactor: 1.15, costFactor: 0.78, extraRiders: 3, occupancy: 'Alto (85%)' }
};

let currentMode = 'optimal';

const originSelect = document.getElementById('origin-select');
const destinationSelect = document.getElementById('destination-select');
const priorityBtns = document.querySelectorAll('.priority-btn');

function calculateAndDrawRoute() {
  const originKey = originSelect.value;
  const destKey = destinationSelect.value;
  const pathKeys = routePaths[`${originKey}-${destKey}`] || [originKey, 'centro', destKey];
  const mod = modeModifiers[currentMode];

  // Calcular distancia euclidiana escalada entre nodos del mapa
  let pixelDistance = 0;
  for (let i = 0; i < pathKeys.length - 1; i++) {
    const p1 = mapStations[pathKeys[i]];
    const p2 = mapStations[pathKeys[i + 1]];
    pixelDistance += Math.hypot(p2.x - p1.x, p2.y - p1.y);
  }

  const km = Math.max(3.2, (pixelDistance / 55) * 1.15);
  const minutes = Math.round(km * 2.9 * mod.timeFactor);
  const baseCost = 1.8 + km * 0.22;
  const finalCost = baseCost * mod.costFactor;
  const individualCost = finalCost * 1.45;
  const savings = Math.max(0.6, individualCost - finalCost);
  const riders = pathKeys.length + mod.extraRiders;

  // Actualizar métricas en pantalla
  document.getElementById('route-badge').textContent = mod.label;
  document.getElementById('metric-time').textContent = `${minutes} min`;
  document.getElementById('metric-distance').textContent = `${km.toFixed(1)} km`;
  document.getElementById('metric-cost').textContent = `S/ ${finalCost.toFixed(2)}`;
  document.getElementById('metric-passengers').textContent = `${riders} viajeros`;
  document.getElementById('metric-savings').textContent = `S/ ${savings.toFixed(2)} (${Math.round((savings / individualCost) * 100)}%)`;
  document.getElementById('metric-occupancy').textContent = mod.occupancy;
  document.getElementById('metric-path-text').textContent = pathKeys
    .map((k) => mapStations[k].label.replace('Est. ', ''))
    .join(' → ');

  // Actualizar línea en el mapa SVG
  const pointsAttr = pathKeys.map((k) => `${mapStations[k].x},${mapStations[k].y}`).join(' ');
  document.getElementById('active-route-glow').setAttribute('points', pointsAttr);
  document.getElementById('active-route-line').setAttribute('points', pointsAttr);

  // Dibujar estaciones en el mapa SVG
  const nodesGroup = document.getElementById('map-nodes');
  nodesGroup.innerHTML = Object.entries(mapStations)
    .map(([key, st]) => {
      const isOrigin = key === originKey;
      const isDest = key === destKey;
      const isInPath = pathKeys.includes(key);

      let fill = '#64748b';
      let radius = 7;
      if (isOrigin) {
        fill = '#38bdf8';
        radius = 10;
      } else if (isDest) {
        fill = '#f43f5e';
        radius = 10;
      } else if (isInPath) {
        fill = '#2dd4bf';
        radius = 8;
      }

      return `
        <g>
          <circle cx="${st.x}" cy="${st.y}" r="${radius}" fill="${fill}" stroke="#0f172a" stroke-width="2.5" />
          <rect x="${st.x - 58}" y="${st.y - 30}" width="116" height="20" rx="6" fill="#0f172a" fill-opacity="0.88" />
          <text x="${st.x}" y="${st.y - 16}" text-anchor="middle" fill="${isInPath ? '#f8fafc' : '#94a3b8'}" font-size="10.5" font-family="Plus Jakarta Sans, sans-serif" font-weight="600">
            ${st.label}
          </text>
        </g>
      `;
    })
    .join('');
}

originSelect.addEventListener('change', calculateAndDrawRoute);
destinationSelect.addEventListener('change', calculateAndDrawRoute);

priorityBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    priorityBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentMode = btn.dataset.mode;
    calculateAndDrawRoute();
  });
});

calculateAndDrawRoute();

// =========================================================
// PANTALLA 3: PASAJEROS CON POCA EXPERIENCIA (MENÚ IZQUIERDO)
// =========================================================
const menuItems = document.querySelectorAll('.menu-item');
const feedbackBanner = document.getElementById('menu-feedback-banner');
const feedbackText = document.getElementById('menu-feedback-text');
const backToBalanceBtn = document.getElementById('back-to-balance-btn');

const menuDescriptions = {
  rutas: 'Vista previa de "Mis rutas": Aquí podrás guardar tus trayectos frecuentes con un solo toque.',
  estaciones: 'Vista previa de "Estaciones": Consulta un mapa sencillo con entradas y salidas señalizadas.',
  guia: 'Vista previa de "Cómo viajar paso a paso": Instrucciones visuales desde que entras hasta que bajas.',
  recarga: 'Vista previa de "Recargar tarjeta": Agrega saldo con tarjeta o billetera digital sin filas.'
};

menuItems.forEach((item) => {
  item.addEventListener('click', () => {
    menuItems.forEach((m) => m.classList.remove('active'));
    item.classList.add('active');

    const section = item.dataset.menu;
    if (section === 'saldo') {
      feedbackBanner.classList.add('hidden');
    } else {
      feedbackText.textContent = menuDescriptions[section];
      feedbackBanner.classList.remove('hidden');
    }
  });
});

backToBalanceBtn.addEventListener('click', () => {
  menuItems.forEach((m) => m.classList.remove('active'));
  document.querySelector('.menu-item[data-menu="saldo"]').classList.add('active');
  feedbackBanner.classList.add('hidden');
});
