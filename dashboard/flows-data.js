// Global flows: how goods move into, through and out of the central Sahel, and how each flow
// reaches the armed groups. Every route carries its evidence type, confidence and sources.
// Coordinates are [lon, lat]. Routes run through named hubs; they show corridors, not exact roads.
window.FLOWS = (() => {
  const S = Object.assign({}, window.SAHEL.S, {
    unodcDrugs: { t: 'UNODC, Drug Trafficking in the Sahel (TOCTA Sahel, 2024)', u: 'https://www.unodc.org/documents/data-and-analysis/tocta_sahel/TOCTA_Sahel_drugs.pdf' },
    apDrugs: { t: 'AP, The West African Sahel is becoming a drug smuggling corridor (2024)', u: 'https://apnews.com/article/drugs-west-africa-sahel-cocaine-seizures-unodc-71b56f03fcb6660a8df43e68e77e8996' },
    unodcLibya: { t: 'UNODC, first report on drug trafficking in Libya & North Africa (Jan 2026)', u: 'https://www.unodc.org/romena/en/press/2026/Jan/press-release-unodc-releases-the-first-report-on-drug-trafficking-dynamics-in-libya-and-across-north-africa.html' },
    unodcFuelFull: { t: 'UNODC, Fuel Trafficking in the Sahel (TOCTA Sahel, 2023)', u: 'https://www.unodc.org/documents/data-and-analysis/tocta_sahel/TOCTA_Sahel_fuel_2023.pdf' },
    unNewsFuel: { t: 'UN News, Trafficking in the Sahel: Gas lighting (2023)', u: 'https://news.un.org/en/story/2023/06/1137072' },
    swissaid26: { t: 'Swissaid, Laundered in the Emirates (Nov 2026), via Ecofin', u: 'https://www.ecofinagency.com/news/1711-60871-uae-imported-453-tonnes-of-smuggled-african-gold-in-2024-swissaid-says' },
    armsSW: { t: 'Sahel Watch, Where do jihadists’ weapons come from? (citing Conflict Armament Research, 2026)', u: 'https://sahel.watch/en/arms-trafficking-sahel-origin-of-weapons-2026' },
    cted: { t: 'UN CTED, Weapons management challenges in Africa (analytical brief)', u: 'https://www.un.org/securitycouncil/ctc/sites/www.un.org.securitycouncil.ctc/files/cted_analytical_brief_weapons_management_challenges_in_the_context_of_terrorism_and_counter-terrorism_in_africa.pdf' },
    ndu: { t: 'NDU Press, The effects of arms proliferation from Libya (2014–15 convoys)', u: 'https://ndupress.ndu.edu/Media/News/News-Article-View/Article/2106621/brothers-came-back-with-weapons-the-effects-of-arms-proliferation-from-libya' },
    gitocBF: { t: 'GI-TOC, JNIM in Burkina Faso: a strategic criminal actor (2022)', u: 'https://globalinitiative.net/wp-content/uploads/2022/08/Burkina-Faso-JNIM-29-Aug-web.pdf' },
    motoBan: { t: 'AP via Washington Post, Mali bans large motorcycles outside cities (Jun 2026)', u: 'https://www.washingtonpost.com/world/2026/06/04/mali-jnim-security-motorcycle-ban-military-zones/33dcffaa-6015-11f1-9c46-d6211372eede_story.html' },
    crisisUrban: { t: 'Crisis Group, Handling JNIM’s threat to the Sahel’s urban heartlands', u: 'https://www.crisisgroup.org/brf/africa/burkina-faso-mali-niger/b213-handling-jnims-threat-sahels-urban-heartlands' },
    sayariMoto: { t: 'Sayari trade records: HS 8711 motorcycle imports into Mali (2,234) and Burkina Faso (8,302), 2019–2026', u: 'https://graph.sayari.com/' },
    sayariBFA: { t: 'Sayari trade records: Burkina Faso gold exports (HS 7108), 218 shipments 2019–2026', u: 'https://graph.sayari.com/resource/entity/_rdvX0CfjJlyIDpAmGCYFg' },
    sayariNER: { t: 'Sayari trade records: Niger gold exports (HS 7108), 23 shipments 2021–22', u: 'https://graph.sayari.com/' },
    thabaTR: { t: 'Sayari Graph: Thaba buyers in Istanbul (Rona Döviz, Nil Kıymetli, Zirve Değerli)', u: 'https://graph.sayari.com/resource/entity/9XLkpd4ihJLkRKaWfFAqRw' },
    thabaAE: { t: 'Sayari Graph: Thaba consignees in the UAE (Ferrari Logistics Middle East, Elite Cargo, Konti Trading)', u: 'https://graph.sayari.com/resource/entity/gNfmqkDeL1izwKoN7_oMpg' },
    thabaDE: { t: 'Sayari Graph: Thaba consignee in Germany (Berolina GmbH)', u: 'https://graph.sayari.com/resource/entity/AbGxDr2nYUz6s_YbaWK9pA' },
    thabaHK: { t: 'Sayari Graph: Thaba consignee in Hong Kong (Ferrari Logistics Asia)', u: 'https://graph.sayari.com/resource/entity/rTP14kUXnhR2f-WRf5yvjA' },
  });

  // Commodity hues are identity colours for goods (not actors). With eight of them, colour alone
  // is not enough: every route also has a dash pattern, an icon in the list, labels and a filter.
  const C = {
    gold:    { name: 'Gold',               color: '#f6e3a7', dash: null,     icon: '◆' },
    drugs:   { name: 'Cocaine, cannabis & pills', color: '#a996ff', dash: '2 6', icon: '✳' },
    arms:    { name: 'Arms & ammunition',  color: '#ff6b6b', dash: '10 4 2 4', icon: '▲' },
    fuel:    { name: 'Fuel',               color: '#ff9a4d', dash: '8 6',    icon: '●' },
    cattle:  { name: 'Cattle',             color: '#7fd18b', dash: '1 7',    icon: '■' },
    timber:  { name: 'Rosewood',           color: '#c9a274', dash: '14 6',   icon: '▮' },
    vehicles:{ name: 'Motorbikes',         color: '#5fd3c4', dash: '4 4',    icon: '◗' },
    money:   { name: 'Money (ransom, payment)', color: '#ffffff', dash: '1 5', icon: '$' },
  };

  const H = { // hubs
    bamako: [-8.0, 12.64, 'Bamako'], ouaga: [-1.53, 12.37, 'Ouagadougou'], niamey: [2.11, 13.51, 'Niamey'], gao: [-0.04, 16.27, 'Gao'],
    kidal: [1.41, 18.44, 'Kidal'], timbuktu: [-3.0, 16.77, 'Timbuktu'], agadez: [7.99, 16.97, 'Agadez'], entebbe: [32.44, 0.05, 'Entebbe'],
    dubai: [55.27, 25.2, 'Dubai'], istanbul: [28.98, 41.01, 'Istanbul'], germany: [8.4, 49.0, 'Germany'], hongkong: [114.17, 22.3, 'Hong Kong'],
    mumbai: [72.88, 19.08, 'Mumbai'], dakar: [-17.44, 14.69, 'Dakar'], china: [113.26, 23.13, 'Guangzhou'], abidjan: [-4.01, 5.36, 'Abidjan'],
    lome: [1.23, 6.13, 'Lomé'], cotonou: [2.39, 6.37, 'Cotonou'], lagos: [3.39, 6.45, 'Lagos'], tema: [0.0, 5.67, 'Tema'], jakarta: [106.8, -6.2, 'Jakarta'],
    hcmc: [106.7, 10.8, 'Ho Chi Minh City'], chennai: [80.27, 13.08, 'Chennai'], bissau: [-15.6, 11.86, 'Bissau'], caboverde: [-23.5, 15.1, 'Cabo Verde'],
    santos: [-46.3, -23.96, 'Santos, Brazil'], guayaquil: [-79.9, -2.19, 'Guayaquil, Ecuador'], algeciras: [-5.45, 36.13, 'Southern Spain'],
    rif: [-4.4, 35.0, 'Rif, Morocco'], zouerat: [-12.5, 22.7, 'Northern Mauritania'], sebha: [14.43, 27.03, 'Sebha, Libya'], tamanrasset: [5.52, 22.79, 'Tamanrasset, Algeria'],
    cairo: [31.24, 30.04, 'Cairo'], italy: [12.5, 41.9, 'Italy'], malanville: [3.39, 11.86, 'Malanville'], fada: [0.35, 12.06, 'Fada N’Gourma'],
    wa: [-2.5, 10.06, 'Upper West Ghana'], kumasi: [-1.62, 6.69, 'Kumasi'], moscow: [37.6, 55.75, 'Moscow'], algiers: [3.06, 36.75, 'Northern Algeria (AQIM)'],
    yemen: [47.0, 15.5, 'Yemen (AQAP)'], kayes: [-11.43, 14.45, 'Kayes'], diffa: [12.6, 13.3, 'Southern Niger'],
  };
  const p = (...ks) => ks.map((k) => H[k]);

  const ROUTES = [
    // ---- gold (customs records unless stated)
    { c: 'gold', id: 'g-mli-uga', name: 'Mali → Entebbe, Uganda', path: p('bamako', 'entebbe'), kind: 'records', conf: 'medium', weight: 3,
      stat: '61 shipments · Nov 2024 – Feb 2026', note: 'Every shipment went to Thaba Investments, which Sayari marks as possibly the same as African Gold Refinery (OFAC-sanctioned 2022). Thaba and Alain Goetz deny any link.', src: ['sayariThaba', 'sayariAGR', 'bloomberg'] },
    { c: 'gold', id: 'g-bfa-uga', name: 'Burkina Faso → Entebbe, Uganda', path: p('ouaga', 'entebbe'), kind: 'records', conf: 'medium', weight: 3.6,
      stat: '125 shipments · Nov 2024 – Jul 2026', note: 'All 125 to the same buyer, Thaba Investments. Declared origins include Burkina Faso (65), Cameroon (15) and South Africa (15), a mismatch worth testing with mirror statistics.', src: ['sayariBFA', 'bloomberg'] },
    { c: 'gold', id: 'g-uga-uae', name: 'Entebbe → Dubai (onward)', path: p('entebbe', 'dubai'), kind: 'records', conf: 'medium', weight: 2.6,
      stat: 'Thaba ships to UAE freight forwarders & traders', note: 'Sayari records “ships to” links from Thaba to consignees in Dubai and Umm Al Quwain, including Ferrari Logistics Middle East, the shipper Bloomberg says carries almost all of Thaba’s exports. Trade links only; no wrongdoing implied.', src: ['thabaAE', 'bloomberg'] },
    { c: 'gold', id: 'g-uga-ist', name: 'Entebbe → Istanbul (onward)', path: p('entebbe', 'istanbul'), kind: 'records', conf: 'medium', weight: 2,
      stat: 'Thaba ships to three Istanbul bullion dealers', note: 'Rona Döviz, Nil Kıymetli Madenler and Zirve Değerli Madenler appear as Thaba consignees in Sayari.', src: ['thabaTR'] },
    { c: 'gold', id: 'g-uga-de', name: 'Entebbe → Germany (onward)', path: p('entebbe', 'germany'), kind: 'records', conf: 'low', weight: 1.4,
      stat: 'Consignee: Berolina GmbH', note: 'A “ships to” link in trade records; the goods shipped are not specified here.', src: ['thabaDE'] },
    { c: 'gold', id: 'g-uga-hk', name: 'Entebbe → Hong Kong (onward)', path: p('entebbe', 'hongkong'), kind: 'records', conf: 'low', weight: 1.4,
      stat: 'Consignee: Ferrari Logistics (Asia)', note: 'Logistics consignee in Hong Kong; the final buyer is not shown.', src: ['thabaHK'] },
    { c: 'gold', id: 'g-bfa-ind', name: 'Burkina Faso → India', path: p('ouaga', 'mumbai'), kind: 'records', conf: 'medium', weight: 2.6,
      stat: '87 shipments in Sayari', note: 'Gold doré to Indian refiners; destination city approximate.', src: ['sayariBFA'] },
    { c: 'gold', id: 'g-mli-ind', name: 'Mali → India', path: p('bamako', 'mumbai'), kind: 'records', conf: 'medium', weight: 1.8,
      stat: '26 shipments · 2023', note: 'To Bright Metal Refiners, Precious Metals Refiners and Agnis Bullion House.', src: ['sayariIndia'] },
    { c: 'gold', id: 'g-mli-tur', name: 'Mali & Niger → Istanbul', path: p('bamako', 'istanbul'), kind: 'records', conf: 'medium', weight: 1.8,
      stat: 'Mali 17 (2019–22) · Niger 17 (2021–22)', note: 'Turkish refiners were the main legal outlet before the Uganda route appeared. Niger also sent 6 shipments to the UK.', src: ['sayariTurkey', 'sayariNER'] },
    { c: 'gold', id: 'g-africa-uae', name: 'Undeclared African gold → UAE', path: p('niamey', 'dubai'), kind: 'reporting', conf: 'high', weight: 5,
      stat: '453 t in 2024 · ≈ $56.7 bn', note: 'Swissaid compared UAE imports with what African producers declared: at least 453 tonnes of African gold entered the UAE in 2024 without being declared as exports. Swissaid does not break this down by country, so the Sahel’s share is unknown.', src: ['swissaid26', 'swissaid'] },
    // ---- money
    { c: 'money', id: 'm-ransom-aqim', name: 'Ransom → AQIM', path: p('kidal', 'algiers'), kind: 'reporting', conf: 'medium', weight: 2,
      stat: 'Part of a ~$50m ransom', note: 'The UN Monitoring Team reports that part of a ransom of about $50 million paid to JNIM reached AQIM, AQAP and al-Qaeda’s core. Routes are illustrative; the money moves through cash and hawala, which leave no trace.', src: ['ransom', 'unMT'] },
    { c: 'money', id: 'm-ransom-aqap', name: 'Ransom → AQAP', path: p('kidal', 'yemen'), kind: 'reporting', conf: 'medium', weight: 2,
      stat: 'Part of a ~$50m ransom', note: 'See above. The UN does not say where al-Qaeda’s core received its share.', src: ['ransom', 'unMT'] },
    { c: 'money', id: 'm-ru', name: 'Malian state → Russia (Africa Corps)', path: p('bamako', 'moscow'), kind: 'inferred', conf: 'low', weight: 1.6,
      stat: 'Payment channel disputed', note: 'INFERRED: analysts disagree whether Russian forces were paid directly in gold access or indirectly from state revenue. The Yadran–SOROMA refinery is the only physical trace mapped here.', src: ['research', 'bbcRefinery'] },
    // ---- drugs
    { c: 'drugs', id: 'd-coc-atl', name: 'Cocaine: South America → Atlantic coast', path: p('santos', 'caboverde', 'bissau'), kind: 'reporting', conf: 'high', weight: 3,
      stat: 'Large seizures: 9.5 t Cabo Verde (2019), 6 t Côte d’Ivoire (2021)', note: 'Cocaine produced in South America is shipped to West Africa as a stopover for Europe; large seizures since 2019 suggest a surge in shipments.', src: ['unodcDrugs'] },
    { c: 'drugs', id: 'd-coc-gulf', name: 'Cocaine: South America → Gulf of Guinea', path: p('guayaquil', 'lome'), kind: 'reporting', conf: 'medium', weight: 2,
      stat: 'Gulf of Guinea ports', note: 'Ports in Benin, Togo and Ghana also receive cocaine that is then moved north overland.', src: ['unodcDrugs', 'apDrugs'] },
    { c: 'drugs', id: 'd-coc-sahel', name: 'Cocaine: coast → Sahel → North Africa → Europe', path: p('bissau', 'bamako', 'timbuktu', 'tamanrasset', 'algeciras'), kind: 'reporting', conf: 'medium', weight: 2.6,
      stat: '1,466 kg seized in the Sahel in 2022 (vs 13 kg/yr 2015–20)', note: 'Most cocaine entering the Sahel moves overland to Algeria, Libya and Morocco en route to Europe. UNODC finds “overwhelming evidence” of armed groups’ involvement, and political elites and armed-group leaders facilitate it.', src: ['unodcDrugs', 'apDrugs'] },
    { c: 'drugs', id: 'd-coc-libya', name: 'Cocaine & cannabis: Niger → Libya → Mediterranean', path: p('lome', 'niamey', 'agadez', 'sebha', 'italy'), kind: 'reporting', conf: 'medium', weight: 2.2,
      stat: 'Libya: “an emerging node” (UNODC 2026)', note: 'Libya has become a transit hub for cocaine, cannabis resin and synthetic drugs toward Europe and the Middle East.', src: ['unodcLibya', 'unodcDrugs'] },
    { c: 'drugs', id: 'd-hash', name: 'Cannabis resin: Morocco → Sahel → Libya & Egypt', path: p('rif', 'zouerat', 'timbuktu', 'gao', 'agadez', 'sebha', 'cairo'), kind: 'reporting', conf: 'high', weight: 2.6,
      stat: '24.8 t seized in the Sahel, 2021–22', note: 'The overland hashish route crosses northern Mali and Niger. Since 2020, Moroccan hashish has also been swapped directly for South American cocaine, which increases overland traffic through conflict zones.', src: ['unodcDrugs', 'apDrugs'] },
    { c: 'drugs', id: 'd-hash-sea', name: 'Cannabis resin: Atlantic sea route → Benin/Togo → Niger', path: p('rif', 'caboverde', 'cotonou', 'niamey'), kind: 'reporting', conf: 'medium', weight: 1.6,
      stat: 'Since 2020', note: 'An alternative maritime route down the coast to Benin and Togo, then north to Niger and on to North Africa.', src: ['unodcDrugs'] },
    { c: 'drugs', id: 'd-tram', name: 'Tramadol: India → West African ports → Sahel', path: p('mumbai', 'lagos', 'niamey'), kind: 'reporting', conf: 'medium', weight: 1.6,
      stat: 'Most used non-medical opioid in Burkina, Niger, Mauritania', note: 'South Asia, mainly India, has been the main source; West Africa’s ports feed the Sahel.', src: ['unodcDrugs'] },
    // ---- arms
    { c: 'arms', id: 'a-libya', name: 'Arms: southern Libya → Niger → northern Mali', path: p('sebha', 'agadez', 'kidal'), kind: 'reporting', conf: 'medium', weight: 2.6,
      stat: 'Six known convoys, 2014–15; new rifles since 2019', note: 'Post-Qadhafi stockpiles fed convoys through Niger; flows declined after 2013, but new rifles have arrived from Libya since 2019. ISSP receives some weapons through networks in southern Libya.', src: ['ndu', 'armsSW', 'cted'] },
    { c: 'arms', id: 'a-coast', name: 'Arms: small flows from coastal states', path: p('lome', 'fada'), kind: 'reporting', conf: 'low', weight: 1.2,
      stat: 'Seizures up 105%, 2017–21', note: 'Small cross-border flows from coastal countries; weapons trafficked into the Sahel also move back toward the coast.', src: ['armsSW', 'cted'] },
    // ---- fuel (UNODC: four major flows)
    { c: 'fuel', id: 'f-nga-ben', name: 'Fuel: Nigeria → Benin → Burkina Faso & Mali', path: p('lagos', 'cotonou', 'malanville', 'fada', 'ouaga'), kind: 'reporting', conf: 'high', weight: 3,
      stat: '“10-ton” trucks via the Kourou/Koualou corridor', note: 'Subsidised Nigerian fuel. Terrorist groups continue “to tax what fuel is still being trafficked”; in the parks, smugglers supply JNIM in exchange for passage.', src: ['unodcFuelFull', 'unNewsFuel', 'gitocRB6'] },
    { c: 'fuel', id: 'f-nga-ner', name: 'Fuel: Nigeria → Niger → Mali', path: p('diffa', 'niamey', 'gao'), kind: 'reporting', conf: 'high', weight: 2.2,
      stat: '“Ant” trafficking by motorbike and 4×4', note: 'Disorganised small-scale smuggling; companies linked to UN-sanctioned individuals are reported in the Niger→Mali trade.', src: ['unodcFuelFull'] },
    { c: 'fuel', id: 'f-alg', name: 'Fuel: Algeria → northern Mali', path: p('tamanrasset', 'kidal', 'timbuktu'), kind: 'reporting', conf: 'high', weight: 2.2,
      stat: 'Kidal, Timbuktu & Taoudénit regions', note: 'Registered traders and professional traffickers move subsidised Algerian fuel into the Kidal, Timbuktu and Taoudénit regions.', src: ['unodcFuelFull', 'unNewsFuel'] },
    { c: 'fuel', id: 'f-lby', name: 'Fuel: Libya → Niger', path: p('sebha', 'agadez'), kind: 'reporting', conf: 'high', weight: 2,
      stat: 'Pump price $0.11/L in Libya vs $1.94 in Mali', note: 'UNODC: armed groups and cross-border criminal networks traffic fuel from Libya into Niger and Chad.', src: ['unodcFuelFull'] },
    { c: 'fuel', id: 'f-legal', name: 'Legal fuel imports: Dakar & Abidjan → Bamako (blockaded)', path: p('dakar', 'kayes', 'bamako'), kind: 'reporting', conf: 'high', weight: 2.2,
      stat: '300+ tankers destroyed, Sep 2025 – Jun 2026', note: 'The legal supply line JNIM turned into a weapon with its blockade of southern Mali.', src: ['blockadeWiki', 'escort'] },
    // ---- cattle, timber, vehicles
    { c: 'cattle', id: 'c-coast', name: 'Cattle: Sahel → coastal markets', path: p('ouaga', 'wa', 'kumasi'), kind: 'inferred', conf: 'low', weight: 2.2,
      stat: 'Herds seized as zakat; laundered at border markets', note: 'INFERRED corridor: taxed or stolen cattle pass through Upper West Ghana and Bounkani to southern markets. Clingendael calls the coastal leg a knowledge gap.', src: ['gitocCattle', 'clingCattle'] },
    { c: 'timber', id: 't-china', name: 'Kosso rosewood: Mali → Dakar → China', path: p('bamako', 'dakar', 'china'), kind: 'reporting', conf: 'high', weight: 2.6,
      stat: '~148,000 t, May 2020 – Mar 2022, despite a ban', note: 'About 5,500 containers (≈220,000 trees), shipped mostly from Dakar; corruption at local and national level enabled it. The beneficiaries named are traders and officials, not armed groups.', src: ['eia'] },
    { c: 'vehicles', id: 'v-idn', name: 'Motorbikes: Indonesia → coastal ports → Mali & Burkina', path: p('jakarta', 'abidjan', 'bamako'), kind: 'records', conf: 'high', weight: 3.4,
      stat: '5,752 shipments from Indonesia (Mali 1,615 · Burkina 4,137)', note: 'Legal imports of HS 8711 motorcycles, 2019–2026. Motorbikes are JNIM fighters’ main transport, so the juntas restrict them (Mali banned ≥125cc outside cities in Jun 2026). Nothing here suggests the importers supply armed groups.', src: ['sayariMoto', 'motoBan', 'crisisUrban'] },
    { c: 'vehicles', id: 'v-vnm', name: 'Motorbikes: Vietnam → Burkina Faso', path: p('hcmc', 'lome', 'ouaga'), kind: 'records', conf: 'high', weight: 3.2,
      stat: '4,064 shipments', note: 'Vietnam is Burkina Faso’s second source; GI-TOC reports JNIM recruits young men by offering “a gun, a motorbike or bicycle, and a small amount of cash”.', src: ['sayariMoto', 'gitocBF'] },
    { c: 'vehicles', id: 'v-ind', name: 'Motorbikes: India → Mali', path: p('chennai', 'abidjan', 'bamako'), kind: 'records', conf: 'high', weight: 1.8,
      stat: '272 shipments', note: 'Smaller supplier; Côte d’Ivoire also re-exports 241 shipments into Mali.', src: ['sayariMoto'] },
  ];

  // How each flow reaches the actors: commodity → mechanism → actor.
  const MECH = {
    tax: 'Taxation & zakat', transit: 'Transit levies & protection', interdict: 'Interdiction & blockade', capture: 'Theft, capture & diversion',
    mobility: 'Mobility & recruitment', deal: 'State deals & corruption', launder: 'Refining, laundering & resale', ransom: 'Ransom & transfers',
  };
  const ACT = {
    JNIM: { name: 'JNIM', color: window.SAHEL.ACTORS.JNIM.color },
    ISSP: { name: 'ISSP', color: window.SAHEL.ACTORS.ISSP.color },
    STATE: { name: 'Juntas + Africa Corps', color: window.SAHEL.ACTORS.STATE.color },
    AQ: { name: 'al-Qaeda network', color: '#e9c46a' },
    TRADE: { name: 'Traders, refiners & smugglers', color: '#9aa3b5' },
  };
  const LINKS = [
    ['gold', 'tax', 'JNIM', 'high', 'Zakat on artisanal miners in central Mali and eastern Burkina.', ['jied', 'gitocJNIM']],
    ['gold', 'deal', 'STATE', 'medium', 'Yadran–SOROMA refinery; resources-for-security arrangements with Russia.', ['bbcRefinery', 'research']],
    ['gold', 'launder', 'TRADE', 'medium', 'Sahel gold reaches Thaba (Uganda), Indian and Turkish refiners, and the UAE.', ['sayariThaba', 'swissaid26']],
    ['drugs', 'transit', 'JNIM', 'medium', 'UNODC: overwhelming evidence of armed groups’ involvement in drug trafficking across the Sahel.', ['unodcDrugs']],
    ['drugs', 'transit', 'ISSP', 'low', 'Armed groups broadly; ISSP-specific evidence is thinner.', ['unodcDrugs']],
    ['drugs', 'deal', 'STATE', 'medium', 'Political elites and community leaders facilitate the trade (UNODC).', ['apDrugs']],
    ['drugs', 'launder', 'TRADE', 'high', 'Kinship-based Arab, Tuareg and Tebu trafficking networks.', ['unodcDrugs']],
    ['arms', 'capture', 'JNIM', 'high', '≥20% of weapons seized from jihadists (2014–23) came from national army stocks.', ['armsSW']],
    ['arms', 'capture', 'ISSP', 'high', 'JNIM and ISSP use weapons from the same production series, suggesting shared supply circuits.', ['armsSW']],
    ['arms', 'transit', 'ISSP', 'medium', 'Some ISSP weapons arrive through networks in southern Libya.', ['cted']],
    ['fuel', 'tax', 'JNIM', 'high', 'Groups tax trafficked fuel on the Kourou/Koualou corridor; smugglers supply JNIM for passage.', ['unNewsFuel', 'gitocRB6']],
    ['fuel', 'interdict', 'JNIM', 'high', 'The 2025–26 blockade of southern Mali.', ['blockadeWiki']],
    ['fuel', 'launder', 'TRADE', 'high', 'Structured groups tied to fuel retailers, banks and corrupt officials launder smuggled fuel.', ['unodcFuelFull']],
    ['cattle', 'tax', 'JNIM', 'high', 'Whole herds seized as zakat (Diapaga, 2023).', ['gitocJNIM']],
    ['cattle', 'capture', 'STATE', 'medium', 'State-armed VDP militias also steal cattle.', ['clingCattle']],
    ['cattle', 'launder', 'TRADE', 'medium', 'Border markets in Ghana and Côte d’Ivoire launder stolen cattle.', ['gitocCattle']],
    ['timber', 'deal', 'STATE', 'high', 'Rosewood exported despite a ban through corruption at local and national level.', ['eia']],
    ['timber', 'launder', 'TRADE', 'high', 'Chinese and Malian traders; global shipping lines carried the containers.', ['eia']],
    ['vehicles', 'mobility', 'JNIM', 'high', 'Motorbikes are JNIM’s main transport and a recruitment incentive.', ['gitocBF', 'crisisUrban']],
    ['vehicles', 'interdict', 'STATE', 'high', 'Juntas ban or restrict motorbikes in rural areas.', ['motoBan']],
    ['money', 'ransom', 'JNIM', 'high', 'JNIM is the wealthiest al-Qaeda affiliate after al-Shabaab.', ['unMT']],
    ['money', 'ransom', 'AQ', 'medium', 'Part of a ~$50m ransom reached AQIM, AQAP and al-Qaeda’s core.', ['ransom']],
    ['money', 'deal', 'STATE', 'low', 'How Russia is paid is disputed.', ['research']],
  ];

  const KPIS = [
    { v: '453 t', short: 'undeclared African gold into the UAE, 2024', s: 'swissaid26' },
    { v: '186', short: 'Sahel gold shipments to one Ugandan refinery', s: 'sayariBFA' },
    { v: '113×', short: 'jump in Sahel cocaine seizures, 2022 vs 2015–20', s: 'unodcDrugs' },
    { v: '10,536', short: 'motorbike import shipments, Mali + Burkina', s: 'sayariMoto' },
  ];

  return { S, C, H, ROUTES, MECH, ACT, LINKS, KPIS };
})();
