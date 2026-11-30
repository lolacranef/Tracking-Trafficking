# Tracking Trafficking

Research on how smuggled commodities (gold, cattle, rosewood, fuel) finance armed groups and Russian forces in the central Sahel.

- **[Research questions, literature, methods and evidence](sahel-research-questions.md)**: the main document, including trade and corporate records from Sayari and before/after satellite imagery.
- **[Sahel War Economies dashboard](https://lolacranef.github.io/Tracking-Trafficking/dashboard/)** ([source](dashboard/)): satellite imagery with a before/after swipe, overlays of armed-group control, taxation points, smuggling and blockade corridors, Russian and state posts, and gold export routes. Includes a guided tour, a 2019–2026 timeline, and sources on every shape.
  - Month-by-month armed-group activity from the UCDP event dataset (`dashboard/ucdp.js`, 3,547 events Jan 2023 – Oct 2026, aggregated to 0.5° cells, with "new ground" flags), freely licensed photographs of the places (`dashboard/photos/`, credits in `data.js`), and Midnight / Natural / Mono map tones.
  - `dashboard/data.js` holds every overlay with its dates, confidence, evidence type and sources; edit it to update the map.
- **[Global flows](https://lolacranef.github.io/Tracking-Trafficking/dashboard/flows.html)** ([source](dashboard/flows.html)): a world map of gold, drug, arms, fuel, cattle, rosewood, motorbike and money flows into and out of the Sahel (Sayari customs records, UNODC, Swissaid, EIA, GI-TOC, Conflict Armament Research, UN), with a diagram tracing each good to JNIM, ISSP, the juntas and Africa Corps, al-Qaeda's wider network, and traders. Data in `dashboard/flows-data.js`.
- `assets/satellite/`: the still images embedded in the document (NASA GIBS, HLS S30).
