// Sahel War Economies: map data
// -----------------------------------------------------------------------------
// Every feature carries: what it is, who it concerns, since/until dates (so the
// time slider can show change), a confidence level, the KIND of evidence
// (satellite | records | reporting | inferred) and its sources.
//
// Zones are deliberately coarse. They are hand-drawn from the sources cited and
// rendered as a 0.25° grid (~27 km), never as site-level pins (see the ethics
// rule in sahel-research-questions.md). They are indicative, not a survey.
// Coordinates are [lon, lat].

window.SAHEL = (() => {
  const S = {
    crisis: { t: 'Crisis Group, Understanding JNIM’s Expansion beyond the Sahel (Report 321, Feb 2026)', u: 'https://www.crisisgroup.org/rpt/africa/sahel-west-africa/321-le-jnim-et-le-dilemme-de-lexpansion-au-dela-du-sahel' },
    ctp: { t: 'Critical Threats, Salafi-jihadi areas of operation in West Africa', u: 'https://www.criticalthreats.org/analysis/salafi-jihadi-areas-of-operation-in-west-africa-interactive-map-and-campaign-analysis' },
    soufan: { t: 'Soufan Center, The Islamic State’s Growing Footprint in the Sahel (Jun 2026)', u: 'https://thesoufancenter.org/wp-content/uploads/2026/06/TSC-IssueBrief-The-Islamic-States-Growing-Footprint-in-the-Sahel.pdf' },
    sahelwatch: { t: 'Sahel Watch, ISGS in 2026', u: 'https://sahel.watch/en/isgs-islamic-state-sahel-issp-2026' },
    acledBenin: { t: 'ACLED, New frontlines: Benin, Niger and Nigeria borderlands', u: 'https://acleddata.com/report/new-frontlines-jihadist-expansion-reshaping-benin-niger-and-nigeria-borderlands' },
    adf: { t: 'ADF Magazine, JNIM presses into coastal states (Mar 2026)', u: 'https://adf-magazine.com/2026/03/jnim-presses-into-coastal-states' },
    clingWAP: { t: 'Clingendael, Explaining JNIM expansion into Benin (2022)', u: 'https://www.clingendael.org/pub/2022/conflict-in-the-penta-border-area/3-explaining-jnim-expansion-into-benin' },
    gitocRB6: { t: 'GI-TOC Risk Bulletin #6: W-Arly-Pendjari fuel smuggling (Jan 2023)', u: 'https://riskbulletins.globalinitiative.net/wea-obs-006/03-jnim-consolidated-its-presence-in-the-central-sahel-in-2022.html' },
    gitocJNIM: { t: 'GI-TOC & ACLED, JNIM and illicit economies in West Africa (Oct 2023)', u: 'https://acleddata.com/system/files/2025-06/jnim-non-state-armed-groups-and-illicit-economiesin-wwest-africa-gi-toc-acled-october-2023.pdf' },
    jied: { t: 'Journal of Illicit Economies & Development, JNIM’s transplantation into Mopti', u: 'https://jied.lse.ac.uk/articles/10.31389/jied.253' },
    gitocCattle: { t: 'GI-TOC, Cattle rustling in the Burkina–Côte d’Ivoire–Ghana tri-border area (Jul 2025)', u: 'https://globalinitiative.net/wp-content/uploads/2025/07/Flore-Berger-Cattle-rustling-and-insecurity-Dynamics-in-the-tri-border-area-between-Burkina-Faso-Côte-dIvoire-and-Ghana-GI-TOC-July-2025.v3.pdf' },
    clingCattle: { t: 'Clingendael, Cattle wahala (2025)', u: 'https://www.clingendael.org/pub/2025/cattle-wahala/1-introduction' },
    blockadeWiki: { t: 'Mali fuel blockade (overview, with event citations)', u: 'https://en.wikipedia.org/wiki/Mali_fuel_blockade' },
    seneweb: { t: 'Seneweb, How JNIM turned fuel into a weapon (Dakar axis, 29 Jan 2026)', u: 'https://www.seneweb.com/en/news/Dossier/le-mali-a-genoux-comment-le-jnim-a-fait-du-carburant-une-arme-de-guerre-economique-12_n_488509.html' },
    asaKayes: { t: 'African Security Analysis, Kayes RN1 convoy ambush (14 Sep 2025)', u: 'https://www.africansecurityanalysis.com/updates/mali-jnim-s-kayes-blockade-deepens-ambush-threats-and-state-response' },
    escort: { t: 'Streamline Feed, 900+ tankers reach Bamako under escort (Sep 2026)', u: 'https://streamlinefeed.co.ke/news/fuel-returns-to-bamako-as-military-convoys-break-jihadist-blockade' },
    unodcFuel: { t: 'UNODC, Fuel trafficking in the Sahel (2023)', u: 'https://www.ecoi.net/en/file/local/2088250/TOCTA_Sahel_fuel_2023.pdf' },
    eia: { t: 'EIA, Poached Timber: Mali kosso rosewood to China (2022)', u: 'https://eia.org/wp-content/uploads/2022/05/EIA_US_Mali_Timber_report_0422_FINAL.pdf' },
    offensives: { t: '2026 Mali offensives (overview, with event citations)', u: 'https://en.wikipedia.org/wiki/2026_Mali_offensives' },
    bbcKidal: { t: 'BBC, Russia’s Africa Corps confirms withdrawal from Kidal (Apr 2026)', u: 'https://www.bbc.com/news/articles/c3w3wyq4v14o' },
    anefis: { t: 'Modern Ghana, Anéfis siege and Tabrichat ambush (Jul 2026)', u: 'https://www.modernghana.com/news/1512655/central-african-republic-another-defeat-for-the.amp' },
    issp: { t: 'Islamic State – Sahel Province (overview; Labbezanga, Apr 2026)', u: 'https://en.wikipedia.org/wiki/Islamic_State_–_Sahel_Province' },
    menaka: { t: 'HiWars / AP / Reuters, ISSP attack in Ménaka, 48+ dead (Oct 2026)', u: 'https://hiwars.com/en/intel/issp-strikes-mnaka-in-mali-48-dead-reveal-the-war' },
    bbcRefinery: { t: 'BBC, Mali begins building Russian-backed gold refinery (Jun 2025)', u: 'https://www.bbc.com/news/articles/c98w49220rko' },
    biRefinery: { t: 'Business Insider Africa, SOROMA-SA refinery near Bamako airport', u: 'https://africa.businessinsider.com/local/markets/mali-strikes-gold-refining-deal-with-russia-to-curb-export-losses/mzl3y9y' },
    csis: { t: 'CSIS, Base development in Mali (satellite imagery)', u: 'https://www.csis.org/analysis/base-development-mali-indicates-continued-russian-involvement' },
    c4ads: { t: 'C4ADS, Africa Corps flight analysis (Aug 2026)', u: 'https://c4ads.org/?p=6693' },
    hrw: { t: 'Human Rights Watch, burned hamlets on the Dori–Sebba route', u: 'https://www.hrw.org/modal/113489' },
    sayariThaba: { t: 'Sayari Graph: Thaba Investments Ltd (61 Mali→Uganda gold shipments)', u: 'https://graph.sayari.com/resource/entity/_rdvX0CfjJlyIDpAmGCYFg' },
    sayariAGR: { t: 'Sayari Graph: African Gold Refinery Ltd (OFAC SDN 32791)', u: 'https://graph.sayari.com/resource/entity/wHCfR7GV1D6xQAltLq_b4w' },
    treasury: { t: 'U.S. Treasury, sanctions on Alain Goetz & African Gold Refinery (Mar 2022)', u: 'https://home.treasury.gov/news/press-releases/jy0664' },
    bloomberg: { t: 'Bloomberg via Uganda Business News, Thaba & the sanctioned network (Oct 2026)', u: 'https://ugbusiness.com/2026/10/economy/commodities/nearly-half-of-ugandas-gold-exports-come-from-firm-bloomberg-links-to-sanctioned-network' },
    sayariIndia: { t: 'Sayari Graph: Bright Metal Refiners (Mali gold doré, 2023)', u: 'https://graph.sayari.com/resource/entity/1uyLR7t1FtnI9RBW7AoIdA' },
    sayariTurkey: { t: 'Sayari Graph: Turan Kıymetli Madenler (Mali gold, 2021–22)', u: 'https://graph.sayari.com/resource/entity/sFEG3gvGJA2_Iv2KQuipTQ' },
    unMT: { t: 'UN Monitoring Team, 37th report S/2026/44', u: 'https://www.ecoi.net/en/document/2143431.html' },
    ransom: { t: 'Reuters via Al-Monitor, $50m ransom funded al-Qaeda’s Mali offensive (Aug 2026)', u: 'https://al-monitor.com/originals/2026/08/50-million-hostage-ransom-funded-al-qaedas-mali-offensive-un-says' },
    research: { t: 'Project document: sahel-research-questions.md', u: '../sahel-research-questions.md' },
    dwKidal: { t: 'DW / AFP / Reuters, Mali junta forces retake strategic town of Kidal (7 Oct 2026)', u: 'https://allafrica.com/stories/202610070174.html' },
    ucdp: { t: 'UCDP Georeferenced Event Dataset 26.1 + Candidate Events (Jan–Oct 2026)', u: 'https://ucdp.uu.se/downloads/' },
    commons: { t: 'Wikimedia Commons (freely licensed photographs; credits on each photo)', u: 'https://commons.wikimedia.org/' },
  };

  // Actors. Colours validated for colour-vision deficiency on the dark surface
  // (JNIM / State / ISSP pass all-pairs). FLA is a neutral with a dashed edge
  // and is always labelled, so it never relies on colour alone.
  const ACTORS = {
    JNIM:  { name: 'JNIM (al-Qaeda affiliate)', color: '#d28e05' },
    STATE: { name: 'Juntas + Russia’s Africa Corps', color: '#338ced' },
    ISSP:  { name: 'Islamic State Sahel (ISSP)', color: '#e24d8b' },
    FLA:   { name: 'Azawad Liberation Front (FLA)', color: '#cfcfcf' },
  };

  // Zones: order = drawing priority (first match wins for each grid cell).
  // level: control | influence | contested (contested lists two actors).
  const ZONES = [
    { id: 'bamako', name: 'Bamako and its ring', actors: ['STATE'], level: 'control', circle: [-8.0, 12.64, 70], conf: 'high', kind: 'reporting',
      note: 'The capital stays under junta control, protected by Africa Corps, but JNIM’s fuel blockade (since Sep 2025) and the 25 Apr 2026 attack that killed the defence minister show the ring is porous.', src: ['blockadeWiki', 'offensives'] },
    { id: 'ouaga', name: 'Ouagadougou', actors: ['STATE'], level: 'control', circle: [-1.53, 12.37, 50], conf: 'high', kind: 'reporting', note: 'Burkinabè junta seat.', src: ['crisis'] },
    { id: 'niamey', name: 'Niamey', actors: ['STATE'], level: 'control', circle: [2.11, 13.51, 45], conf: 'high', kind: 'reporting', note: 'Nigerien junta seat.', src: ['crisis'] },

    { id: 'kidal-pre', name: 'Kidal region (Adrar des Ifoghas)', actors: ['FLA', 'STATE'], level: 'contested', until: '2026-04-26', conf: 'medium', kind: 'reporting',
      poly: [[-1.0,17.7],[2.0,17.3],[4.2,18.3],[4.2,19.8],[3.2,20.6],[1.2,21.2],[-0.8,20.0]],
      note: 'From Nov 2023 the army and Wagner/Africa Corps held Kidal town and the Tessalit–Aguelhok posts; the separatists kept the countryside.', src: ['offensives'] },
    { id: 'kidal-post', name: 'Kidal region (Adrar des Ifoghas)', actors: ['FLA'], level: 'control', since: '2026-04-26', until: '2026-10-06', conf: 'medium', kind: 'reporting',
      poly: [[-1.0,17.7],[2.0,17.3],[4.2,18.3],[4.2,19.8],[3.2,20.6],[1.2,21.2],[-0.8,20.0]],
      note: 'After the coordinated JNIM–FLA offensive of 25–26 Apr 2026, Africa Corps negotiated its exit from Kidal, Aguelhok and Tessalit. The FLA holds Kidal; JNIM fights alongside it but the two are distinct.', src: ['offensives', 'bbcKidal'] },
    { id: 'kidal-oct', name: 'Kidal region (Adrar des Ifoghas)', actors: ['FLA', 'STATE'], level: 'contested', since: '2026-10-06', conf: 'medium', kind: 'reporting',
      poly: [[-1.0,17.7],[2.0,17.3],[4.2,18.3],[4.2,19.8],[3.2,20.6],[1.2,21.2],[-0.8,20.0]],
      note: 'On 6 Oct 2026 the FLA announced a “controlled withdrawal” and the army re-entered Kidal town with Africa Corps after air–ground operations. Analysts call it symbolic: the countryside, Tessalit and Tinzaouaten remain rebel and JNIM support zones.', src: ['dwKidal', 'offensives'] },

    { id: 'menaka', name: 'Ménaka region (countryside)', actors: ['ISSP'], level: 'control', since: '2023-03-01', conf: 'high', kind: 'reporting',
      poly: [[1.3,14.95],[2.6,14.75],[4.2,15.6],[4.3,17.0],[3.0,17.2],[1.8,16.6],[1.0,15.8]],
      note: 'ISSP has held most of the region since early 2023; Ménaka town itself stays with the army and Africa Corps. ISSP killed at least 48 people in villages here in Oct 2026.', src: ['soufan', 'menaka'] },
    { id: 'oudalan', name: 'Oudalan / Séno (NE Burkina Faso)', actors: ['JNIM', 'ISSP'], level: 'contested', conf: 'medium', kind: 'reporting',
      poly: [[-0.4,14.2],[0.4,14.0],[1.1,14.6],[0.7,15.1],[-0.3,15.1]],
      note: 'Both jihadist groups contest this area and clash with each other (inter-jihadi skirmishes).', src: ['ctp', 'sahelwatch'] },
    { id: 'tillaberi', name: 'Tillabéri north / Ansongo–Labbezanga', actors: ['ISSP', 'JNIM'], level: 'contested', conf: 'medium', kind: 'reporting',
      poly: [[0.2,14.05],[1.4,13.65],[2.8,14.2],[4.0,15.1],[2.6,14.75],[1.3,14.95],[0.5,15.0]],
      note: 'Niger’s deadliest region. ISSP is strongest here, and its rivalry with JNIM shifted to Tillabéri and Dosso in 2026.', src: ['sahelwatch', 'soufan'] },

    { id: 'central-mali', name: 'Central Mali: inner Niger delta, Bandiagara, Koro, Douentza', actors: ['JNIM'], level: 'control', conf: 'high', kind: 'reporting',
      poly: [[-6.0,13.6],[-4.6,13.3],[-3.0,13.4],[-1.9,14.2],[-1.6,15.2],[-2.6,15.7],[-4.4,15.7],[-5.6,15.2],[-6.3,14.4]],
      note: 'Katiba Macina’s heartland. JNIM governs the countryside (courts, zakat, movement rules); the army holds towns such as Mopti–Sévaré, Bandiagara and Douentza.', src: ['crisis', 'ctp', 'jied'] },
    { id: 'n-burkina', name: 'Northern & north-central Burkina Faso (Soum, Sahel)', actors: ['JNIM'], level: 'control', conf: 'high', kind: 'reporting',
      poly: [[-2.4,13.2],[-0.9,12.9],[0.4,13.3],[0.3,14.0],[-0.4,14.2],[-1.0,14.8],[-2.0,14.6],[-2.6,14.0]],
      note: 'Djibo and Dori remain state-held but besieged; JNIM moves freely through Soum. Estimates of JNIM control in Burkina range from ~40% “effective control” to 60% “influence or control”, depending on definition.', src: ['ctp', 'crisis', 'research'] },
    { id: 'e-burkina', name: 'Eastern Burkina Faso (Est region, Arly)', actors: ['JNIM'], level: 'control', conf: 'high', kind: 'reporting',
      poly: [[-0.2,11.1],[1.0,11.0],[2.3,11.4],[2.4,12.3],[1.6,13.0],[0.4,13.1],[-0.3,12.4]],
      note: 'JNIM’s launchpad toward Benin and Togo; Crisis Group reports it may become a mantiqa (administrative region) of its own.', src: ['crisis', 'acledBenin', 'adf'] },
    { id: 'sw-niger', name: 'South-west Niger (Torodi, Say, Park W)', actors: ['JNIM'], level: 'influence', conf: 'medium', kind: 'reporting',
      poly: [[1.2,12.2],[2.4,12.3],[2.9,13.0],[1.9,13.4],[1.1,13.0]],
      note: 'JNIM stages regular attacks here and uses it as a staging ground toward the Benin–Nigeria border.', src: ['acledBenin', 'crisis'] },
    { id: 'wap', name: 'W-Arly-Pendjari parks, northern Benin & Togo', actors: ['JNIM'], level: 'influence', since: '2022-01-01', conf: 'medium', kind: 'reporting',
      poly: [[0.0,11.1],[1.0,11.0],[2.3,11.4],[2.4,12.2],[3.0,11.9],[3.7,11.6],[3.6,10.9],[2.4,10.5],[1.0,10.4],[0.2,10.6]],
      note: 'JNIM took near-complete control of Benin’s part of Park W in 2022 and has consolidated in northern Benin and southern Dosso since 2024. Attacks in northern Benin rose from 22 (2021) to 176 (2024).', src: ['acledBenin', 'clingWAP', 'adf'] },
    { id: 'w-burkina', name: 'Western Burkina Faso (Boucle du Mouhoun)', actors: ['JNIM'], level: 'influence', conf: 'medium', kind: 'reporting',
      poly: [[-5.2,11.5],[-3.6,11.0],[-2.6,11.6],[-2.6,13.0],[-3.6,13.6],[-4.6,13.3],[-5.4,12.4]],
      note: 'Katiba Macina operates into western Burkina; Crisis Group lists the west among JNIM’s held swathes.', src: ['ctp', 'crisis'] },
    { id: 'n-mali', name: 'Timbuktu countryside & Gourma', actors: ['JNIM'], level: 'influence', conf: 'medium', kind: 'reporting',
      poly: [[-5.5,15.7],[-2.6,15.7],[-1.6,15.2],[-0.2,15.4],[0.4,16.6],[-1.0,17.6],[-3.0,17.4],[-5.0,16.8]],
      note: 'JNIM controls “vast areas in northern Mali”; the army and Africa Corps hold Timbuktu and Gao towns. Tessit (Apr 2026) and Ber were abandoned by the state.', src: ['crisis', 'offensives'] },
    { id: 'sw-mali', name: 'Southern & western Mali (the blockade belt)', actors: ['JNIM'], level: 'influence', since: '2025-09-03', conf: 'low', kind: 'inferred',
      poly: [[-12.0,13.0],[-10.5,12.2],[-8.6,11.2],[-6.6,10.6],[-5.2,10.6],[-5.0,11.6],[-5.6,12.8],[-6.3,13.6],[-7.5,14.6],[-9.5,15.4],[-11.5,15.2]],
      note: 'INFERRED: the area across which JNIM has enforced its fuel blockade on the Senegal, Guinea and Côte d’Ivoire road axes since Sep 2025. It marks interdiction reach, not administration.', src: ['blockadeWiki', 'seneweb', 'crisis'] },
  ];

  // Lines. type: fuel-block | fuel-smuggle | cattle | timber | convoy | gold-export
  const LINES = [
    { id: 'rn1', type: 'fuel-block', name: 'Dakar–Kayes–Bamako fuel axis (RN1)', actor: 'JNIM', since: '2025-09-14', conf: 'high', kind: 'reporting',
      path: [[-12.22,14.46],[-11.98,14.53],[-11.43,14.45],[-10.3,13.9],[-9.49,13.04],[-8.0,12.64]],
      note: 'JNIM ambushed 80+ tankers near Kayes on 14 Sep 2025 and wiped out a convoy between Diboli and Kayes on 29 Jan 2026. More than 300 tankers had been destroyed across the blockade by Jun 2026.', src: ['asaKayes', 'seneweb', 'escort'] },
    { id: 'ci-axis', type: 'fuel-block', name: 'Côte d’Ivoire–Sikasso–Bamako fuel axis', actor: 'JNIM', since: '2025-09-03', conf: 'high', kind: 'reporting',
      path: [[-5.62,10.48],[-5.65,10.9],[-5.67,11.32],[-7.48,11.42],[-8.0,12.64]],
      note: 'Attack geolocated to Fachoribougou (6 Nov 2025). Escorted convoys from Côte d’Ivoire via Bougouni kept Bamako supplied: 1,200+ tankers by early 2026, 900+ on 30 Aug 2026 alone.', src: ['blockadeWiki', 'escort'] },
    { id: 'wap-fuel', type: 'fuel-smuggle', name: 'Benin → Burkina fuel smuggling via the parks', actor: 'JNIM', conf: 'medium', kind: 'reporting',
      path: [[3.39,11.86],[2.7,11.7],[1.79,12.07],[0.35,12.06]],
      note: 'Subsidised Nigerian fuel is smuggled through Benin and carried in jerry cans across the W-Arly-Pendjari parks; smugglers supply JNIM in exchange for passage. UNODC maps four such fuel routes into the Sahel.', src: ['gitocRB6', 'unodcFuel'] },
    { id: 'cattle', type: 'cattle', name: 'Stolen-cattle corridor to coastal markets', actor: 'JNIM', conf: 'low', kind: 'inferred',
      path: [[-1.6,13.8],[-2.3,12.6],[-2.9,11.4],[-2.62,10.99],[-2.5,10.06],[-1.9,8.2],[-1.62,6.69]],
      note: 'INFERRED route: cattle taken in Burkina (by JNIM and also by state-armed VDP militias) are laundered through markets in Upper West Ghana and Bounkani, then sold south. Clingendael calls the coastal leg a knowledge gap, so this line is illustrative.', src: ['gitocCattle', 'clingCattle', 'research'] },
    { id: 'cattle-bouna', type: 'cattle', name: 'Branch via Bounkani (Côte d’Ivoire)', actor: 'JNIM', conf: 'low', kind: 'inferred',
      path: [[-2.9,11.4],[-3.1,10.3],[-3.0,9.27]], note: 'See main cattle corridor.', src: ['gitocCattle'] },
    { id: 'timber', type: 'timber', name: 'Kosso rosewood: Bamako depots → port of Dakar → China', actor: null, conf: 'high', kind: 'reporting',
      path: [[-8.0,12.64],[-9.49,13.04],[-11.43,14.45],[-12.22,14.46],[-14.5,14.6],[-17.44,14.69]],
      note: 'EIA: kosso grows in Kayes, Koulikoro and Sikasso; logs were trucked from depots outside Bamako to Dakar (a three-day trip) and shipped to China despite a 2020 ban: ~148,000 t (≈220,000 trees) from May 2020 to Mar 2022. The beneficiaries named are traders and officials, not JNIM.', src: ['eia'] },
    { id: 'dori-sebba', type: 'convoy', name: 'Dori–Sebba convoy route', actor: 'JNIM', conf: 'medium', kind: 'satellite',
      path: [[-0.03,14.03],[0.2,13.75],[0.53,13.43]],
      note: 'Human Rights Watch documented burned hamlets along this route with satellite imagery. Free 30 m imagery here shows only burn scars, so use 10 m Sentinel-2 or FIRMS fire data to test it.', src: ['hrw', 'research'] },
    { id: 'g-uga', type: 'gold-export', name: 'Gold: Mali → Entebbe, Uganda (Thaba Investments)', actor: null, since: '2024-11-07', conf: 'medium', kind: 'records',
      gc: [[-8.0,12.64],[32.44,0.05]],
      note: '61 customs shipments of unwrought gold (HS 7108), Nov 2024 – Feb 2026, all to Thaba Investments. Sayari marks Thaba as “possibly the same as” African Gold Refinery (OFAC SDN 32791). Thaba and Alain Goetz deny any link. Treat as a lead.', src: ['sayariThaba', 'sayariAGR', 'treasury', 'bloomberg'] },
    { id: 'g-ind', type: 'gold-export', name: 'Gold doré: Mali → Indian refiners', actor: null, since: '2023-05-24', until: '2024-01-01', conf: 'medium', kind: 'records',
      gc: [[-8.0,12.64],[72.88,19.08]], note: '26 shipments in 2023 to Bright Metal Refiners, Precious Metals Refiners and Agnis Bullion House (destination city approximate).', src: ['sayariIndia'] },
    { id: 'g-tur', type: 'gold-export', name: 'Gold: Mali → Istanbul', actor: null, since: '2019-05-30', until: '2022-07-01', conf: 'medium', kind: 'records',
      gc: [[-8.0,12.64],[28.98,41.01]], note: '17 shipments, 2019–2022, mainly Raffinerie d’Or Marena Gold Mali → Turan Kıymetli Madenler.', src: ['sayariTurkey'] },
  ];

  // Points. type: tax-gold | tax-cattle | tax-fuel | market | base | base-out | town | event | refinery
  // r (km) draws an uncertainty ring instead of a pin where location is approximate.
  const POINTS = [
    { id: 'koro-gold', type: 'tax-gold', name: 'Koro–Douentza gold sites', at: [-3.0, 14.55], r: 45, actor: 'JNIM', conf: 'medium', kind: 'reporting',
      note: 'JNIM took several gold sites in Koro and Douentza circles and levies zakat on miners, often less than corrupt officials charged, which bought it local support.', src: ['jied'] },
    { id: 'nabaw', type: 'tax-gold', name: 'N’Abaw goldfield (approx. area)', at: [-0.9, 15.45], r: 40, actor: 'JNIM', conf: 'low', kind: 'reporting',
      note: 'About 2,000 miners work this JNIM-controlled site south-west of Gao near the Burkina border; miners reportedly prefer it to sites taxed by other armed groups. Exact location withheld; the ring is approximate.', src: ['gitocJNIM'] },
    { id: 'est-gold', type: 'tax-gold', name: 'Eastern Burkina gold mines (Gayéri–Fada)', at: [0.45, 12.6], r: 50, actor: 'JNIM', conf: 'medium', kind: 'reporting',
      note: 'JNIM increased its presence around gold mines in eastern Burkina from 2019–20, pushing out private security and opening sites to communities for a tax.', src: ['gitocJNIM'] },
    { id: 'diapaga', type: 'tax-cattle', name: 'Diapaga: whole herds seized as zakat', at: [1.79, 12.07], actor: 'JNIM', since: '2023-01-01', conf: 'high', kind: 'reporting',
      note: 'In Jan 2023 JNIM fighters seized entire herds in several villages around Diapaga “as zakat”, an economically devastating move that suggests short-term extraction.', src: ['gitocJNIM'] },
    { id: 'youwarou', type: 'tax-cattle', name: 'Youwarou: livestock zakat', at: [-4.26, 15.38], actor: 'JNIM', conf: 'medium', kind: 'reporting',
      note: 'GI-TOC/ACLED estimates from Youwarou district suggest livestock theft and zakat yield millions of dollars a year across JNIM areas.', src: ['gitocJNIM'] },
    { id: 'fachori', type: 'tax-fuel', name: 'Fachoribougou tanker attack', at: [-5.65, 10.9], actor: 'JNIM', since: '2025-11-06', conf: 'high', kind: 'reporting', note: 'Claimed attack on fuel tankers between Zégoua and Sikasso, geolocated here.', src: ['blockadeWiki'] },
    { id: 'diboli', type: 'tax-fuel', name: 'Diboli–Kayes convoy destroyed', at: [-11.7, 14.5], actor: 'JNIM', since: '2026-01-29', conf: 'high', kind: 'reporting', note: 'A convoy of several dozen tankers was destroyed, opening the western (Dakar) front of the blockade.', src: ['seneweb'] },
    { id: 'wap-fuel-pt', type: 'tax-fuel', name: 'Park W fuel transit', at: [2.6, 11.75], r: 35, actor: 'JNIM', conf: 'medium', kind: 'reporting', note: 'Fuel smugglers trade supplies to JNIM for passage through the parks.', src: ['gitocRB6'] },
    { id: 'wa', type: 'market', name: 'Upper West Ghana cattle markets', at: [-2.5, 10.06], r: 30, actor: null, conf: 'medium', kind: 'reporting', note: 'Markets where cattle stolen in Burkina are laundered before sale south.', src: ['gitocCattle', 'clingCattle'] },
    { id: 'bouna', type: 'market', name: 'Bounkani (Bouna) cattle markets', at: [-3.0, 9.27], r: 30, actor: null, conf: 'medium', kind: 'reporting', note: 'Second laundering hub, in Côte d’Ivoire.', src: ['gitocCattle'] },
    { id: 'kosso', type: 'timber', name: 'Kosso forests (Kayes, Koulikoro, Sikasso)', at: [-9.2, 12.3], r: 120, actor: null, conf: 'high', kind: 'reporting', note: 'Where Malian rosewood grows; harvest banned since May 2020.', src: ['eia'] },

    { id: 'senou', type: 'refinery', name: 'Senou: Yadran–SOROMA gold refinery site', at: [-7.95, 12.54], actor: 'STATE', since: '2025-06-16', conf: 'medium', kind: 'satellite',
      note: '200 t/yr refinery, 62% Malian state and Russia’s Yadran Group; cornerstone laid 16 Jun 2025 near Bamako airport. Imagery: a new perimeter track appears NW of the runway between Nov 2024 and Nov 2026; at 30 m the building itself is not visible.', src: ['bbcRefinery', 'biRefinery', 'research'] },
    { id: 'b101', type: 'base', name: 'Bamako airport: Russian base', at: [-7.97, 12.52], actor: 'STATE', conf: 'high', kind: 'satellite', note: 'CSIS satellite analysis of the Russian base; C4ADS tracks Africa Corps flights in and out.', src: ['csis', 'c4ads'] },
    { id: 'gao', type: 'base', name: 'Gao', at: [-0.04, 16.27], actor: 'STATE', conf: 'high', kind: 'reporting', note: 'Army and Africa Corps hub in the north; forces withdrawn from Kidal regrouped here and at Anéfis.', src: ['offensives'] },
    { id: 'timbuktu', type: 'base', name: 'Timbuktu', at: [-3.0, 16.77], actor: 'STATE', conf: 'high', kind: 'reporting', note: 'State-held town surrounded by JNIM-influenced countryside.', src: ['crisis'] },
    { id: 'sevare', type: 'base', name: 'Mopti–Sévaré', at: [-4.1, 14.5], actor: 'STATE', conf: 'high', kind: 'reporting', note: 'State-held hub in central Mali; under the blockade Mopti got five hours of electricity a day (Sep 2026).', src: ['escort'] },
    { id: 'menaka-town', type: 'base', name: 'Ménaka town', at: [2.4, 15.92], actor: 'STATE', conf: 'high', kind: 'reporting', note: 'Held by the army with Africa Corps; an ISSP assault was repelled in Apr 2026.', src: ['soufan', 'issp'] },
    { id: 'anefis', type: 'base', name: 'Anéfis camp (besieged Jul 2026)', at: [0.93, 18.05], actor: 'STATE', since: '2026-04-27', conf: 'medium', kind: 'reporting', note: 'JNIM and the FLA besieged the camp in early Jul 2026; a relief convoy was ambushed at Tabrichat and a Russian helicopter shot down.', src: ['anefis'] },
    { id: 'djibo', type: 'town', name: 'Djibo (besieged)', at: [-1.63, 14.1], actor: 'STATE', conf: 'high', kind: 'reporting', note: 'Provincial capital of Soum; a JNIM attack in May 2025 reportedly killed about 200.', src: ['ctp'] },
    { id: 'dori', type: 'town', name: 'Dori', at: [-0.03, 14.03], actor: 'STATE', conf: 'high', kind: 'reporting', note: 'State-held; start of the Dori–Sebba convoy route.', src: ['hrw'] },
    { id: 'kidal', type: 'base-out', name: 'Kidal: Africa Corps withdrew', at: [1.41, 18.44], actor: 'STATE', since: '2026-04-27', until: '2026-10-06', conf: 'high', kind: 'reporting', note: 'About 400 Russian personnel left under FLA escort after negotiations; Malian troops were left behind at first.', src: ['bbcKidal', 'anefis'] },
    { id: 'kidal-held', type: 'base', name: 'Kidal', at: [1.41, 18.44], actor: 'STATE', since: '2023-11-14', until: '2026-04-27', conf: 'high', kind: 'reporting', note: 'Retaken by the army and Wagner in Nov 2023.', src: ['offensives'] },
    { id: 'kidal-retaken', type: 'base', name: 'Kidal (retaken 6 Oct 2026)', at: [1.41, 18.44], actor: 'STATE', since: '2026-10-06', conf: 'high', kind: 'reporting', note: 'The army and Africa Corps re-entered the town after the FLA withdrew. Control Risks called it “symbolic”, not “decisive”.', src: ['dwKidal'] },
    { id: 'aguelhok', type: 'base-out', name: 'Aguelhok: withdrawn', at: [1.06, 19.46], actor: 'STATE', since: '2026-04-27', conf: 'high', kind: 'reporting', note: 'Africa Corps withdrew, Apr 2026.', src: ['offensives'] },
    { id: 'tessalit', type: 'base-out', name: 'Tessalit: withdrawn', at: [1.01, 20.2], actor: 'STATE', since: '2026-04-27', conf: 'high', kind: 'reporting', note: 'Africa Corps withdrew, Apr 2026.', src: ['offensives'] },
    { id: 'tessit', type: 'base-out', name: 'Tessit: army surrendered to JNIM (claimed)', at: [0.29, 15.21], actor: 'STATE', since: '2026-04-27', conf: 'medium', kind: 'reporting', note: 'JNIM claims the garrison surrendered; not independently verified.', src: ['bbcKidal'] },
    { id: 'ber', type: 'base-out', name: 'Ber: withdrawn', at: [-2.55, 16.85], actor: 'STATE', since: '2026-04-27', conf: 'medium', kind: 'reporting', note: 'State and Africa Corps withdrew, Apr 2026.', src: ['offensives'] },
    { id: 'labbezanga', type: 'event', name: 'Labbezanga fort taken by ISSP', at: [0.99, 14.96], actor: 'ISSP', since: '2026-04-28', conf: 'medium', kind: 'reporting', note: 'Troops abandoned the border fort and fell back to Ansongo.', src: ['issp'] },
    { id: 'intahaka', type: 'refinery', name: 'Intahaka gold mine: location disputed', at: [-0.04, 16.27], r: 80, actor: 'STATE', conf: 'low', kind: 'reporting', ring: true,
      note: 'Reported about 80 km from Gao, but sources disagree on the direction, hence a ring rather than a pin. Analysts disagree on whether Russian forces gained direct access to gold here or were paid from state revenue.', src: ['research'] },
    { id: 'bamako-attack', type: 'event', name: '25 Apr 2026: coordinated attack on Bamako', at: [-8.0, 12.64], actor: 'JNIM', since: '2026-04-25', conf: 'high', kind: 'reporting', note: 'A JNIM–FLA attack killed Mali’s defence minister; the blockade on the capital was reimposed afterwards.', src: ['offensives'] },
  ];

  // Timeline ticks shown under the slider.
  const EVENTS = [
    ['2023-03-01', 'ISSP takes most of Ménaka region'],
    ['2023-11-14', 'Army + Wagner retake Kidal'],
    ['2025-06-16', 'Senou refinery cornerstone'],
    ['2025-09-03', 'JNIM fuel blockade begins'],
    ['2026-01-29', 'Blockade reaches the Dakar axis'],
    ['2026-04-25', 'JNIM–FLA offensive; Africa Corps leaves Kidal'],
    ['2026-07-05', 'Anéfis siege'],
    ['2026-08-30', '900+ tankers reach Bamako under escort'],
    ['2026-10-06', 'Army + Africa Corps retake Kidal'],
    ['2026-10-12', 'ISSP massacre in Ménaka villages'],
  ];

  const KPIS = [
    { v: '61', short: 'gold shipments Mali → Uganda', l: 'gold shipments Mali → Uganda to a firm linked to a sanctioned refinery', s: 'sayariThaba' },
    { v: '300+', short: 'fuel tankers burned', l: 'fuel tankers destroyed by JNIM’s blockade, Sep 2025 – Jun 2026', s: 'escort' },
    { v: '$50m', short: 'ransom, part to al-Qaeda core', l: 'ransom that, per the UN, partly reached al-Qaeda’s core', s: 'ransom' },
    { v: '3,547', short: 'clashes mapped monthly', l: 'geolocated clashes & attacks mapped month by month, Jan 2023 – Oct 2026', s: 'ucdp' },
  ];

  // Photographs: freely licensed (CC BY / CC BY-SA / public domain) from Wikimedia Commons,
  // pinned only where the photographer recorded the place. They show places and livelihoods;
  // nobody pictured is associated with any armed group.
  const PHOTOS = [
    { key: 'aid', at: [-4.194, 14.493], place: 'Mopti, central Mali', date: 'Dec 2010', title: 'Food aid unloaded at Mopti port',
      cap: 'Mopti is the state-held hub of central Mali, the town JNIM’s countryside surrounds. Under the 2025–26 fuel blockade it got about five hours of electricity a day.',
      by: 'DFID – UK Department for International Development', lic: 'CC BY 2.0', page: 'https://commons.wikimedia.org/wiki/File:Getting_UK_aid_to_those_who_need_it_most_(8511071806).jpg' },
    { key: 'djenne', at: [-4.555, 13.906], place: 'Djenné, inner Niger delta', date: '2010', title: 'Market day in Djenné',
      cap: 'Weekly markets in the inner delta are where JNIM’s zakat on livestock and crops meets the cash economy.',
      by: 'Janneman', lic: 'CC BY 3.0', page: 'https://commons.wikimedia.org/wiki/File:Market_Djenn%C3%A9_-_panoramio.jpg' },
    { key: 'sat', at: [-4.197, 14.487], place: 'Northern Mopti region, from orbit', date: 'Jan 2017', title: 'The inner Niger delta from a microsatellite',
      cap: 'Seen from Hodoyoshi-1: the floodplain that sustains Katiba Macina’s heartland of herders, fishers and farmers.',
      by: 'Axelspace Corporation', lic: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Northern_Mopti,_Mali.jpg' },
    { key: 'patrol', at: [-0.023, 16.313], place: 'Gao, northern Mali', date: 'Mar 2019', title: 'UN demining patrol outside Gao',
      cap: 'A MINUSMA patrol before the UN mission left in 2023. Gao is now an army and Africa Corps hub, and where forces regrouped after leaving Kidal.',
      by: 'MONUSCO Photos', lic: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:The_%E2%80%9Csearch_and_detect%E2%80%9D_Bangladeshi_team_is_backing_up_the_mission.jpg' },
    { key: 'kidal', at: [1.41, 18.44], place: 'Kidal, Adrar des Ifoghas', date: 'Mar 2008', title: 'The road into Kidal',
      cap: 'The town’s name in Tifinagh and Latin script. Kidal changed hands twice in 2026: the FLA took it in April when Africa Corps withdrew, and the army retook it with Russian support on 6 October.',
      by: 'Alicroche', lic: 'CC BY-SA 2.0', page: 'https://commons.wikimedia.org/wiki/File:Kidal.jpg' },
    { key: 'fada', at: [0.35, 12.06], place: 'Fada N’Gourma, eastern Burkina Faso', date: 'Oct 2007', title: 'Main market, Fada N’Gourma',
      cap: 'The regional capital of the Est, now an island in JNIM-held countryside and the gateway to the parks and to Benin.',
      by: 'Martin Wegmann Baliola', lic: 'CC BY-SA 3.0', page: 'https://commons.wikimedia.org/wiki/File:Fada_N_Gourma.JPG' },
    { key: 'cattle', at: [-7.93, 12.6], place: 'Niamana livestock market, Bamako', date: 'Sep 2006', title: 'Mali’s largest livestock market',
      cap: 'Zebu and N’Dama cattle for sale. Markets like this are where herds from the north and centre, including taxed or stolen animals, enter legal trade.',
      by: 'ILRI', lic: 'CC BY 2.0', page: 'https://commons.wikimedia.org/wiki/File:Livestock_market_in_Mali.jpg' },
    { key: 'gold', at: [-11.7, 13.89], place: 'Sadiola gold mine, Kayes region', date: 'n.d.', title: 'Industrial gold mining at Sadiola',
      cap: 'Industrial mines like Sadiola produce most declared Malian gold. The artisanal sites JNIM taxes look nothing like this: hand-dug pits seen from space as scattered bare ground.',
      by: 'Iamgold', lic: 'CC BY-SA 3.0', page: 'https://commons.wikimedia.org/wiki/File:Sadiola_mining.jpg' },
    { key: 'fuel', at: null, place: 'Benin (exact place not recorded)', date: 'Nov 2017', title: 'Smuggled fuel crossing by pirogue',
      cap: 'Nigerian fuel moving into Benin by boat. The same trade feeds the jerry-can route north through the W-Arly-Pendjari parks that supplies JNIM.',
      by: 'Gbetongninougbo Joseph Hervé Ahissou', lic: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Joseph_H_Ahissou_photo_gas_transportation.jpg' },
    { key: 'fuel2', at: null, place: 'Benin (exact place not recorded)', date: 'Mar 2020', title: 'A roadside “kpayo” fuel seller',
      cap: 'Smuggled fuel sold by the bottle at the roadside: the retail end of the trade the blockade turned into a weapon.',
      by: 'Fabrice2020', lic: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Un_vendeur_d%27essence_%22kpayo%22.jpg' },
  ];

  return { S, ACTORS, ZONES, LINES, POINTS, EVENTS, KPIS, PHOTOS };
})();
