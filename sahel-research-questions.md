# Sahel war economies: research questions

*Ethical Tech CoLab Researcher prompt run · Lola Crane-Flores · as of 30 November 2026*

## How this was produced

This is one run of the Ethical Tech CoLab **Researcher prompt** ([paper](https://docs.google.com/document/d/e/2PACX-1vSvmcQY-2oere7kNU0Uc5YgKTsf3bKVPVPBCHxH-Mb10rZIzksvaFkcHXFfWZFkWmB6ME8OeMEZrDso/pub)), followed by its **Red Team** checklist. Every step of the prompt is covered below, and the consistency check at the end measures the output against the prompt's rules.

The prompt opens by asking clarifying questions. Those were answered earlier in the same session, so they are stated here as assumptions:

- **Field:** transnational security (M.S. Global Affairs, NYU CGA), with illicit finance and terrorism financing as the core interest.
- **Topic:** how smuggled commodities fund armed groups in the central Sahel (Mali, Burkina Faso, Niger) and the coastal borderlands. Gold is treated as the over-studied baseline; cattle, rosewood and fuel are the focus.
- **Actors:** JNIM and its link to al-Qaeda, plus Russian state forces (Wagner, now Africa Corps) as the other side of the war economy.
- **Evidence wanted:** satellite imagery and other tangible, checkable traces, accepting that hawala and cash flows cannot be seen directly.
- **Output use:** a course assignment and a possible capstone; feeds an interactive dashboard.

One change to the prompt was made openly: its journal rubric was extended with a separate scale for grey literature (UN, NGO and investigative sources), because most primary evidence on this topic is not in journals.

**Update, 30 November 2026.** A second pass added three things. Trade and corporate records were queried in **Sayari** (customs shipments, sanctions screening, entity resolution). New and recent reporting was searched and read with **Tavily**. And free satellite imagery (NASA GIBS, Harmonized Landsat–Sentinel-2) was added, with an interactive before/after viewer. The results are in [Trade and corporate evidence](#trade-and-corporate-evidence-sayari) and [Satellite imagery](#satellite-imagery); the Red Team audit and next steps have been updated to match.

## Research questions

The lead question asks whether one territory finances both sides of the war, and whether satellite and trade evidence can show it. The other four narrow it down or test one link in it.

| # | Research question | Key concepts | Search keywords |
| --- | --- | --- | --- |
| **RQ1 (lead)** | How do commodity flows in the central Sahel finance both sides of the conflict (JNIM through territorial taxation, Russian forces through state resource deals), and what can satellite evidence show about each? | Conflict economy; rebel taxation; resources-for-security deals | "JNIM" taxation; "Africa Corps" Mali gold; "resources for security" Wagner; Sahel conflict economy |
| RQ2 | Does artisanal mining or logging expand after an armed group takes control of an area, and can change detection in satellite imagery serve as evidence of armed-group economic governance? | Territorial control; stationary bandits; remote sensing of governance | ACLED territory transfer; Sentinel-2 change detection artisanal mining; rebel governance remote sensing |
| RQ3 | How do JNIM's revenue streams other than gold (cattle, rosewood, fuel) map onto its territorial control as it moves toward coastal West Africa? | Revenue diversification; illicit hubs; laundering markets | cattle rustling Burkina Ghana; kosso rosewood Mali China; fuel smuggling Benin Sahel |
| RQ4 | To what extent does commodity revenue from JNIM-held territory reach al-Qaeda's global network, and does money moving from affiliate to core challenge the franchise model? | Affiliate–core relations; direction of terrorist financing | al-Qaeda affiliate finance; UN Monitoring Team JNIM ransom; jihadist franchise autonomy |
| RQ5 | Can mirror trade statistics (gaps between declared exports and recorded imports) detect conflict commodities laundered through third countries? | Mirror statistics; trade-based laundering | mirror trade data illicit flows; UN Comtrade discrepancy; trade-based money laundering commodities |
| RQ6 (added 30 Nov) | Is revenue from Sahelian conflict commodities converted into cryptocurrency, and if so, where along the supply chain? | Virtual assets in terrorist financing; stablecoin settlement | OFAC digital currency address; USDT Tron terrorist financing; DMCC Tether gold settlement |

**How the set extends the literature:** RQ1 and RQ2 apply the minerals-and-conflict and rebel-taxation literature to armed-group *governance* that can be seen from space. The studies found here measure it through surveys or mine datasets rather than imagery. RQ4 tests the franchise literature against a documented money flow. RQ5 takes a method from tax-evasion research and applies it to conflict finance.

## Journal credibility rubric

Journals are scored 1–5 on peer review, following the CoLab example. Grey literature gets its own G-scale: it is not peer-reviewed, but it holds most of the primary evidence on this topic.

| Score | Criteria | Examples for this field |
| --- | --- | --- |
| 5 | Top-tier, highly selective, double-blind review | American Economic Review; Journal of Political Economy |
| 4 | Leading field journals, strong review, steady citation | Journal of Peace Research; African Affairs; Studies in Conflict & Terrorism; Post-Soviet Affairs; International Journal of Remote Sensing |
| 3 | Peer-reviewed, variable selectivity, often open access | PLOS One; The International Spectator; Cogent Social Sciences |
| 2 | Light review: working papers, proceedings | NBER/MPRA working papers |
| 1 | No review: news, blogs, advocacy | Press articles, opinion |
| Books | University-press monographs, reviewed by the press | Cambridge University Press |
| G-A | Official monitoring bodies with a mandate | UN Security Council Monitoring Team; UNODC; CITES Secretariat |
| G-B | Established research NGOs with stated methods | GI-TOC; ACLED; Clingendael; EIA; Swissaid; CSIS; C4ADS; Human Rights Watch |
| G-C | Investigative journalism with named sourcing | Reuters; AP; Il Foglio |

## Literature

The strongest peer-reviewed anchors are economics papers on minerals and armed-group taxation, all set outside the Sahel. This run found **no peer-reviewed article** on JNIM's cattle or rosewood revenue, or on Africa Corps resource deals in Mali. That evidence is all grey literature (second table). Every link was opened or matched to a publisher or index record.

### Peer-reviewed and books

| Article | Journal | Score | Design and finding | Relevance |
| --- | --- | --- | --- | --- |
| Berman, Couttenier, Rohner & Thoenig (2017), [This Mine Is Mine! How Minerals Fuel Conflicts in Africa](https://doi.org/10.1257/aer.20150774) | American Economic Review 107(6) | 5 | Mines and conflict events on a 0.5° grid across Africa, 1997–2010, using world price shocks. Mining raises local conflict; a group's control of a mining area escalates violence. | RQ1, RQ2. Its grid and price-shock design can be reused for cattle or timber. Not Sahel-specific after 2010. |
| Sánchez de la Sierra (2020), [On the Origins of the State: Stationary Bandits and Taxation in Eastern Congo](https://doi.org/10.1086/703989) | Journal of Political Economy 128(1) | 5 | Village panel data from eastern DRC. Coltan demand shocks lead armed actors to set up customs at mines; gold shocks lead to taxes in villages. | RQ1, RQ2. The theory of why armed groups tax and govern. Not a perfect match: DRC, not the Sahel. |
| Fisman & Wei (2004), [Tax Rates and Tax Evasion: Evidence from "Missing Imports" in China](https://doi.org/10.1086/381476) | Journal of Political Economy 112(2) | 5 | Compares Hong Kong's reported exports with China's reported imports, product by product, to measure evasion. | RQ5. The founding mirror-statistics method. Not a conflict paper. |
| Raleigh, Linke, Hegre & Karlsen (2010), [Introducing ACLED](https://doi.org/10.1177/0022343310378914) | Journal of Peace Research 47(5) | 4 | Introduces ACLED, which records battles, transfers of military control and violence against civilians by location and date. | RQ2. The data behind the control map; cite it for coding choices. |
| Witmer (2015), [Remote sensing of violent conflict: eyes from above](https://doi.org/10.1080/01431161.2015.1035412) | International Journal of Remote Sensing 36(9) | 4 | Review of which conflict impacts can and cannot be detected from satellites, and how quickly they become visible. | RQ1, RQ2. Sets the limits of what the satellite evidence can claim. |
| Couttenier, Di Rollo, Inguere, Mohand & Schmidt (2022), [Mapping artisanal and small-scale mines at large scale from space with deep learning](https://doi.org/10.1371/journal.pone.0267963) | PLOS One 17(9) | 3 | A deep-learning model (a convolutional neural network) detects artisanal mining sites in satellite imagery. | RQ2. A ready method for mapping mine sites at scale. |
| Raineri (2020), [Gold Mining in the Sahara-Sahel: The Political Geography of State-making and Unmaking](https://doi.org/10.1080/03932729.2020.1833475) | The International Spectator 55(4) | 3 | Interviews across Niger, Mali and Chad. Artisanal gold can support hybrid state-building or drive conflict, depending on place. | RQ1. Counter-view: capturing a resource does not always fuel conflict. |
| Raineri, Nagarajan, Albert, Ndiaye & Stoddard (2025), [Comparing Jihadist Governance in the Sahelian Branches of the Islamic State](https://doi.org/10.1093/afraf/adaf026) | African Affairs 124(496) | 4 | Compares governance, including political-economic governance, across Islamic State branches in the Sahel. | RQ3, RQ4. Covers ISSP, JNIM's rival, not JNIM itself. |
| Cold-Ravnkilde & Ba (2025), [Jihadist Ideological Conflict and Local Governance in Mali](https://ideas.repec.org/a/taf/uterxx/v48y2025i3p300-315.html) | Studies in Conflict & Terrorism 48(3) | 4 | How local leaders of al-Qaeda and Islamic State franchises in Mali frame their fight and govern. | RQ4. Argues global ideology matters locally, which bears on the affiliate–core link. |
| Marten (2019), [Russia's use of semi-state security forces: the case of the Wagner Group](https://doi.org/10.1080/1060586X.2019.1591142) | Post-Soviet Affairs 35(3) | 4 | Case study of Wagner in Syria, Sudan and the Central African Republic, drawn mainly from Russian-language sources. | RQ1, Russian side. Predates Mali and Africa Corps. |
| Kalyvas (2006), [The Logic of Violence in Civil War](https://www.cambridge.org/core/books/logic-of-violence-in-civil-war/3DFE74EA492295FC6940D58CA8EF4D5C) | Cambridge University Press | Book | Theory linking territorial control to civilian collaboration and to where violence happens. | RQ2. The theory behind a control scale (state, contested, influence, control). |

### Grey literature (primary evidence)

| Source | Tier | What it adds | RQ |
| --- | --- | --- | --- |
| UN Monitoring Team, [37th report, S/2026/44](https://www.ecoi.net/en/document/2143431.html) (Feb 2026), and its 2026 follow-up [as reported by Reuters](https://al-monitor.com/originals/2026/08/50-million-hostage-ransom-funded-al-qaedas-mali-offensive-un-says) | G-A / G-C | JNIM is the wealthiest al-Qaeda affiliate after al-Shabaab; part of a ransom of about $50 million reached AQIM, AQAP and al-Qaeda's core. | RQ4 |
| GI-TOC & ACLED, [JNIM and illicit economies](https://globalinitiative.net/wp-content/uploads/2023/10/JNIM-Non-state-armed-groups-and-illicit-economiesin-wWest-Africa-GI-TOC-ACLED-October-2023.pdf) (2023) | G-B | JNIM's taxation of gold, goods and zakat as a form of governance. | RQ1, RQ3 |
| GI-TOC, [The business of war](https://globalinitiative.net/wp-content/uploads/2026/11/The_business_of_war_Sahel_compressed.pdf) (Nov 2026) | G-B | Current mapping of illicit markets and conflict in the central Sahel. | RQ1, RQ3 |
| Clingendael, [Cattle wahala](https://www.clingendael.org/pub/2025/cattle-wahala/1-introduction) (2025), and GI-TOC, [cattle rustling in the Burkina–Côte d'Ivoire–Ghana tri-border area](https://globalinitiative.net/wp-content/uploads/2025/07/Flore-Berger-Cattle-rustling-and-insecurity-Dynamics-in-the-tri-border-area-between-Burkina-Faso-Côte-dIvoire-and-Ghana-GI-TOC-July-2025.v3.pdf) (2025) | G-B | Stolen cattle are laundered through markets in Ghana and Côte d'Ivoire; Clingendael calls the coastal supply chain a knowledge gap. | RQ3 |
| EIA, [Poached Timber](https://eia.org/wp-content/uploads/2022/05/EIA_US_Mali_Timber_report_0422_FINAL.pdf) (2022) | G-B | Malian kosso rosewood exported to China despite a ban; links to ivory smuggling. | RQ3 |
| UNODC, [Fuel trafficking in the Sahel](https://www.ecoi.net/en/file/local/2088250/TOCTA_Sahel_fuel_2023.pdf) (2023) | G-A | Four fuel smuggling routes into the Sahel, taxed by armed groups. | RQ3 |
| Swissaid, [gold study](https://www.swissaid.ch/en/media/press-release-gold-study-2024/) (2024; 2024 figures reported in 2026) | G-B | Mirror-statistics estimate of undeclared African gold reaching the UAE. | RQ5 |
| C4ADS, [Africa Corps flight analysis](https://c4ads.org/?p=6693) (Aug 2026) | G-B | Takeoffs and landings by Russian forces in Mali, Burkina Faso and Niger, 2025–2026, from flight data and imagery. | RQ1 |
| CSIS, [Base development in Mali](https://www.csis.org/analysis/base-development-mali-indicates-continued-russian-involvement) | G-B | Satellite imagery of the Russian base at Bamako. | RQ1 |
| Human Rights Watch, [burned hamlets on the Dori–Sebba route](https://www.hrw.org/modal/113489) | G-B | Burnings documented in satellite imagery along a convoy route. | RQ2 |
| U.S. Treasury, [Treasury Sanctions Alain Goetz and a Network of Companies Involved in the Illicit Gold Trade](https://home.treasury.gov/news/press-releases/jy0664) (17 Mar 2022) | G-A | OFAC designated African Gold Refinery (Entebbe) and Alain Goetz for refining gold that funded armed groups in eastern DRC. | RQ1, RQ5 |
| Bloomberg investigation (Oct 2026), as reported by [Uganda Business News](https://ugbusiness.com/2026/10/economy/commodities/nearly-half-of-ugandas-gold-exports-come-from-firm-bloomberg-links-to-sanctioned-network) | G-C | Thaba Investments, registered at the sanctioned refinery's address, handled nearly half of Uganda's gold exports in the year to June 2026 and shares suppliers and a shipper with it. Thaba and Goetz deny any link. | RQ1, RQ5 |
| BBC, [Mali begins building Russian-backed gold refinery](https://www.bbc.com/news/articles/c98w49220rko) (Jun 2025); [Business Insider Africa](https://africa.businessinsider.com/local/markets/mali-strikes-gold-refining-deal-with-russia-to-curb-export-losses/mzl3y9y) | G-C | Mali (62%) and Russia's Yadran Group are building a 200-tonne-a-year refinery (SOROMA-SA) at Senou, near Bamako airport. | RQ1 |

## Trade and corporate evidence (Sayari)

Customs records show Malian gold moving east to a Ugandan refinery that Sayari links to a U.S.-sanctioned network. The same records hold no rosewood or cattle exports from Mali or Burkina Faso, so those chains cannot be traced from customs data. All queries were run on 30 November 2026; every entity links to its Sayari Graph record.

### What the records show

| Corridor (HS 7108, unwrought gold) | Shipments | Dates | Main counterparties | Risk flags |
| --- | --- | --- | --- | --- |
| Mali → Uganda | 61 | Nov 2024 – Feb 2026 | All 61 to [Thaba Investments Ltd](https://graph.sayari.com/resource/entity/_rdvX0CfjJlyIDpAmGCYFg) (Entebbe, Uganda TIN 1018257669) | Sayari marks Thaba as *possibly the same as* [African Gold Refinery Ltd](https://graph.sayari.com/resource/entity/wHCfR7GV1D6xQAltLq_b4w) (OFAC SDN no. 32791), at the same address: Plots M103/M106, Sebugwawo Road |
| Mali → India | 26 | 2023 | Gold doré to [Bright Metal Refiners](https://graph.sayari.com/resource/entity/1uyLR7t1FtnI9RBW7AoIdA), [Precious Metals Refiners](https://graph.sayari.com/resource/entity/CrOrZM6RwnZFX-raxZ0qwg) and [Agnis Bullion House](https://graph.sayari.com/resource/entity/u8j3WyCj8TAZBElpCV03eA); shippers include [Diamant d'Afrique SARL](https://graph.sayari.com/resource/entity/ng1L0MR7fsgtI_-qbghbIA), [Africa Gold SARL](https://graph.sayari.com/resource/entity/lMNXa9QmufDIwCVTs02-vg) and [Memas Commodities DMCC](https://graph.sayari.com/resource/entity/XfMhaCsxy1NQp4XqczxR6w) (Dubai) | Shippers flagged for conflict-mineral and child-labour exposure |
| Mali → Turkey | 17 | 2019 – 2022 | [Raffinerie d'Or Marena Gold Mali](https://graph.sayari.com/resource/entity/P2qUV3J99tlpNAQt2mm6pw) to [Turan Kıymetli Madenler](https://graph.sayari.com/resource/entity/sFEG3gvGJA2_Iv2KQuipTQ) (Istanbul) | Shipper flagged for conflict-mineral exports |
| Mali → anywhere, rosewood / timber (HS 4403 and keyword search) | 0 | — | — | — |
| Burkina Faso → anywhere, cattle (HS 0102 and keyword search) | 0 | — | — | — |

**The Ugandan leg is the main lead.** Three independent pieces line up:

1. **Sanctions.** OFAC designated African Gold Refinery and Alain Goetz in March 2022 for refining Congolese conflict gold ([Treasury](https://home.treasury.gov/news/press-releases/jy0664)).
2. **Entity resolution.** Sayari matches Thaba to the sanctioned refinery by address. Its watchlist screen also finds Thaba two steps from sanctioned Russian banks and miners through a shared freight forwarder ([Ferrari Logistics Middle East FZE](https://graph.sayari.com/resource/entity/gNfmqkDeL1izwKoN7_oMpg)). That path reflects shipping logistics, not ownership.
3. **Reporting.** A Bloomberg investigation (October 2026) found that Thaba was registered at the refinery's address from 2021, that six of the refinery's suppliers later sold only to Thaba, and that Ferrari Group carries almost all of Thaba's exports. Thaba's 80% owner and Goetz both deny any link, and Bloomberg found no document showing that Goetz controls Thaba ([Uganda Business News](https://ugbusiness.com/2026/10/economy/commodities/nearly-half-of-ugandas-gold-exports-come-from-firm-bloomberg-links-to-sanctioned-network); [Kenya Insights](https://kenyainsights.com/how-a-belgian-gold-dealer-has-circumvented-sanctions-and-remains-at-the-heart-of-a-gold-smuggling-syndicate-in-africa)).

The reporting reviewed here does not mention Mali. **A Mali-to-Uganda gold route through this refinery may therefore be new evidence from these customs records**; a wider literature search should check this before it is claimed. It bears on RQ1 (who buys Sahelian gold) and RQ5 (gold declared as leaving Mali for Uganda should show up in mirror statistics).

### Why this is a lead, not a finding

- **The supplier records are messy.** Shipper fields join names, places and countries into one string (for example "KOSSOKO BRAMAMA MALI MSEHLA RODNEY SOUTH AFRICA"). They are probably consignor and origin fields merged during data entry, so they do not identify who mined or sold the gold.
- **Declared origin does not match departure.** All 61 Uganda shipments are recorded as leaving Mali, but the product origin is Mali for 30, Burkina Faso for 11, South Africa for 10, Kenya for 5, Cameroon for 3 and Egypt for 2. This mismatch is a known pattern in laundering through declared origin, and a known data-quality problem; on these records alone it is impossible to tell which.
- **"Possibly the same as" is not proof of ownership.** It is a match on address and records. The sanctions risk depends on beneficial ownership, which is disputed.
- **Nothing here touches JNIM or Russian forces directly.** No record links a JNIM-taxed site or a Russian-controlled mine to these shipments. Sayari returned no usable record for JNIM or the Wagner Group, and no match for Wagner's former Mali chief Ivan Maslov: none of the same-name results checked carries a sanctions flag, so none is the OFAC-designated person.

**Gap for RQ3 and RQ5:** with no rosewood or cattle records, the RQ3 chains must rest on grey literature and fieldwork. Mirror statistics from UN Comtrade (method 3) become the only quantitative test for those goods.

## Satellite imagery

Free imagery from NASA's Global Imagery Browse Services (GIBS) is enough to check change at the scale of a corridor or a facility. Below are two before/after pairs from the **Harmonized Landsat–Sentinel-2 (HLS)** product at 30 m. The **[Sahel War Economies dashboard](https://lolacranef.github.io/Tracking-Trafficking/dashboard/)** ([source](dashboard/)) puts this imagery under a before/after swipe and overlays the research: zones of armed-group control and influence on a 0.25° grid, documented taxation points (gold, cattle, fuel), fuel-blockade and smuggling corridors, state and Africa Corps posts, and the gold export routes from Sayari. A timeline replays control changes since 2023, a ten-step guided tour walks through each finding, and every shape opens its sources, confidence level and type of evidence.

**Why GIBS:** it is free, needs no account to view, has daily global coverage, and can be embedded as static images (below) or web-map tiles (the viewer). For finer detail, Copernicus Browser gives Sentinel-2 at 10 m with a free account; NASA FIRMS gives VIIRS fire detections at 375 m, the closest free proxy for burnings.

### Dori–Sebba convoy corridor, Burkina Faso

| 11 November 2024 | 1 November 2026 |
| --- | --- |
| ![Dori–Sebba, 11 Nov 2024](assets/satellite/dori-sebba_2024-11-11_hls-s30.jpg) | ![Dori–Sebba, 1 Nov 2026](assets/satellite/dori-sebba_2026-11-01_hls-s30.jpg) |

*HLS Sentinel-2 (S30), true colour, 0.3°W–0.8°E, 13.2–14.2°N. Source: NASA GIBS.*

The dark patches are burn scars from the dry season, and their pattern differs between the two years. At 30 m that is all the image can show: the hamlet burnings Human Rights Watch documented need finer imagery. This pair illustrates the limit Witmer (2015) describes, and why method 1 needs either 10 m Sentinel-2 or the FIRMS fire record matched to ACLED events.

### Senou, Bamako: site of the Yadran–SOROMA refinery

| 10 November 2024 (before construction) | 7 November 2026 |
| --- | --- |
| ![Senou, 10 Nov 2024](assets/satellite/senou-bamako_2024-11-10_hls-s30.jpg) | ![Senou, 7 Nov 2026](assets/satellite/senou-bamako_2026-11-07_hls-s30.jpg) |

*HLS Sentinel-2 (S30), true colour, 8.04–7.88°W, 12.48–12.60°N. Construction began in June 2025. Source: NASA GIBS.*

The 2026 image shows a new perimeter track enclosing the area north-west of the runway, which is absent in 2024. The five-hectare refinery itself cannot be picked out at 30 m. To confirm it, use the viewer's Esri layer or Copernicus Browser at 10 m. This site is state infrastructure, so it is safe to map, and it gives the Russian side of RQ1 a physical trace.

**Ethics:** the viewer's presets stop at region or facility scale, in line with the ethics check below. No active artisanal mine sites are marked.

## Update: research guide, mirror statistics and RQ6 (30 November 2026)

The findings now live in a [research guide](https://lolacranef.github.io/Tracking-Trafficking/dashboard/guide.html) organised by research question. Three additions matter most:

- **RQ5, mirror statistics (UN Comtrade, HS 7108).** In 2022 the UAE recorded $5.57bn of gold imports from Mali while Mali declared $19m of exports to the UAE; Niger's partners recorded $2.68bn in 2021 against $78m declared. Uganda recorded $361m from Mali and $432m from Burkina Faso in 2024, none of it declared by the exporters, which independently corroborates the Thaba customs records.
- **RQ6, crypto.** None of the 52 OFAC entries for Sahel groups, Wagner or the gold network carries a digital-currency address, so there is no public on-chain trail. The UN Monitoring Team (S/2026/651) reports rising use of "cryptocurrencies/hawala" by terrorist groups generally; for JNIM, analysts find little evidence of adoption. The plausible conversion point is settlement at trading hubs (Dubai's DMCC began a USDT pilot with Tether in June 2026), not the mine.
- **Correction.** The army and Africa Corps retook Kidal town on 6 October 2026; the map now shows FLA control from April to October only.

## Controversies, consensus and open problems

The field agrees that armed groups in the Sahel live off taxed local economies. It disagrees on what "control" means, on how global these groups are, and on whether capturing resources always fuels conflict.

**Consensus**

- JNIM's revenue is diversified: artisanal mining, kidnapping, livestock theft and taxation, not one source (GI-TOC/ACLED 2023; ADF 2025).
- Taxation is also governance: armed groups that tax build state-like functions (Sánchez de la Sierra 2020; GI-TOC/ACLED 2023).
- Most violence near mines happens along roads, in settlements and at trading centers, not inside concessions (ACLED analysis, 2026).

**Controversies**

- **How much territory JNIM controls.** Estimates for Burkina Faso range from about 40% "effective control" (Washington Examiner, 2026) to 60% "influence or control" (ACLED, via Reuters). The gap is a problem of definition, not just of data.
- **Local or global.** One camp stresses local grievances, another stresses the al-Qaeda link, and a third argues for a mix of both (Cold-Ravnkilde & Ba 2025; Raineri et al. 2025). The 2026 UN ransom finding adds evidence about money to this debate for the first time.
- **Does capturing resources cause conflict?** Berman et al. (2017) find it does, at scale. Raineri (2020) finds it can also stabilize an area, depending on place.
- **What Russia gets.** Analysts disagree on whether Wagner and Africa Corps secured gold access in Mali or were paid indirectly from state gold revenue (War on the Rocks, 2026).

**Open problems**

- Hawala and cash settlements cannot be observed, so every claim about money rests on a trail of goods.
- The military governments restrict reporting, so ACLED's event data has growing blind spots in Mali, Burkina Faso and Niger.
- Nothing yet links a specific commodity stream (cattle, rosewood) to money reaching al-Qaeda's core.

## Methods

RQ1 is mainly **descriptive**: it traces who earns what, and where. RQ2 is **causal**: does a takeover cause new mining or logging? The ranking below serves both, most appropriate first.

| Rank | Method | Why it fits | Data needed | Minimum sample | Key assumptions | Identification (if causal) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Event study on a grid: satellite change detection around takeovers | Tests RQ2 directly: does pit or clearing area rise after control shifts? | Sentinel-2 imagery (free, 10 m); ACLED territory-transfer events; Couttenier et al. (2022) mine detector | About 30 or more grid cells with a takeover and clear imagery before and after | ACLED records takeovers at the right time; imagery detects new pits or clearing | Takeovers happen at different times, so compare with cells not yet taken over, and check for trends before each takeover |
| 2 | Process tracing of commodity chains, cross-checked against several sources | Fits RQ1 and RQ3: follows one chain from site to market to buyer | Grey literature, ACLED, Sayari corporate and trade records, 10–15 expert interviews | 3–4 chains (cattle, rosewood, fuel, Russian gold) | Each link needs two independent sources | Not causal; uses "smoking gun" and "hoop" tests on each link |
| 3 | Mirror-statistics panel | Fits RQ5: measures what leaves a country without being declared | UN Comtrade exports and imports by product code and partner, 2015–2025 | All Sahel and coastal partner pairs for 3–5 product codes | Gaps larger than normal reporting error signal smuggling | Compare gaps before and after a shock (CITES suspension 2022; Mali fuel blockade 2025) |
| 4 | Network analysis of affiliate finance | Fits RQ4: maps documented flows between JNIM, AQIM, AQAP and al-Qaeda's core | UN Monitoring Team reports, sanctions designations, court records | Every documented transfer, however few | Reported flows are a sample of the real ones | Not causal |

**Not suitable:**
- A cross-country regression on terrorism financing: there are too few countries, and the money itself is unobserved.
- A survey of miners or herders in JNIM-held areas: it is unsafe for respondents and survey staff without strong institutional protection.

**Mini-design blueprints**

1. **Event study.** Divide the Liptako–Gourma region and southern Burkina Faso into 0.1° grid cells. Code each cell by quarter as state, contested, influence or control, using ACLED. Measure bare-ground or cleared area per cell from Sentinel-2 composite images. Estimate the change after a takeover compared with cells not yet taken over.
2. **Process tracing.** For cattle, trace one corridor: theft reports in Burkina Faso, then markets in Upper West Ghana and Bounkani (Côte d'Ivoire), then buyers in southern Ghana. Confirm each link with two sources and record your confidence in it.
3. **Mirror statistics.** Pull flows of rosewood logs (HS 4403) and live cattle (HS 0102) by partner country. Flag gaps that jump after bans or blockades.
4. **Network analysis.** Build a directed graph of documented transfers, marking each link by evidence tier (G-A to G-C).

**A quantitative and a qualitative example:** the event study (1) is the quantitative test of RQ2; the cattle process tracing (2) is the qualitative test of RQ3.

## Red Team audit

The audit found no invented sources and one overstated claim, which has been fixed. It also found three places where the argument goes further than the evidence. Each check follows the CoLab Red Team list.

| Check | Finding | Action |
| --- | --- | --- |
| Citations match real sources | All 11 peer-reviewed items matched to a publisher or index record with authors, journal, volume and pages. Cold-Ravnkilde & Ba has no DOI on the record found, so it links to RePEc. | None |
| Passages support the claims | Each summary matches the abstract or record. One sentence said existing studies "infer from surveys", but Berman et al. use mine datasets, not surveys. | Fixed in Research questions |
| Inconsistencies | The Burkina Faso control figures came from two sources but were credited to one. Swissaid's latest figures are 2024 data reported in 2026. | Control figures fixed; Swissaid numbers dated as 2024 |
| Speculative leaps | (1) No evidence yet links cattle or rosewood money to al-Qaeda's core, and RQ4 must say so. (2) ACLED records few formal "territory transfer" events in the Sahel, so the event study may lack cases. (3) The 0.1° grid and the "30 or more cells" threshold are rules of thumb, not sourced. | Keep RQ4's wording at "tests whether"; count ACLED takeover events in a pilot before committing to method 1 |
| Missing perspectives | Clingendael reports that VDP militias, armed by the state, also steal cattle, so not all rustling is JNIM's. Abuses by Malian forces and Russian units shape both territorial control and ACLED's data. Chinese trading networks drive rosewood demand. Sahelian scholars and community voices are underrepresented in this source list. | Code actors beyond JNIM; add sources by Sahelian authors in the next run |
| Real literature gaps | RQ3: Clingendael itself names the coastal cattle chain a knowledge gap. RQ4: the UN ransom finding (2026) is new, so the question is open. RQ2: plausible but unproven, because this run did not use a systematic search tool such as Scite or Elicit. | Run a systematic search for RQ2 before claiming the gap |
| Trade-record quality (added 30 Nov) | Sayari shipper fields for the Mali→Uganda gold are merged strings; declared origin (Mali, Burkina Faso, South Africa, Kenya and others) conflicts with departure (all Mali). The Thaba–AGR link is a "possibly same as" match, and both parties deny it. | Treat as a lead; pull the underlying customs records (`get_record`) and the Ugandan company filings before citing |
| Satellite claims (added 30 Nov) | 30 m HLS cannot show hamlet burnings or a 5 ha building. The Dori–Sebba and Senou pairs show only burn scars and a perimeter track. | Captions say so; confirm at 10 m or with FIRMS fire data |
| Conflicting facts to flag | Reports place the Intahaka mine about 80 km from Gao but disagree on the direction. Accounts of Niger's seized uranium conflict: an airlift to Russia vs. an offer to return it to Orano, the French company that ran the mine. | Mark both as uncertain wherever used, including the dashboard |

**Ethics check:** mapping exact sites tied to named armed groups can endanger miners and their communities. Publish results at grid level, not as pinpointed coordinates of active sites.

## Consistency check, next steps and tool feedback

The output meets every rule in the Researcher prompt except one: it found too few peer-reviewed sources specific to the Sahel, and says so instead of padding the list.

**Consistency check against the prompt**

- [x] Several specific, feasible research questions grounded in theory (5)
- [x] Keywords for each question
- [x] Rubric score, peer-review status and a verification link for every cited article
- [x] Each article's design, finding and relevance; imperfect matches flagged
- [x] Gaps stated where no peer-reviewed work was found
- [x] Controversies, consensus and open problems
- [x] 3–5 ranked methods with data, sample, assumptions, identification and a mini-design
- [x] A quantitative and a qualitative example
- [ ] Clarifying questions asked live (replaced by stated assumptions)

**Next steps**

1. Download ACLED data for Mali, Burkina Faso and Niger (2018–2026) and count territory-transfer events, to decide whether the event study is feasible.
2. Run a systematic search for RQ2 in Scite or Elicit, and read the abstracts of papers that cite Berman et al. (2017) and Couttenier et al. (2022).
3. Pull UN Comtrade mirror data for cattle and rosewood logs as a low-cost first test of RQ5.
4. Load the ACLED and NASA FIRMS files into the Sahel dashboard and inspect one corridor (Dori–Sebba) before and after 2025.
5. Line up three or four expert interviews, starting with authors at GI-TOC or Clingendael.
6. Follow the Mali→Uganda gold lead: retrieve the source customs records in Sayari, compare Mali's declared gold exports to Uganda with Uganda's recorded imports in UN Comtrade (a direct test of RQ5), and ask the Bloomberg reporters whether Malian supply came up.
7. In the [dashboard](https://lolacranef.github.io/Tracking-Trafficking/dashboard/), step through 2025–2026 at Senou to date the start of refinery construction, and repeat the Dori–Sebba pair at 10 m in Copernicus Browser.

**Suggested updates to the CoLab tool**

1. **Write the Red Team prompt.** The paper describes the agent's job but gives no actual prompt. The audit table above could serve as its template.
2. **Add a grey-literature tier.** In security and illicit-finance research, the primary evidence is UN, NGO and court material. A journal-only rubric either pushes it out or leaves it unscored.
3. **Replace live clarifying questions with an assumptions block.** Deep research tools often run without pausing, so the prompt should ask them to state their assumptions when they cannot ask.
4. **Require an "already answered?" search** for each question before proposing it, checking it against work that might disprove or already settle it.
5. **Ask for an AI-use log as an output.** The paper's own guardrails recommend one, but the prompt never asks for it.
6. **Add an ethics line for conflict research:** check that a method or map cannot endanger the people it studies.

## What the CoLab prompt contributed

| Part of the output | Came from the prompt | Came from earlier conversation or the researcher |
| --- | --- | --- |
| Topic, actors, satellite and territorial-control framing | — | Yes: chosen in conversation before the prompt was run |
| Shaping the topic into five formal questions with keywords | Yes | Drafts of RQ1, RQ3 and RQ4 existed already |
| Peer-reviewed anchors (Berman et al., Sánchez de la Sierra, Fisman & Wei, Kalyvas and others) | Yes: the journal rules pushed the search beyond the NGO and news sources used earlier | — |
| Explicit statement that no peer-reviewed work covers cattle, rosewood or Africa Corps deals | Yes: the "if none exist, state this" rule | — |
| Rubric scores and verification links | Yes | The G-scale for grey literature was added on top |
| Controversies, consensus and open problems | Yes | — |
| Ranked methods with blueprints | Yes: the event-study design for RQ2 came out of this step | — |
| Red Team fixes and the missing-perspectives finding (VDP militias, Sahelian authors) | Yes: the paper's checklist | — |
| Dashboard | — | Built separately from the conversation's framing |
