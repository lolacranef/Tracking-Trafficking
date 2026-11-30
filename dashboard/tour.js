// Guided tour. Each step frames the map, chooses imagery and dates, sets the
// overlay date, and pins callouts that tell the reader what to look at.
// bounds: [west, south, east, north]. Buttons with data-time="YYYY-MM" move the timeline.
window.TOUR = [
  {
    title: 'Start here: one territory, two war economies',
    bounds: [-12.5, 8.6, 4.8, 21.2], imagery: 'ESRI', swipe: false, asOf: '2026-11',
    html: `
      <p>This map shows how commodities fund both sides of the war in the central Sahel: JNIM, al-Qaeda’s affiliate, through taxing territory, and the juntas with Russia’s Africa Corps through state resource deals.</p>
      <div class="look"><b>How to use it</b><ul>
        <li><b>Next →</b> moves through ten stops. Each one moves the map and tells you what to look at.</li>
        <li><b>Click any shape</b> for its sources and how confident we are.</li>
        <li><b>The timeline</b> at the bottom replays control changes since 2023.</li>
        <li>On imagery steps, <b>drag the white divider</b> to compare two dates.</li>
      </ul></div>
      <p class="limits">Control here is fluid and reporting is restricted. The zones are an informed sketch of late 2026, drawn on a coarse grid, not a front line.</p>`,
    callouts: [],
  },
  {
    title: 'Who holds the ground',
    bounds: [-12.5, 9.2, 4.8, 21.2], imagery: 'ESRI', swipe: false, asOf: '2026-11',
    html: `
      <p><b style="color:var(--jnim)">JNIM</b> controls the countryside of central Mali and northern and eastern Burkina Faso, and pushes toward Benin and Togo. <b style="color:var(--issp)">ISSP</b> holds most of the Ménaka region and fights JNIM in the tri-border area. The <b style="color:var(--state)">juntas and Africa Corps</b> hold the capitals and garrison towns, which are often islands inside jihadist-held countryside.</p>
      <div class="look"><b>What to look for</b><ul>
        <li>Solid cells mean <i>control</i>: the group taxes, judges and polices. Pale cells mean <i>influence</i>.</li>
        <li>Striped cells are <i>contested</i>, coloured by both rivals.</li>
        <li>Blue circles are state-held towns. Notice how few there are outside the capitals.</li>
      </ul></div>
      <p class="limits">Crisis Group: JNIM holds “vast areas in northern, central, southern and western Mali”, and 8 of its 10 administrative regions are in Mali. Estimates for Burkina range from 40% to 60% depending on how “control” is defined.</p>`,
    callouts: [
      { at: [-4.1, 14.9], t: 'JNIM heartland', d: 'Katiba Macina governs the inner Niger delta.' },
      { at: [2.9, 16.3], t: 'ISSP territory', d: 'Most of Ménaka region since 2023.' },
      { at: [1.6, 19.4], t: 'FLA holds Kidal', d: 'Since April 2026.' },
    ],
  },
  {
    title: 'April 2026: the north changes hands',
    bounds: [-3.5, 14.2, 5.0, 21.0], imagery: 'ESRI', swipe: false, asOf: '2026-03',
    html: `
      <p>On 25–26 April 2026, JNIM and the Azawad Liberation Front (FLA) attacked in a coordinated offensive. Africa Corps negotiated its own exit from Kidal, Aguelhok and Tessalit; Tessit and Ber were abandoned; ISSP took the Labbezanga border fort.</p>
      <div class="look"><b>Compare</b><ul>
        <li><button class="btn small" data-time="2026-03">Show March 2026</button> Kidal is contested between the state and the FLA.</li>
        <li><button class="btn small primary" data-time="2026-05">Show May 2026</button> Kidal is FLA-held, and the withdrawn posts appear as crossed rings.</li>
      </ul></div>
      <p>In July JNIM and the FLA besieged the Anéfis camp; a relief convoy was ambushed and a Russian helicopter was shot down.</p>
      <p class="limits">This is the clearest test of what Russia’s presence buys the junta: Africa Corps protected its own people and left.</p>`,
    callouts: [
      { at: [1.41, 18.44], t: 'Kidal', d: 'Africa Corps left on 27 Apr under FLA escort.' },
      { at: [0.99, 14.96], t: 'Labbezanga', d: 'Fort taken by ISSP, 28 Apr.' },
    ],
  },
  {
    title: 'Fuel as a weapon: the blockade of Bamako',
    bounds: [-13.2, 9.6, -3.6, 15.9], imagery: 'ESRI', swipe: false, asOf: '2026-11',
    html: `
      <p>Since 3 September 2025 JNIM has enforced an embargo on fuel entering southern Mali, burning tankers on the roads from Senegal, Guinea and Côte d’Ivoire. More than 300 tankers had been destroyed by June 2026. The army has answered with escorted convoys of hundreds of trucks.</p>
      <div class="look"><b>What to look for</b><ul>
        <li><b>Dashed red-orange lines</b> are the interdicted fuel axes; flame markers are documented attacks.</li>
        <li>The pale JNIM band marks <span class="chip k-inferred">inferred</span> reach: where it can interdict, not where it governs.</li>
        <li>Drag the timeline back to <button class="btn small" data-time="2025-08">Aug 2025</button> and the corridors disappear.</li>
      </ul></div>
      <p class="limits">Fuel is also JNIM’s supply line: in the W-Arly-Pendjari parks, smugglers trade fuel to the group for passage (see the cattle stop).</p>`,
    callouts: [
      { at: [-11.7, 14.5], t: 'Diboli–Kayes', d: 'Convoy wiped out, 29 Jan 2026.' },
      { at: [-5.65, 10.9], t: 'Fachoribougou', d: 'Tanker attack, 6 Nov 2025.' },
    ],
  },
  {
    title: 'Reading a convoy route from space: Dori–Sebba',
    bounds: [-0.3, 13.2, 0.8, 14.2], imagery: 'HLS_S30', swipe: true, L: '2024-11-11', R: '2026-11-01', asOf: '2026-11',
    html: `
      <p>Human Rights Watch documented burned hamlets along this convoy route using satellite imagery. This step shows what free 30 m Sentinel-2 imagery can and cannot add.</p>
      <div class="look"><b>Drag the divider</b><ul>
        <li>Left is <b>11 Nov 2024</b>, right is <b>1 Nov 2026</b>, both early dry season.</li>
        <li>The <b>dark patches</b> are burn scars. Their footprint shifts between years, which tells you fires happened but not who set them.</li>
        <li>Individual hamlets are a few pixels across at 30 m. Use <b>Copernicus</b> (10 m) in the toolbar, or <b>FIRMS</b> for dated fire detections to match against ACLED events.</li>
      </ul></div>
      <p class="limits">This is the limit Witmer (2015) describes, and why the RQ2 event study needs 10 m imagery or FIRMS data.</p>`,
    callouts: [
      { at: [0.42, 13.9], t: 'Burn scars', d: 'Dark ground; footprint changes between years.' },
      { at: [-0.03, 14.03], t: 'Dori', d: 'State-held start of the route.' },
      { at: [0.53, 13.43], t: 'Sebba', d: 'End of the convoy route.' },
    ],
  },
  {
    title: 'Gold under JNIM: taxing the mines',
    bounds: [-4.8, 11.4, 2.8, 16.4], imagery: 'ESRI', swipe: false, asOf: '2026-11',
    html: `
      <p>JNIM levies <i>zakat</i> on artisanal gold miners, often less than corrupt officials charged, which buys it local support. In the N’Abaw goldfield about 2,000 miners work a JNIM-controlled site.</p>
      <div class="look"><b>What to look for</b><ul>
        <li><b>Gold rings</b> mark mining areas where taxation is documented. They are deliberately approximate, not site pins.</li>
        <li>Switch imagery to <b>Sentinel-2</b>, zoom into a ring, and compare years: new pits and bare ground are what the RQ2 change-detection method measures.</li>
      </ul></div>
      <p class="limits">The open question (RQ2) is whether mining <i>expands</i> after a takeover. That needs takeover dates from ACLED matched to imagery, cell by cell.</p>`,
    callouts: [
      { at: [-3.0, 14.55], t: 'Koro–Douentza', d: 'Gold sites taxed via zakat.' },
      { at: [0.45, 12.6], t: 'Eastern Burkina', d: 'JNIM around gold mines since 2019.' },
    ],
  },
  {
    title: 'Cattle: from zakat to coastal markets',
    bounds: [-4.6, 6.2, 3.8, 15.4], imagery: 'ESRI', swipe: false, asOf: '2026-11',
    html: `
      <p>JNIM takes cattle as <i>zakat</i>: in January 2023 whole herds were seized around Diapaga. Stolen cattle are then laundered through markets in Upper West Ghana and Bounkani (Côte d’Ivoire) before sale further south.</p>
      <div class="look"><b>What to look for</b><ul>
        <li>The <b>green dotted line</b> is an <span class="chip k-inferred">inferred</span> corridor. Clingendael calls the coastal leg a knowledge gap, so it is a hypothesis for RQ3.</li>
        <li><b>Fuel</b> flows the other way: the dashed line from Malanville through Park W is the smuggling route that supplies JNIM.</li>
      </ul></div>
      <p class="limits">Not all rustling is JNIM’s: state-armed VDP militias also steal cattle. Sayari has no cattle trade records for Burkina, so customs data can’t settle this.</p>`,
    callouts: [
      { at: [1.79, 12.07], t: 'Diapaga', d: 'Herds seized as zakat, Jan 2023.' },
      { at: [-2.5, 10.06], t: 'Upper West Ghana', d: 'Laundering markets.' },
    ],
  },
  {
    title: 'The state’s gold: a Russian-backed refinery at Senou',
    bounds: [-8.04, 12.48, -7.88, 12.6], imagery: 'HLS_S30', swipe: true, L: '2024-11-10', R: '2026-11-07', asOf: '2026-11',
    html: `
      <p>In June 2025 Mali’s junta laid the cornerstone of SOROMA-SA, a 200-tonne-a-year gold refinery owned 62% by the state and partly by Russia’s Yadran Group, near Bamako airport, next to the Russian base CSIS identified from imagery.</p>
      <div class="look"><b>Drag the divider</b><ul>
        <li>Left is <b>10 Nov 2024</b>, before construction; right is <b>7 Nov 2026</b>.</li>
        <li>A <b>new perimeter track</b> encloses ground north-west of the runway in 2026.</li>
        <li>The 5-hectare plant itself is under two pixels wide at 30 m. Switch imagery to <b>High-res mosaic</b> or open <b>Copernicus</b> to look for buildings.</li>
      </ul></div>
      <p class="limits">This gives the Russian side of RQ1 a physical trace. What the refinery is for (raising state revenue, or channelling payment to Russia) is a question for documents, not imagery.</p>`,
    callouts: [
      { at: [-7.962, 12.57], t: 'New perimeter', d: 'Absent in 2024, visible in 2026.' },
      { at: [-7.948, 12.536], t: 'Airport & Russian base', d: 'CSIS imagery analysis.' },
    ],
  },
  {
    title: 'Following the money out of the Sahel',
    bounds: [-20, -6, 80, 46], imagery: 'BM', swipe: false, asOf: '2026-11',
    html: `
      <p>Customs records in <b>Sayari</b> trace Malian gold to three destinations. The strongest lead: <b>61 shipments</b> (Nov 2024 – Feb 2026) to Thaba Investments in Entebbe, which Sayari links to African Gold Refinery, sanctioned by the US in 2022. Bloomberg reported in Oct 2026 that the two share suppliers and a shipper.</p>
      <div class="look"><b>What to look for</b><ul>
        <li>Arcs are <span class="chip k-records">records</span>: actual shipments, not estimates.</li>
        <li>Move the timeline to <button class="btn small" data-time="2022-03">Mar 2022</button>, <button class="btn small" data-time="2023-08">Aug 2023</button> and <button class="btn small primary" data-time="2026-01">Jan 2026</button> to see the route shift from Turkey to India to Uganda.</li>
      </ul></div>
      <p class="limits">Thaba and Alain Goetz deny any link. Shipper names in the records are garbled and declared origins include Burkina Faso and South Africa. Treat it as a lead for RQ5’s mirror-statistics test, not a finding.</p>`,
    callouts: [
      { at: [32.44, 0.05], t: 'Entebbe', d: 'Thaba Investments: 61 shipments.' },
      { at: [28.98, 41.01], t: 'Istanbul', d: '17 shipments, 2019–22.' },
    ],
  },
  {
    title: 'What satellites can’t see, and what to do next',
    bounds: [-12.5, 8.6, 4.8, 21.2], imagery: 'ESRI', swipe: false, asOf: '2026-11',
    html: `
      <p>Hawala transfers and cash settlements leave no trace from orbit. Every claim about money here rests on a trail of goods (tankers, herds, pits, refineries, shipments) and on the people who report them.</p>
      <div class="look"><b>Next steps</b><ul>
        <li>Count ACLED territory-transfer events to see whether the RQ2 event study has enough cases.</li>
        <li>Test the Mali→Uganda gold lead with UN Comtrade mirror statistics (RQ5).</li>
        <li>Re-run the Dori–Sebba and Senou comparisons at 10 m, and pull FIRMS fire data.</li>
      </ul></div>
      <p class="limits"><b>Ethics:</b> mapping exact sites tied to named armed groups can endanger miners and their communities. That is why this map stops at the grid and the ring.</p>`,
    callouts: [],
  },
];
