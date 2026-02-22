const storageKey = 'flywings.flights';

const form = document.getElementById('flight-form');
const statsEl = document.getElementById('stats');
const rowsEl = document.getElementById('flight-rows');
const searchEl = document.getElementById('search');
const sortEl = document.getElementById('sort');
const entryDialog = document.getElementById('entry-dialog');

const readFlights = () => JSON.parse(localStorage.getItem(storageKey) || '[]');
const writeFlights = (flights) => localStorage.setItem(storageKey, JSON.stringify(flights));

const toNumber = (value) => Number.parseFloat(value || 0) || 0;
const toInt = (value) => Number.parseInt(value || 0, 10) || 0;
const pad = (v) => toNumber(v).toFixed(1);

const computeTotal = (flight) =>
  toNumber(flight.singleEngine) +
  toNumber(flight.multiEngine) +
  toNumber(flight.dual) +
  toNumber(flight.instructor);

function renderStats(flights) {
  const totals = flights.reduce(
    (acc, flight) => {
      acc.totalHours += computeTotal(flight);
      acc.pic += toNumber(flight.pic);
      acc.copilot += toNumber(flight.copilot);
      acc.night += toNumber(flight.night);
      acc.ifr += toNumber(flight.ifr);
      acc.landings += toInt(flight.dayLandings) + toInt(flight.nightLandings);
      return acc;
    },
    { totalHours: 0, pic: 0, copilot: 0, night: 0, ifr: 0, landings: 0 },
  );

  const cards = [
    ['BLOCK', totals.totalHours.toFixed(1)],
    ['PIC', totals.pic.toFixed(1)],
    ['SIC', totals.copilot.toFixed(1)],
    ['NIGHT', totals.night.toFixed(1)],
    ['IFR', totals.ifr.toFixed(1)],
    ['FLIGHTS', flights.length],
    ['LDGS', totals.landings],
  ];

  statsEl.innerHTML = cards
    .map(([label, value]) => `<div class="stat"><div class="value">${value}</div><div class="label">${label}</div></div>`)
    .join('');
}

function getVisibleFlights() {
  const query = searchEl.value.trim().toLowerCase();
  const sortBy = sortEl.value;
  const flights = readFlights().filter((flight) =>
    [flight.aircraftType, flight.registration, flight.route, flight.notes]
      .join(' ')
      .toLowerCase()
      .includes(query),
  );

  flights.sort((a, b) => {
    if (sortBy === 'date_asc') return a.date.localeCompare(b.date);
    if (sortBy === 'total_desc') return computeTotal(b) - computeTotal(a);
    return b.date.localeCompare(a.date);
  });

  return flights;
}

function flightTags(flight) {
  return [
    `SE:${pad(flight.singleEngine)}`,
    `ME:${pad(flight.multiEngine)}`,
    `PIC:${pad(flight.pic)}`,
    `SIC:${pad(flight.copilot)}`,
    `IFR:${pad(flight.ifr)}`,
    `NIGHT:${pad(flight.night)}`,
    `LDG:${toInt(flight.dayLandings)}/${toInt(flight.nightLandings)}`,
  ]
    .map((tag) => `<span class="tag">${tag}</span>`)
    .join('');
}

function renderFlights() {
  const flights = getVisibleFlights();
  if (!flights.length) {
    rowsEl.innerHTML = '<div class="flight-card"><div class="meta">No flights yet. Press + Add to create your first entry.</div></div>';
    renderStats([]);
    return;
  }

  rowsEl.innerHTML = flights
    .map(
      (flight) => `
      <article class="flight-card">
        <div>
          <div class="meta">${flight.date}</div>
          <div class="meta">${flight.aircraftType} · ${flight.registration}</div>
        </div>
        <div>
          <div class="route">${flight.route.replace('-', ' ✈ ')}</div>
          <div class="tags">${flightTags(flight)}</div>
          <div class="meta">${flight.notes || ''}</div>
        </div>
        <div class="time">${computeTotal(flight).toFixed(1)}</div>
        <div class="roles">PIC ${pad(flight.pic)}<br/>SIC ${pad(flight.copilot)}</div>
        <div class="card-actions">
          <button type="button" data-id="${flight.id}" data-action="duplicate">Duplicate</button>
          <button type="button" data-id="${flight.id}" data-action="delete" class="danger">Delete</button>
        </div>
      </article>
    `,
    )
    .join('');

  renderStats(flights);
}

function createFlightFromForm(data) {
  const payload = Object.fromEntries(data.entries());
  return {
    id: crypto.randomUUID(),
    ...payload,
    singleEngine: toNumber(payload.singleEngine),
    multiEngine: toNumber(payload.multiEngine),
    pic: toNumber(payload.pic),
    copilot: toNumber(payload.copilot),
    dual: toNumber(payload.dual),
    instructor: toNumber(payload.instructor),
    night: toNumber(payload.night),
    ifr: toNumber(payload.ifr),
    dayLandings: toInt(payload.dayLandings),
    nightLandings: toInt(payload.nightLandings),
  };
}

document.getElementById('open-form').addEventListener('click', () => entryDialog.showModal());
document.getElementById('close-form').addEventListener('click', () => entryDialog.close());

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const flight = createFlightFromForm(new FormData(form));
  const flights = readFlights();
  flights.push(flight);
  writeFlights(flights);
  form.reset();
  entryDialog.close();
  renderFlights();
});

rowsEl.addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-action]');
  if (!btn) return;

  const { action, id } = btn.dataset;
  const flights = readFlights();
  const index = flights.findIndex((flight) => flight.id === id);
  if (index < 0) return;

  if (action === 'delete') flights.splice(index, 1);
  if (action === 'duplicate') flights.push({ ...flights[index], id: crypto.randomUUID(), date: new Date().toISOString().slice(0, 10) });

  writeFlights(flights);
  renderFlights();
});

searchEl.addEventListener('input', renderFlights);
sortEl.addEventListener('change', renderFlights);

document.getElementById('clear-all').addEventListener('click', () => {
  if (!confirm('Delete every saved flight?')) return;
  writeFlights([]);
  renderFlights();
});

document.getElementById('export-json').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(readFlights(), null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'flywings-logbook-easa.json';
  a.click();
  URL.revokeObjectURL(a.href);
});

document.getElementById('seed-demo').addEventListener('click', () => {
  const sample = [
    {
      id: crypto.randomUUID(),
      date: '2026-02-21',
      aircraftType: 'BCS3',
      registration: '9H-FOX',
      route: 'EDDM-EVRA',
      singleEngine: 0,
      multiEngine: 3,
      pic: 0,
      copilot: 3,
      dual: 0,
      instructor: 0,
      night: 0,
      ifr: 1.1,
      dayLandings: 1,
      nightLandings: 0,
      notes: 'DUTY 4.5 · ILS CAT I · XC',
    },
    {
      id: crypto.randomUUID(),
      date: '2026-02-21',
      aircraftType: 'BCS3',
      registration: '9H-FOX',
      route: 'EVRA-EDDM',
      singleEngine: 0,
      multiEngine: 2.4,
      pic: 0,
      copilot: 2.4,
      dual: 0,
      instructor: 0,
      night: 0,
      ifr: 0.8,
      dayLandings: 1,
      nightLandings: 0,
      notes: 'SIC sector with BT/MP/IFR',
    },
  ];

  writeFlights(sample);
  renderFlights();
});

renderFlights();
