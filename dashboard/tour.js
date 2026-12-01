// Guided tour. Each step frames the map, chooses imagery, tone and dates, sets the month,
// and pins callouts. bounds: [west, south, east, north].
// In the HTML: data-time="YYYY-MM" jumps to a month, data-play starts playback, data-photo opens a photo.
const T = (ym, label) => `<button class="btn-t" data-time="${ym}">${label}</button>`;
const P = (key, label) => `<button class="btn-t" data-photo="${key}">📷 ${label}</button>`;
window.TOUR = [
  {
    title: 'One territory, two war economies', rq: ['RQ1'],
    bounds: [-12.5, 8.4, 4.8, 21.4], imagery: 'ESRI', month: '2026-10',
    html: `
      <p>This map shows how commodities fund both sides of the war in the central Sahel: JNIM, al-Qaeda’s affiliate, through taxing territory, and the juntas with Russia’s Africa Corps through state resource deals.</p>
      <div class="look"><b>How to use it</b><ul>
        <li><b>Next</b> moves through eleven stops. Each one moves the map and points at what matters.</li>
        <li><b>Bubbles</b> are recorded clashes and attacks <i>this month</i>. The chart at the bottom lets you scrub month by month.</li>
        <li><b>Outlined areas</b> are our assessed control as of late 2026.</li>
        <li><b>Click anything</b> for its sources. Round photo pins show the places themselves.</li>
      </ul></div>
      <p class="limits">Recorded violence is not control: an area JNIM holds firmly can be quiet. The two layers are meant to be read together.</p>`,
    callouts: [],
  },
  {
    title: 'Month by month: where the groups move', rq: ['RQ2', 'RQ3'],
    bounds: [-12.5, 8.4, 4.8, 21.4], imagery: 'ESRI', month: '2023-01', autoplay: true,
    html: `
      <p>The timeline is now playing from January 2023. Each bubble is a 0.5° cell (about 55 km) where UCDP recorded fighting that month, coloured by group. Faded bubbles are the two previous months, so you can see direction.</p>
      <div class="look"><b>What to watch</b><ul>
        <li><b>White rings</b> are <i>new ground</i>: a group active in a cell where it had no recorded activity in the previous 12 months.</li>
        <li><b>West:</b> JNIM events in western Mali rose from 6 in 2023 to 43 in 2025, and new-ground cells there tripled in 2025 as the fuel blockade pushed toward Kayes. ${T('2025-09', 'Sep 2025')}</li>
        <li><b>South:</b> 21 new-ground cells below 11.5°N in 2025, toward Benin, Togo and Ghana. ${T('2025-06', 'Jun 2025')}</li>
        <li><b>Peaks:</b> ISSP in ${T('2023-10', 'Oct 2023')}; the state in ${T('2026-04', 'Apr 2026')}; JNIM in ${T('2026-05', 'May 2026')}, with 104 events.</li>
      </ul></div>
      <p class="limits">Press <b>Play</b> in the timeline to replay. UCDP counts only events it can locate and attribute; the juntas’ media restrictions mean the true totals are higher.</p>`,
    callouts: [],
  },
  {
    title: 'Who holds the ground', rq: ['RQ1', 'RQ3'],
    bounds: [-12.5, 9.0, 4.8, 21.2], imagery: 'ESRI', month: '2026-10',
    html: `
      <p><b style="color:var(--jnim)">JNIM</b> controls the countryside of central Mali and northern and eastern Burkina Faso. <b style="color:var(--issp)">ISSP</b> holds most of the Ménaka region. The <b style="color:var(--state)">juntas and Africa Corps</b> hold capitals and garrison towns, which are often islands in jihadist-held countryside.</p>
      <div class="look"><b>What to look for</b><ul>
        <li>A solid outline marks <i>control</i>, a dashed outline <i>influence</i>, and stripes <i>contested</i> ground.</li>
        <li>Compare the outlines with the bubbles. Central Mali is held <i>and</i> violent; the Kidal countryside stays a rebel and JNIM support zone even after the army retook the town in October.</li>
        <li>Photo: ${P('fada', 'Fada N’Gourma’s market')}, a regional capital surrounded by JNIM territory.</li>
      </ul></div>
      <p class="limits">Crisis Group: JNIM holds “vast areas in northern, central, southern and western Mali”. Estimates for Burkina range from 40% to 60% depending on how “control” is defined.</p>`,
    callouts: [
      { at: [-4.1, 14.9], t: 'JNIM heartland', d: 'Katiba Macina governs the inner Niger delta.' },
      { at: [2.9, 16.3], t: 'ISSP territory', d: 'Most of Ménaka region since 2023.' },
      { at: [1.6, 19.4], t: 'Kidal', d: 'FLA-held Apr–Oct 2026; army back in town since 6 Oct.' },
    ],
  },
  {
    title: '2026: Kidal changes hands twice', rq: ['RQ1'],
    bounds: [-3.5, 14.2, 5.0, 21.0], imagery: 'ESRI', month: '2026-03',
    html: `
      <p>On 25–26 April 2026 JNIM and the FLA launched a coordinated offensive. Africa Corps negotiated its own exit from Kidal, Aguelhok and Tessalit; Tessit and Ber were abandoned; ISSP took the Labbezanga border fort.</p>
      <div class="look"><b>Step through the months</b><ul>
        <li>${T('2026-03', 'Mar 2026')}: Kidal is contested and state posts stand.</li>
        <li>${T('2026-04', 'Apr 2026')}: the offensive; state activity peaks at 113 events.</li>
        <li>${T('2026-05', 'May 2026')}: Kidal is FLA-held and abandoned posts appear as struck-through shields.</li>
        <li>${T('2026-07', 'Jul 2026')}: FLA activity surges to 18 events around the Anéfis siege.</li>
        <li>${T('2026-10', 'Oct 2026')}: the army and Africa Corps re-enter Kidal on 6 Oct after the FLA withdraws. Analysts call it symbolic: the countryside stays contested.</li>
      </ul></div>
      <p class="limits">Kidal is the clearest test of what Russia’s presence buys the junta: Africa Corps negotiated its own exit in April, then returned with the army in October. Photo: ${P('kidal', 'the road into Kidal')}.</p>`,
    callouts: [
      { at: [1.41, 18.44], t: 'Kidal', d: 'Lost 27 Apr; retaken 6 Oct 2026.' },
      { at: [0.99, 14.96], t: 'Labbezanga', d: 'Fort taken by ISSP, 28 Apr.' },
    ],
  },
  {
    title: 'Fuel as a weapon: the blockade of Bamako', rq: ['RQ3'],
    bounds: [-13.2, 9.6, -3.6, 15.9], imagery: 'ESRI', month: '2026-01',
    html: `
      <p>Since 3 September 2025 JNIM has enforced an embargo on fuel entering southern Mali, burning tankers on the roads from Senegal, Guinea and Côte d’Ivoire: more than 300 by June 2026. The army answered with escorted convoys.</p>
      <div class="look"><b>What to look for</b><ul>
        <li><b>Dashed orange lines</b> are the interdicted fuel axes; flame badges mark documented attacks.</li>
        <li>Compare ${T('2025-08', 'Aug 2025')} with ${T('2026-01', 'Jan 2026')}: the corridors appear, JNIM bubbles spread west toward Kayes, and new-ground rings follow the roads.</li>
        <li>The pale JNIM band is <span class="chip k-inferred">inferred</span> reach: where it can interdict, not where it governs.</li>
      </ul></div>
      <p class="limits">Fuel is also JNIM’s supply line. Photos: ${P('fuel', 'smuggled fuel by pirogue')} ${P('fuel2', 'a roadside kpayo seller')}.</p>`,
    callouts: [
      { at: [-11.7, 14.5], t: 'Diboli–Kayes', d: 'Convoy wiped out, 29 Jan 2026.' },
      { at: [-5.65, 10.9], t: 'Fachoribougou', d: 'Tanker attack, 6 Nov 2025.' },
    ],
  },
  {
    title: 'Reading a convoy route from space: Dori–Sebba', rq: ['RQ2'],
    bounds: [-0.3, 13.2, 0.8, 14.2], imagery: 'HLS_S30', tone: 'natural', swipe: true, L: '2024-11-11', R: '2026-11-01', month: '2026-10',
    html: `
      <p>Human Rights Watch documented burned hamlets along this convoy route using satellite imagery. This stop shows what free 30 m Sentinel-2 imagery can and cannot add. The tone is set to <b>Natural</b> so burn scars read correctly.</p>
      <div class="look"><b>Drag the divider</b><ul>
        <li>Left is <b>11 Nov 2024</b>, right is <b>1 Nov 2026</b>, both early dry season.</li>
        <li>The <b>dark patches</b> are burn scars. Their footprint shifts between years, which tells you fires happened but not who set them.</li>
        <li>Hamlets are a few pixels across at 30 m. Use <b>Copernicus</b> (10 m) or <b>FIRMS</b> for dated fire detections to match against the monthly events.</li>
      </ul></div>
      <p class="limits">This is the limit Witmer (2015) describes, and why the RQ2 event study needs 10 m imagery or FIRMS data.</p>`,
    callouts: [
      { at: [0.42, 13.9], t: 'Burn scars', d: 'Dark ground; footprint changes between years.' },
      { at: [-0.03, 14.03], t: 'Dori', d: 'State-held start of the route.' },
      { at: [0.53, 13.43], t: 'Sebba', d: 'End of the convoy route.' },
    ],
  },
  {
    title: 'Gold under JNIM: taxing the mines', rq: ['RQ1', 'RQ2'],
    bounds: [-4.8, 11.4, 2.8, 16.4], imagery: 'ESRI', month: '2026-10',
    html: `
      <p>JNIM levies <i>zakat</i> on artisanal gold miners, often less than corrupt officials charged, which buys it local support. In the N’Abaw goldfield about 2,000 miners work a JNIM-controlled site.</p>
      <div class="look"><b>What to look for</b><ul>
        <li><b>Gold rings</b> mark mining areas where taxation is documented. They are approximate on purpose.</li>
        <li>Switch imagery to <b>Sentinel-2</b>, zoom into a ring and compare years: new pits and bare ground are what the RQ2 change-detection method measures.</li>
        <li>Photo: ${P('gold', 'industrial mining at Sadiola')}, for contrast with hand-dug artisanal pits.</li>
      </ul></div>
      <p class="limits">The open question (RQ2) is whether mining <i>expands</i> after a takeover: takeover dates from ACLED, matched cell by cell to imagery.</p>`,
    callouts: [
      { at: [-3.0, 14.55], t: 'Koro–Douentza', d: 'Gold sites taxed via zakat.' },
      { at: [0.45, 12.6], t: 'Eastern Burkina', d: 'JNIM around gold mines since 2019.' },
    ],
  },
  {
    title: 'Cattle: from zakat to coastal markets', rq: ['RQ3'],
    bounds: [-8.6, 6.2, 3.8, 15.4], imagery: 'ESRI', month: '2025-06',
    html: `
      <p>JNIM takes cattle as <i>zakat</i>: in January 2023 whole herds were seized around Diapaga. Stolen cattle are laundered through markets in Upper West Ghana and Bounkani (Côte d’Ivoire) before sale further south.</p>
      <div class="look"><b>What to look for</b><ul>
        <li>The <b>animated green line</b> is an <span class="chip k-inferred">inferred</span> corridor, flowing toward the coast. Clingendael calls the coastal leg a knowledge gap.</li>
        <li>In ${T('2025-06', 'Jun 2025')} JNIM bubbles and new-ground rings appear along the Burkina–Ghana–Côte d’Ivoire border, the same belt the corridor crosses.</li>
        <li>Photos: ${P('cattle', 'Niamana livestock market')} ${P('djenne', 'market day in Djenné')}.</li>
      </ul></div>
      <p class="limits">Not all rustling is JNIM’s: state-armed VDP militias also steal cattle. Sayari has no cattle trade records for Burkina, so customs data can’t settle this.</p>`,
    callouts: [
      { at: [1.79, 12.07], t: 'Diapaga', d: 'Herds seized as zakat, Jan 2023.' },
      { at: [-2.5, 10.06], t: 'Upper West Ghana', d: 'Laundering markets.' },
    ],
  },
  {
    title: 'The state’s gold: a Russian-backed refinery at Senou', rq: ['RQ1'],
    bounds: [-8.04, 12.48, -7.88, 12.6], imagery: 'HLS_S30', tone: 'natural', swipe: true, L: '2024-11-10', R: '2026-11-07', month: '2026-10',
    html: `
      <p>In June 2025 Mali’s junta laid the cornerstone of SOROMA-SA, a 200-tonne-a-year gold refinery owned 62% by the state and partly by Russia’s Yadran Group, near Bamako airport, next to the Russian base CSIS identified from imagery.</p>
      <div class="look"><b>Drag the divider</b><ul>
        <li>Left is <b>10 Nov 2024</b>, before construction; right is <b>7 Nov 2026</b>.</li>
        <li>A <b>new perimeter track</b> encloses ground north-west of the runway in 2026.</li>
        <li>The 5-hectare plant is under two pixels wide at 30 m. Switch imagery to <b>High-res mosaic</b> or open <b>Copernicus</b> to look for buildings.</li>
      </ul></div>
      <p class="limits">This gives the Russian side of RQ1 a physical trace. What the refinery is for (raising state revenue, or channelling payment to Russia) is a question for documents, not imagery.</p>`,
    callouts: [
      { at: [-7.962, 12.57], t: 'New perimeter', d: 'Absent in 2024, visible in 2026.' },
      { at: [-7.948, 12.536], t: 'Airport & Russian base', d: 'CSIS imagery analysis.' },
    ],
  },
  {
    title: 'Following the money out of the Sahel', rq: ['RQ1', 'RQ5', 'RQ6'],
    bounds: [-20, -6, 80, 46], imagery: 'BM', tone: 'natural', month: '2026-01',
    html: `
      <p>Customs records in <b>Sayari</b> trace Malian gold to three destinations. The strongest lead: <b>61 shipments</b> (Nov 2024 – Feb 2026) to Thaba Investments in Entebbe, which Sayari links to African Gold Refinery, sanctioned by the US in 2022. Bloomberg reported in Oct 2026 that they share suppliers and a shipper.</p>
      <div class="look"><b>What to look for</b><ul>
        <li>Animated arcs are live routes: <span class="chip k-records">records</span>, actual shipments rather than estimates. Faint arcs are historic: Turkey (2019–22) and India (2023).</li>
        <li>Compare ${T('2024-09', 'Sep 2024')}, before the Uganda route, with ${T('2026-01', 'Jan 2026')}.</li>
      </ul></div>
      <p class="limits">Thaba and Alain Goetz deny any link. Shipper names in the records are garbled and declared origins include Burkina Faso and South Africa. Treat it as a lead for RQ5’s mirror-statistics test, not a finding.</p>`,
    callouts: [
      { at: [32.44, 0.05], t: 'Entebbe', d: 'Thaba Investments: 61 shipments.' },
      { at: [28.98, 41.01], t: 'Istanbul', d: '17 shipments, 2019–22.' },
    ],
  },
  {
    title: 'What satellites can’t see, and what to do next', rq: ['RQ4', 'RQ6'],
    bounds: [-12.5, 8.4, 4.8, 21.4], imagery: 'ESRI', month: '2026-10',
    html: `
      <p>Hawala transfers and cash settlements leave no trace from orbit, and neither do people: free imagery resolves 10–30 m. Every claim about money here rests on a trail of goods (tankers, herds, pits, refineries, shipments) and on the people who report them.</p>
      <div class="look"><b>Next steps</b><ul>
        <li>Match UCDP/ACLED events to takeover dates to see whether the RQ2 event study has enough cases.</li>
        <li>Test the Mali→Uganda gold lead with UN Comtrade mirror statistics (RQ5).</li>
        <li>Re-run the Dori–Sebba and Senou comparisons at 10 m, and pull FIRMS fire data.</li>
      </ul></div>
      <p class="limits"><b>Ethics:</b> mapping exact sites tied to named armed groups can endanger miners and their communities. That is why this map stops at the grid, the ring and the town.</p>`,
    callouts: [],
  },
];
