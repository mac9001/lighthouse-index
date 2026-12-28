import type { Lighthouse, ListDef } from '../types';
import {
  architecturesMap,
  calculateHorizonRange,
  countriesMap,
  dataset,
  erasMap,
  formatBuiltYear,
  formatHeight,
  formatRange,
  getGlobalAverages,
  lensClassesMap,
  regionsMap,
  statusesMap,
} from './db';
import { parseLightCharacteristic } from '../lib/flashPattern';

export const REGION_GUIDES: Record<string, { overview: string; geography: string; evolution: string }> = {
  'north-atlantic-europe': {
    overview:
      'North Atlantic Europe birthed modern offshore lighthouse engineering. Faced with submerged granite reefs, fierce Atlantic depressions, and some of the densest transatlantic shipping corridors on Earth, British, Irish, French, Nordic, and Baltic builders perfected dovetailed sea towers and hyperradiant Fresnel optics.',
    geography:
      'The English Channel, Bay of Biscay, Irish Sea, Skagerrak, and Gulf of Bothnia combine abrupt tidal ranges, submerged sandstone and granite ledges, heavy winter spray, and persistent advection fog—turning high-visibility landfall lights into indispensable lifelines.',
    evolution:
      'Open coal braziers atop medieval promontories like Hook Head and Kõpu gradually yielded to John Smeaton’s interlocking stone Eddystone profile, Augustin-Jean Fresnel’s 1823 glass lens trials at Cordouan, late-nineteenth-century offshore rock towers such as Ar-Men and Fastnet, and today’s solar-electric LED automation.',
  },
  'mediterranean-black-sea': {
    overview:
      'The Mediterranean basin preserves humanity’s deepest continuous beacon heritage—stretching from Hellenistic Alexandria’s lost multi-tiered Pharos to Genoa’s towering medieval harbor sentinel, Venetian breakwater minarets, and international strait gateways.',
    geography:
      'Clear arid horizons, narrow maritime straits like Gibraltar and the Bosphorus, steep calcareous cliffs, and ancient trading ports rewarded tall masonry shafts visible over coastal haze and reliable nighttime signature flashes separating port entrances from bright urban shorelines.',
    evolution:
      'Whereas northern ocean towers wrestled relentless storm waves, Mediterranean beacons prioritized earthquake resilience, multicultural architectural adaptation—blending Roman, Byzantine, Venetian, Ottoman, and Egyptian construction—and long-distance optical clarity across deep ancient sea lanes.',
  },
  'us-east-gulf': {
    overview:
      'The United States East and Gulf coasts host an iconic chain of striped, spiraled, checkered, and unpainted red-brick conical towers built to warn wooden clippers and steamships off low barrier islands, shifting shoals, and coral reefs.',
    geography:
      'Low sandy coastal relief along Cape Cod, Long Island, the Outer Banks, Georgia, and the Florida Keys offers scant natural elevation, forcing 19th-century Army Corps engineers to build extraordinarily tall brick tubes above deep timber grillages and granite plinths.',
    evolution:
      'Unique daytime paint schemes—such as Cape Hatteras’s diagonal barber pole, Cape Lookout’s compass diamonds, and St. Augustine’s spiral bands—let crews identify hazards by eye alone before distinctive Fresnel flash periods guided them safely past Diamond Shoals and Key West after dark.',
  },
  'us-west-great-lakes': {
    overview:
      'America’s Pacific coast and Great Lakes pair towering basalt sea cliffs and dense marine fog belts with sudden freshwater gales that rival open oceans in wave steepness and shipwreck toll.',
    geography:
      'Unlike the flat Atlantic coastal plain, California, Oregon, Washington, and Minnesota’s North Shore furnish towering volcanic headlands—so engineers often placed compact masonry or iron towers low below bluff crests to keep beams underneath lingering summer stratus clouds.',
    evolution:
      'Seismic threats reshaped West Coast design after the 1906 earthquake led to Point Arena’s reinforced-concrete tower, while iron-ore magnetic anomalies and ferocious autumn storms spurred icons like Split Rock and Cape Disappointment’s rare alternating white-and-red beacon.',
  },
  'canada-latin-america': {
    overview:
      'Spanning granite Atlantic coves in Nova Scotia and Newfoundland, fortified Caribbean stone bastions, towering Patagonian cast-iron lattices, and sub-Antarctic outposts, Canada and Latin America illuminate some of the globe’s most extreme latitudes.',
    geography:
      'From iceberg-choked North Atlantic approaches and rainforest-fringed Pacific fjord trails to the converging Roaring Forties swells off Cape Horn and the Beagle Channel, maritime stations here confront extreme temperature swings, ferocious wind loads, and vast coastal isolation.',
    evolution:
      'Eighteenth-century rubblestone towers like Sambro Island stand alongside prefabricated French wrought-iron skeleton spires like Recalada a Bahía Blanca and modern fiberglass-steel beacons engineered to endure 100-knot Antarctic storm corridors.',
  },
  'asia-indian-ocean': {
    overview:
      'Asia and the Indian Ocean unite historic Scottish-designed Meiji brick towers in Japan, fortified Qing coastal stations in Taiwan, colonial rampart lanterns in Sri Lanka and India, and Jeddah’s record-setting 133-meter modern concrete port spire.',
    geography:
      'Typhoon alleys across the South China Sea and Luzon Strait, monsoon currents along the Malabar and Coromandel coasts, seismic zones encircling Honshu and Hokkaido, and the world’s densest shipping chokepoint through the Singapore Strait demand remarkable structural versatility.',
    evolution:
      'Nineteenth-century British and Spanish engineering networks—spearheaded by builders like Richard Henry Brunton in Japan and John Turnbull Thomson at Pedra Branca—evolved seamlessly into today’s radar-equipped, observation-ready reinforced concrete and tubular steel coastal landmarks.',
  },
  'africa-oceania': {
    overview:
      'Guarding the perilous southern ocean highways uniting the Atlantic, Indian, and Pacific basins, Africa’s cape beacons and Australia’s sandstone landfall towers remain among the brightest and most dramatically sited working lighthouses on Earth.',
    geography:
      'Relentless Southern Ocean swells, treacherous shoals off Cape Agulhas and Bass Strait, and persistent sea-fog shrouding towering promontories like Cape Point demanded massive first-order Fresnel optics placed at carefully surveyed cloud-clearing elevations.',
    evolution:
      'From Table Bay’s early 1824 masonry tower and Sydney’s neoclassical Macquarie Lightstation to Cape Point’s dazzling 10-megacandela lower-ledge beacon, regional authorities preserve working historic glass lenses at an unmatched proportion compared with much of the northern hemisphere.',
  },
};

export const ARCHITECTURE_GUIDES: Record<string, { overview: string; engineering: string; tradeoff: string }> = {
  'wave-swept-rock': {
    overview:
      'Wave-swept rock towers represent the pinnacle of pre-modern marine civil engineering, anchoring monumental masonry directly onto exposed offshore ledges that vanish beneath breaking surf during every high tide.',
    engineering:
      'Inspired by John Smeaton’s oak-tree Eddystone geometry and refined by Robert Stevenson and James Douglass, thousands of granite blocks are cut in interlocking dovetail keys, bedded into rock sockets, and weighted heavily in solid lower tiers so wave energy slides upward without shifting courses.',
    tradeoff:
      'Construction demanded extreme human endurance across brief calm-water tide windows—taking fourteen years at Ar-Men—and cramped living cylinders made crew reliefs perilous until helicopters and solar automation retired keepers.',
  },
  'conical-masonry': {
    overview:
      'Tapered conical brick and dressed-stone cylinders define the classic coastal lighthouse silhouette, pairing wide load-bearing foundations with sleek upper walls that shed hurricane-force wind pressure efficiently.',
    engineering:
      'Hollow double-walled brick construction—pioneered across the U.S. Outer Banks, France, Japan, and South Africa—minimizes weight while shielding spiral cast-iron stairs from condensation. Distinct daymark spirals, bands, and diamond checks prevent visual confusion between neighboring stations.',
    tradeoff:
      'Tall brick shafts remain vulnerable to seismic shaking and undermining coastal erosion, forcing historic relocations like Cape Hatteras’s 884-meter move in 1999 or steel-sleeve stabilization at Big Sable Point.',
  },
  'cast-iron-skeleton': {
    overview:
      'Bolted cast-iron plate towers and open wrought-iron lattice skeletons offered rapid factory prefabrication, lighter transport to remote reefs, and exceptional storm-wind transparency.',
    engineering:
      'Eiffel-era workshops cast curved modular segments shipped flat by sail or steam and bolted onto concrete pads, oak mudflat pilings, or deep pneumatic caissons—allowing towering open-frame structures like Recalada a Bahía Blanca (67 m) and windswept headland beacons like Point Reyes.',
    tradeoff:
      'Salt-air corrosion requires relentless scraping and protective painting, and rigid iron cylinders vibrate noticeably inside hurricane breakers unless internally lined with masonry or concrete grout.',
  },
  'stone-tower': {
    overview:
      'Square, octagonal, and polygonal ashlar or rubblestone towers span over two millennia of beacon architecture—encompassing ancient Alexandria’s stepped limestone prototype, Roman Coruña’s inner core, medieval Hook Head, and Renaissance Cordouan.',
    engineering:
      'Thick rubble-filled or quarried sandstone and granite courses deliver unmatched durability against coastal spray and fire, frequently integrating vaulted keeper halls, defensive battlements, or royal chapels directly inside the vertical footprint.',
    tradeoff:
      'Heavy straight-walled masonry requires prodigious local stone quarrying and lacks the effortless aerodynamic shedding of smooth curved cylinders in peak cyclonic gales.',
  },
  'square-house': {
    overview:
      'Square, cottage-integrated, and compact stucco towers anchor sheltered bays, high coastal cliffs, shifting dunes, and remote island family stations where architectural shelter mattered as much as extreme tower height.',
    engineering:
      'Combining keeper living quarters directly beneath or around the central lantern drum reduced wind exposure, conserved winter heating fuel, and simplified construction using local timber framing, brick, or lime-plastered masonry.',
    tradeoff:
      'Because house-integrated stations sit lower than tall freestanding towers, their optical horizon relies heavily on elevated cliff or headland terrain, and timber frames require vigilant upkeep against storm rot.',
  },
  'modern-concrete-steel': {
    overview:
      'Post-1945 reinforced concrete, tubular steel, and sculpted observation-tower lighthouses reflect modern port engineering, seismic design codes, radar integration, and fully automated telemetry.',
    engineering:
      'Slip-formed poured concrete shafts, hyperboloid steel lattice cages, and fiberglass-clad modules go up rapidly at a fraction of dressed-stone labor costs—delivering soaring heights like Jeddah Light (133 m) and earthquake-resistant flexibility along active fault zones.',
    tradeoff:
      'Purely utilitarian automated towers rarely evoke the romantic craftsmanship of Victorian brick or hand-cut granite, though iconic examples like Enoshima Sea Candle and Sõrve achieve bold modern coastal elegance.',
  },
};

export const LENS_GUIDES: Record<string, string> = {
  'hyperradiant-fresnel':
    'Hyperradiant Fresnel optics (1,330 mm focal length) are the largest glass catadioptric lenses ever built, standing nearly four meters tall and weighing several tonnes. Developed in the 1880s to harness bright gas and electric lamps, only a handful survive—casting megacandela beams past 30 nautical miles from stations like Créac’h and Cabo de São Vicente.',
  'first-order-fresnel':
    'First-order Fresnel lenses (920 mm focal length) served as the flagship landfall beacons of the nineteenth century. Comprising hundreds of hand-ground concentric prism rings floating frictionlessly inside a mercury trough, they gather stray lamplight into razor-sharp horizontal beams visible up to 25–34 nautical miles across major capes and ocean approaches.',
  'second-order-fresnel':
    'Second-order Fresnel lenses (700 mm focal length) balance extraordinary coastal punch with a slimmer lantern footprint suited to offshore islands and storm-swept rock towers where wider lantern houses would catch excessive wave spray or gale winds.',
  'third-order-fresnel':
    'Third-order Fresnel lenses (500 mm focal length) anchored secondary headlands, harbors, and major Great Lakes cliff stations—delivering crisp multi-panel flashes reliably across 15 to 26 nautical miles while fitting gracefully inside compact brick or granite domes.',
  'fourth-order-fresnel':
    'Fourth-order Fresnel optics (250 mm focal length) served as the versatile workhorse of coastal channels, rocky inlets, and historic island stations, providing economical, unmistakable short-to-medium range signatures across busy maritime corridors.',
  'led-modern':
    'Modern LED beacons, rotating VRB-25 aerobeacons, and sealed-beam arrays power contemporary automated coastlines with low solar energy consumption, long multi-year lamp lifespans, and precise electronic flash-character controllers matching historic IALA signatures.',
  'historic-oil-fire':
    'Historic oil, candle, coal-brazier, and wood-fire stations mark the eras preceding Augustin-Jean Fresnel’s 1823 optical revolution—including ancient Alexandria’s rooftop flame, Roman ramp-fed fires, medieval monastic coal grates, and early parabolic-reflector whale-oil lamps.',
};

export const ERA_GUIDES: Record<string, string> = {
  'ancient-medieval':
    'Built before 1500 CE, ancient and medieval beacons pioneered permanent coastal wayfinding using monumental limestone tiers, ox-hauled firewood ramps, and monastic vaulted stone towers whose foundations shaped maritime geography across two millennia.',
  'pre-1800':
    'Between 1500 and 1799, expanding Atlantic, Baltic, and colonial shipping spurred the first organized state lighthouse networks—marked by Cordouan’s Renaissance splendor, Estonia’s buttressed Hanseatic Kõpu tower, Sambro Island, Boston Light, and early U.S. federal beacons.',
  '19th-century':
    'The nineteenth century formed the undeniable golden age of lighthouse construction. Fresnel’s dioptric glass prisms, steam-powered fog signals, interlocking granite rock towers, and striped brick barrier spires turned treacherous global coasts into charted nocturnal highways.',
  'early-20th-century':
    'Between 1900 and 1945, engineers pushed beacons onto extreme sub-Antarctic rocks, seismic Pacific bluffs, and brutal North Sea tidal zones using reinforced concrete, electrified mercury-float lenses, wireless radio beacons, and pioneering automated acetylene lamps.',
  'modern-post-1945':
    'Post-war coastal aids integrated concrete port-control towers, solar power, radar transponders, and LED optics—ending centuries of full-time isolated keeper residency while preserving iconic towers as enduring maritime and architectural landmarks.',
};

export const STATUS_GUIDES: Record<string, string> = {
  'active-automated':
    'Active automated stations continue serving daily global shipping under remote Coast Guard, Trinity House, or national maritime telemetry—operating reliable solar or grid-powered optics without permanent on-site lighthouse keepers.',
  'active-heritage':
    'Active heritage lighthouses remain live aids to navigation while safeguarding original Fresnel glass lenses, historic masonry, or ceremonial keeper stewardship—bridging living maritime safety with public architectural preservation.',
  'decommissioned-museum':
    'Decommissioned and museum towers have retired from official Coast Guard light lists—often replaced by offshore buoys or modern adjacent masts—yet endure as restored maritime museums, coastal daymarks, or relocated heritage monuments.',
  'ruined-destroyed':
    'Ruined or destroyed entries preserve pivotal vanished beacons whose engineering legends, ancient visibility records, and coastal foundations still underpin every light tower built afterward.',
};

export function buildGroupStats(items: Lighthouse[]) {
  const count = items.length;
  const unescoCount = items.filter((l) => l.unesco).length;
  const activeCount = items.filter((l) => l.status_id === 'active-automated' || l.status_id === 'active-heritage').length;
  const fresnelCount = items.filter((l) => l.lens_class_id.includes('fresnel')).length;
  const avgTower = Math.round(items.reduce((acc, l) => acc + l.tower_height_m, 0) / Math.max(1, count));
  const avgFocal = Math.round(items.reduce((acc, l) => acc + l.focal_height_m, 0) / Math.max(1, count));
  const lit = items.filter((l) => l.range_nm > 0);
  const avgRange = Number((lit.reduce((acc, l) => acc + l.range_nm, 0) / Math.max(1, lit.length)).toFixed(1));
  const tallest = [...items].sort((a, b) => b.tower_height_m - a.tower_height_m)[0] ?? null;
  const highestFocal = [...items].sort((a, b) => b.focal_height_m - a.focal_height_m)[0] ?? null;
  const longestRange = [...items].sort((a, b) => b.range_nm - a.range_nm || b.focal_height_m - a.focal_height_m)[0] ?? null;
  const oldest = [...items].sort((a, b) => a.built_year - b.built_year)[0] ?? null;
  return {
    count,
    unescoCount,
    activeCount,
    fresnelCount,
    avgTower,
    avgFocal,
    avgRange,
    tallest,
    highestFocal,
    longestRange,
    oldest,
  };
}

export function buildLighthouseFaqs(lh: Lighthouse): Array<{ q: string; a: string }> {
  const region = regionsMap.get(lh.region_id);
  const arch = architecturesMap.get(lh.architecture_id);
  const lens = lensClassesMap.get(lh.lens_class_id);
  const era = erasMap.get(lh.era_id);
  const status = statusesMap.get(lh.status_id);
  const pattern = parseLightCharacteristic(lh.light_characteristic, lh.flash_period_s, lh.flash_color);
  const horizonDeck = calculateHorizonRange(lh.focal_height_m, 15);

  return [
    {
      q: `Where is ${lh.name} located and when was it built?`,
      a: `${lh.name} stands at ${lh.locality} in ${lh.country_name} (${region?.name ?? lh.region_name}), coordinates ${lh.lat.toFixed(3)}°, ${lh.lon.toFixed(3)}°. Its defining construction phase dates to ${lh.built_display} (${formatBuiltYear(lh.built_year)}) in the ${era?.name ?? lh.era_id} era${lh.automated_year ? `, and the station transitioned to automation or retirement in ${lh.automated_year}` : ''}.`,
    },
    {
      q: `What is ${lh.name}’s light characteristic and flash pattern?`,
      a: `Its documented IALA characteristic is ${lh.light_characteristic}: ${pattern.humanDescription}. ${lh.range_nm > 0 ? `Its luminous nominal range reaches approximately ${formatRange(lh.range_nm)}.` : 'Because the historic lantern is unlit or extinguished, it no longer carries an active nominal luminous range.'}`,
    },
    {
      q: `How tall is ${lh.name} and how far is its geographic horizon?`,
      a: `The structure stands ${formatHeight(lh.tower_height_m)} tall (#${lh.tower_height_rank} globally in this atlas), placing its focal plane at ${formatHeight(lh.focal_height_m)} above high water (#${lh.focal_height_rank}). Viewed from a ship bridge eye height of 15 meters, standard maritime refraction places its geometric horizon at roughly ${horizonDeck.totalNm} nautical miles (${horizonDeck.totalKm} km).`,
    },
    {
      q: `What architectural type and optic define ${lh.name}?`,
      a: `${lh.name} is classified as a ${arch?.name ?? lh.architecture_id} fitted with a ${lens?.name ?? lh.lens_class_id} optic and currently carries a status of ${status?.name ?? lh.status_id}. ${lh.architecture_note}`,
    },
    {
      q: `What maritime history shaped ${lh.name}?`,
      a: lh.history_note,
    },
    {
      q: `Is ${lh.name} a UNESCO World Heritage Site?`,
      a: lh.unesco
        ? `Yes. ${lh.name} holds UNESCO World Heritage recognition celebrating its outstanding historical, engineering, or cultural significance.`
        : `No. ${lh.name} is not currently listed as an individual UNESCO World Heritage Site, though it remains a major maritime landmark and protected coastal heritage structure.`,
    },
  ];
}

export function buildLighthouseEditorial(lh: Lighthouse) {
  const globalAvg = getGlobalAverages();
  const region = regionsMap.get(lh.region_id);
  const arch = architecturesMap.get(lh.architecture_id);
  const lens = lensClassesMap.get(lh.lens_class_id);
  const era = erasMap.get(lh.era_id);
  const status = statusesMap.get(lh.status_id);
  const pattern = parseLightCharacteristic(lh.light_characteristic, lh.flash_period_s, lh.flash_color);
  const beachRange = calculateHorizonRange(lh.focal_height_m, 2);
  const bridgeRange = calculateHorizonRange(lh.focal_height_m, 25);

  const heightDiff = Math.round(lh.tower_height_m - globalAvg.towerHeight);
  const heightPhrase =
    heightDiff > 3
      ? `${heightDiff} meters taller than the atlas average of ${globalAvg.towerHeight} m`
      : heightDiff < -3
        ? `${Math.abs(heightDiff)} meters shorter than the atlas average of ${globalAvg.towerHeight} m`
        : `broadly aligned with the atlas average of ${globalAvg.towerHeight} m`;

  const opticalSummary = `${lh.name} carries a tower height of ${formatHeight(lh.tower_height_m)} (${heightPhrase}) and a focal plane of ${formatHeight(lh.focal_height_m)}, ranking #${lh.tower_height_rank} in tower height, #${lh.focal_height_rank} in focal elevation, #${lh.range_rank} in luminous range, and #${lh.age_rank} by foundation date across ${dataset.counts.lighthouses} profiled beacons. Its IALA signature (${lh.light_characteristic}) translates to: ${pattern.humanDescription.toLowerCase()}. From beach eye level (2 m), Earth’s curvature sets the geographic horizon near ${beachRange.totalNm} NM (${beachRange.totalKm} km); from a modern ship bridge wing (25 m), that visibility extends to ${bridgeRange.totalNm} NM (${bridgeRange.totalKm} km).`;

  return {
    opticalSummary,
    pattern,
    archGuide: ARCHITECTURE_GUIDES[lh.architecture_id] ?? ARCHITECTURE_GUIDES['conical-masonry'],
    lensGuide: LENS_GUIDES[lh.lens_class_id] ?? LENS_GUIDES['led-modern'],
    eraGuide: ERA_GUIDES[lh.era_id] ?? ERA_GUIDES['19th-century'],
    statusGuide: STATUS_GUIDES[lh.status_id] ?? STATUS_GUIDES['active-automated'],
    regionGuide: REGION_GUIDES[lh.region_id] ?? REGION_GUIDES['north-atlantic-europe'],
    labels: {
      region: region?.name ?? lh.region_name,
      architecture: arch?.name ?? lh.architecture_id,
      lens: lens?.name ?? lh.lens_class_id,
      era: era?.name ?? lh.era_id,
      status: status?.name ?? lh.status_id,
    },
  };
}

export function buildGroupFaqs(
  kind: 'region' | 'architecture' | 'lens' | 'era' | 'status' | 'country',
  name: string,
  items: Lighthouse[]
): Array<{ q: string; a: string }> {
  const stats = buildGroupStats(items);
  const globalAvg = getGlobalAverages();
  const sampleNames = items.slice(0, 5).map((l) => l.name).join(', ');

  const faqs: Array<{ q: string; a: string }> = [
    {
      q: `How many ${kind === 'country' ? `lighthouses in ${name}` : `${name} beacons`} are cataloged in Lighthouses Index?`,
      a: `This ${kind} profile tracks ${stats.count} lighthouse${stats.count === 1 ? '' : 's'} (${stats.activeCount} active, ${stats.fresnelCount} with Fresnel optics, and ${stats.unescoCount} UNESCO-recognized), including ${sampleNames}${items.length > 5 ? ', plus additional stations in the table below' : ''}.`,
    },
    {
      q: `What are the average height and range for ${name}?`,
      a: `Tower height averages ${stats.avgTower} m (vs. ${globalAvg.towerHeight} m globally), focal plane averages ${stats.avgFocal} m, and lit stations average ${stats.avgRange > 0 ? `${stats.avgRange} NM` : 'unlit heritage status'} nominal range (compared with ${globalAvg.rangeNm} NM worldwide).`,
    },
  ];

  if (stats.tallest && stats.longestRange) {
    faqs.push({
      q: `Which ${name} lighthouse is tallest and which shines farthest?`,
      a: `${stats.tallest.name} reaches the tallest tower structure at ${formatHeight(stats.tallest.tower_height_m)}, while ${stats.longestRange.name} leads in ${stats.longestRange.range_nm > 0 ? `luminous range at ${formatRange(stats.longestRange.range_nm)}` : `focal elevation at ${formatHeight(stats.longestRange.focal_height_m)}`}.`,
    });
  }

  if (stats.oldest && stats.highestFocal) {
    faqs.push({
      q: `Which beacon is oldest and which has the highest focal plane?`,
      a: `${stats.oldest.name} anchors the earliest construction date (${stats.oldest.built_display}), while ${stats.highestFocal.name} lifts its lantern to ${formatHeight(stats.highestFocal.focal_height_m)} above mean high water.`,
    });
  }

  return faqs;
}

export function buildGroupEditorial(
  kind: 'region' | 'architecture' | 'lens' | 'era' | 'status' | 'country',
  id: string,
  name: string,
  items: Lighthouse[]
): string[] {
  const stats = buildGroupStats(items);
  const globalAvg = getGlobalAverages();
  const paragraphs: string[] = [];

  if (kind === 'region' && REGION_GUIDES[id]) {
    const g = REGION_GUIDES[id];
    paragraphs.push(g.overview, g.geography, g.evolution);
  } else if (kind === 'architecture' && ARCHITECTURE_GUIDES[id]) {
    const g = ARCHITECTURE_GUIDES[id];
    paragraphs.push(g.overview, g.engineering, g.tradeoff);
  } else if (kind === 'lens' && LENS_GUIDES[id]) {
    paragraphs.push(
      LENS_GUIDES[id],
      `Across the ${stats.count} ${name} lighthouses documented here, structural tower heights average ${stats.avgTower} m (versus ${globalAvg.towerHeight} m globally) with focal planes averaging ${stats.avgFocal} m above sea level. Pairing optical class with Earth’s curvature shows why low-elevation coastal towers require massive glass prisms while cliffside stations achieve long geographic horizons even with compact modern optics.`
    );
  } else if (kind === 'era' && ERA_GUIDES[id]) {
    paragraphs.push(
      ERA_GUIDES[id],
      `Within this ${name} cohort of ${stats.count} light stations, ${stats.activeCount} remain active aids to navigation today and ${stats.fresnelCount} retain documented Fresnel glass optics. Average nominal luminous range among lit stations reaches ${stats.avgRange > 0 ? `${stats.avgRange} NM` : 'historic unlit status'}.`
    );
  } else if (kind === 'status' && STATUS_GUIDES[id]) {
    paragraphs.push(
      STATUS_GUIDES[id],
      `The ${stats.count} stations categorized as ${name} average ${stats.avgTower} m in structural tower height and ${stats.avgFocal} m in focal plane elevation, demonstrating how modern automated navigation networks coexist alongside museum towers and lost ancient wonders.`
    );
  } else if (kind === 'country') {
    const country = countriesMap.get(id);
    const region = country ? regionsMap.get(country.region_id) : undefined;
    if (country && REGION_GUIDES[country.region_id]) {
      paragraphs.push(REGION_GUIDES[country.region_id].overview, REGION_GUIDES[country.region_id].geography);
    }
    const sampleSummaries = items
      .slice(0, 3)
      .map((l) => `${l.name} (${l.locality}, ${l.built_display}): ${l.summary} ${l.history_note}`)
      .join(' ');
    paragraphs.push(
      `In ${name}${region ? ` (${region.name})` : ''}, Lighthouses Index catalogs ${stats.count} notable lighthouse${stats.count === 1 ? '' : 's'} averaging ${stats.avgTower} m in tower height and ${stats.avgFocal} m in focal elevation. ${sampleSummaries}`
    );
  }

  if (stats.tallest && stats.highestFocal && stats.oldest) {
    paragraphs.push(
      `Quantitative snapshot for ${name}: ${stats.activeCount} of ${stats.count} profiled beacon${stats.count === 1 ? ' is' : 's are'} currently active, and ${stats.unescoCount} hold UNESCO recognition. ${stats.tallest.name} leads in structural tower height (${formatHeight(stats.tallest.tower_height_m)}), ${stats.highestFocal.name} rises to the loftiest focal plane (${formatHeight(stats.highestFocal.focal_height_m)}), and ${stats.oldest.name} anchors the earliest foundation (${stats.oldest.built_display}).`
    );
  }

  return paragraphs;
}

export function buildListEditorial(list: ListDef, items: Lighthouse[]): {
  paragraphs: string[];
  faqs: Array<{ q: string; a: string }>;
} {
  const stats = buildGroupStats(items);
  const top = items[0];
  const second = items[1];
  const regionsSet = new Set(items.map((l) => l.region_name));
  const archSet = new Set(items.map((l) => architecturesMap.get(l.architecture_id)?.name ?? l.architecture_id));

  const paragraphs = [
    `${list.description} Across this curated top ten, tower height averages ${stats.avgTower} m, focal plane elevation averages ${stats.avgFocal} m above high water, and lit beacons average ${stats.avgRange > 0 ? `${stats.avgRange} NM` : 'historic reference status'} in nominal luminous range.`,
    `${top ? `${top.name} (${top.country_name}) leads this collection at ${list.getMetric(top)}, ` : ''}${second ? `followed directly by ${second.name} (${second.country_name}) at ${list.getMetric(second)}. ` : ''}Together, these ten beacons span ${regionsSet.size} coastal region${regionsSet.size === 1 ? '' : 's'} (${Array.from(regionsSet).join(', ')}) and ${archSet.size} structural type${archSet.size === 1 ? '' : 's'}, reflecting centuries of evolving optical and marine engineering.`,
    `Comparing lighthouses requires balancing raw tower stature against local terrain and atmospheric clarity. A modest 9-meter masonry drum perched on Cape Point’s fog-clearing cliff ledge outshines skyscrapers ten times taller when Earth’s curvature, cloud ceilings, and megacandela Fresnel optics work together.`,
  ];

  const faqs = [
    {
      q: `Which lighthouse ranks #1 on ${list.title}?`,
      a: top
        ? `${top.name} in ${top.locality}, ${top.country_name} takes #1 with ${list.getMetric(top)} and an IALA flash characteristic of ${top.light_characteristic}.`
        : 'This collection currently contains no matching entries.',
    },
    {
      q: `How is the ${list.title} collection sorted?`,
      a: `${list.description} Rankings draw exclusively from normalized primary metrics stored in the Lighthouses Index SQLite database (${dataset.counts.lighthouses} total beacons).`,
    },
    {
      q: `Which architectural styles appear in this Top 10?`,
      a: `This selection spans ${Array.from(archSet).join(', ')}—highlighting how local stone, brick, iron, and concrete adapted to ocean exposure, fog, and shipping density.`,
    },
  ];

  return { paragraphs, faqs };
}

export const HOME_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'How do you read an IALA lighthouse flash characteristic like Fl(2) W 15s?',
    a: 'IALA abbreviations describe the pattern, color, and full cycle duration in seconds. Fl means flashing (light shorter than darkness), Fl(2) means a group of two flashes, Oc means occulting (mostly lit with brief eclipses), Iso means equal light and dark phases, Al means alternating colors, and F means a steady fixed beam. Color letters denote White (W), Red (R), Green (G), or alternating White/Red (WR).',
  },
  {
    q: 'How is a lighthouse’s geographic horizon range calculated?',
    a: 'Geographic range depends on Earth’s curvature and standard atmospheric refraction: D (nautical miles) = 2.08 × (√h_focal + √h_observer), where both focal plane elevation and observer eye height are measured in meters. Actual visible range also depends on the lamp’s luminous intensity and local fog, rain, or haze.',
  },
  {
    q: 'What is the difference between tower height and focal height?',
    a: 'Tower height measures the physical building from its base to the lantern roof or pinnacle. Focal height (focal plane) measures the center of the lens above mean high water. A compact 10-meter tower on a 155-meter sea cliff (like Cape Reinga) has a vastly higher focal plane—and farther geometric horizon—than a tall 60-meter tower built on flat beach sand.',
  },
  {
    q: 'What are Fresnel lens orders and why do they matter?',
    a: 'Invented by Augustin-Jean Fresnel in 1823, stepped catadioptric glass lenses focus stray lamplight into intense horizontal beams. Orders run inversely by size: Hyperradiant (largest, 1,330 mm focal length) and First Order (920 mm) power major ocean capes, while Second, Third, and Fourth Orders serve offshore rock towers, harbors, and sheltered channels.',
  },
];
