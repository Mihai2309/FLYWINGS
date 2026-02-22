# FLYWINGS

FLYWINGS is a lightweight electronic and interactive pilot logbook you can run locally in your browser, with an EASA-style entry format and a dark dashboard inspired by modern pilot apps.

## Current MVP features

- Dark UI inspired by flight logbook dashboards (sidebar, top action bar, KPI ribbon, flight cards)
- Add logbook entries using EASA-like fields:
  - Date, aircraft type, registration, route
  - SE/ME time, PIC/Co-Pilot, Dual, Instructor
  - Night and IFR instrument time
  - Day/night landings
  - Remarks and endorsements
- Automatic totals ribbon (Block, PIC, SIC, Night, IFR, Flights, Landings)
- Search and sort entries
- Duplicate or delete a logbook entry
- Export logbook data as JSON
- Seed with demo EASA-style flights
- Auto-save to local browser storage

## Run locally

Quick command:

```bash
./run.sh
```

Optional custom port:

```bash
./run.sh 8080
```

Then open: <http://localhost:4173> (or your custom port).

Alternative (direct Python command):

```bash
python3 -m http.server 4173
```
