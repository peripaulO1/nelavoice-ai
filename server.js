"use strict";

const express = require("express");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";
const HISTORY_FILE = path.resolve(process.env.HISTORY_FILE || path.join(__dirname, "data", "history.json"));
const MAX_HISTORY = Number(process.env.MAX_HISTORY) || 200;

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

function loadHistory() {
  try {
    const raw = fs.readFileSync(HISTORY_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveHistory(entries) {
  const dir = path.dirname(HISTORY_FILE);
  fs.mkdirSync(dir, { recursive: true });
  const trimmed = entries.slice(-MAX_HISTORY);
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(trimmed, null, 2), "utf8");
  return trimmed;
}

let history = loadHistory();

const CROPS = [
  {
    id: "paddy",
    names: ["paddy", "rice", "వరి", "vari", "dhaanyam", "biyyam", "వడ్లు"],
    te: "వరి",
    en: "Paddy (rice)",
    seasons: ["kharif", "వానాకాలం", "rabi", "యాసంగి"],
    soils: ["clay", "నల్లరేగడి", "alluvial", "ఒండ్రు", "loam"],
    water: "Standing water 2–5 cm in the main field after transplanting. Drain before harvest. Alternate wetting and drying saves water once tillering starts.",
    waterTe: "నాటిన తర్వాత పొలంలో 2–5 సెం.మీ. నీరు ఉంచండి. కోతకు ముందు నీరు తీసేయండి. దుబ్బు దశ తర్వాత ఆరబెట్టి మళ్లీ నీరు పెట్టడం నీటిని ఆదా చేస్తుంది.",
    fertilizer: "Basal: 40 kg N, full P and K per acre as per soil test (typical 20 kg P2O5, 16 kg K2O). Top dress N at tillering and panicle initiation. Add zinc sulphate 20 kg/acre if the soil is deficient.",
    fertilizerTe: "దుక్కిలో ఎకరాకు సుమారు 40 కిలోల నత్రజని, పూర్తి భాస్వరం మరియు పొటాష్. మిగిలిన నత్రజనిని దుబ్బు మరియు కంకి దశలో వేయండి. జింకు లోపం ఉంటే జింక్ సల్ఫేట్ 20 కిలోలు.",
    spacing: "20 x 15 cm for transplanted rice. 1–2 seedlings per hill, 20–25 day old nursery.",
    pests: [
      { keys: ["stem borer", "కాండం తొలుచు", "తెల్లకంకి", "dead heart"], advice: "Stem borer: clip leaf tips of seedlings, avoid excess nitrogen, use pheromone traps (5/acre). Spray cartap hydrochloride or chlorantraniliprole only if dead hearts cross the economic threshold, and follow the label wait period." },
      { keys: ["bph", "brown planthopper", "దోమ", "నల్లదోమ"], advice: "Brown planthopper: stop broad-spectrum sprays that kill spiders. Keep a thin water film, avoid excess urea. If hoppers crowd the base, use a recommended buprofezin or pymetrozine product at the base of the plant." },
      { keys: ["blast", "అగ్గి తెగులు", "leaf blast"], advice: "Blast: use a resistant variety, avoid evening irrigation on leaves, and apply tricyclazole at the first spindle-shaped spots. Do not overuse nitrogen." },
      { keys: ["sheath blight", "కాండం కుళ్ళు"], advice: "Sheath blight: wider spacing, less seed rate, drain stagnant water, and use a hexaconazole or validamycin spray on the sheath if lesions spread." }
    ],
    varieties: "MTU 1010, BPT 5204 (Samba Mahsuri), RNR 15048 (Telangana Sona), NLR 34449. Pick a variety released for your mandal and season."
  },
  {
    id: "cotton",
    names: ["cotton", "పత్తి", "pathi", "kapas"],
    te: "పత్తి",
    en: "Cotton",
    seasons: ["kharif", "వానాకాలం"],
    soils: ["black", "నల్లరేగడి", "red", "ఎర్రనేల", "loam"],
    water: "Critical stages are square formation, flowering, and boll development. Skip irrigation if the soil is wet. Drip with mulch cuts water use sharply on light soils.",
    waterTe: "మొగ్గ, పూత, కాయ దశల్లో నీరు తప్పనిసరి. నేల తడిగా ఉంటే నీరు పెట్టకండి. తేలిక నేలల్లో డ్రిప్ మరియు మల్చ్ మంచివి.",
    fertilizer: "About 48 kg N, 24 kg P2O5, 24 kg K2O per acre split across sowing, squaring, and flowering. Add magnesium and boron if leaves yellow between veins or squares shed.",
    fertilizerTe: "ఎకరాకు సుమారు 48 కిలోల నత్రజని, 24 భాస్వరం, 24 పొటాష్. విత్తనం, మొగ్గ, పూత దశల్లో విడగొట్టి వేయండి.",
    spacing: "90 x 60 cm for hybrids on black soils; 90 x 30 cm where the crop is shorter. Refuge (non-Bt) rows are required with Bt hybrids.",
    pests: [
      { keys: ["bollworm", "pink bollworm", "గులాబీ రంగు పురుగు", "శనగపచ్చ పురుగు", "american bollworm"], advice: "Pink and American bollworm: sow in the recommended window, destroy crop residue, use pheromone traps, and pick rosette flowers. If larvae are inside bolls, contact sprays fail — follow the state advisory for emamectin or chlorantraniliprole and respect refuge planting." },
      { keys: ["whitefly", "తెల్లదోమ", "leaf curl"], advice: "Whitefly: yellow sticky traps, avoid rank growth from too much nitrogen, and remove weed hosts. Spray a recommended diafenthiuron or spiromesifen product only when counts stay high. Leaf curl needs whitefly control plus a tolerant hybrid." },
      { keys: ["sucking", "aphid", "jassid", "thrips", "పేను", "తామర"], advice: "Sucking pests: neem oil 5 ml/litre early. Keep one spray of a systemic only if leaves cup or silver. Spiders and ladybirds recover if you skip calendar spraying." },
      { keys: ["wilt", "ఎండు తెగులు"], advice: "Wilt: rotate away from cotton for a season, use a tolerant hybrid, and avoid waterlogging. Drench the root zone only on confirmed fungal wilt, not on moisture stress." }
    ],
    varieties: "Choose a Bt hybrid notified for your district, plus the mandated non-Bt refuge. Desi cotton still suits rainfed, low-input fields."
  },
  {
    id: "chilli",
    names: ["chilli", "chili", "mirchi", "మిరప", "mirapakaya", "మిరపకాయ"],
    te: "మిరప",
    en: "Chilli",
    seasons: ["kharif", "rabi", "వానాకాలం", "యాసంగి"],
    soils: ["red", "ఎర్రనేల", "loam", "black"],
    water: "Chilli hates waterlogging and also flower drop from drought. Light, frequent irrigation. Drip at 2–3 day gaps in summer; wider gaps in winter.",
    waterTe: "మిరపకు ముంపు మరియు ఎండు రెండూ పూత రాలడానికి కారణం. తక్కువ నీటిని తరచుగా ఇవ్వండి. వేసవిలో డ్రిప్ 2–3 రోజులకొకసారి.",
    fertilizer: "Roughly 40 kg N, 20 kg P2O5, 20 kg K2O per acre, plus 8–10 tonnes FYM. Extra potash at fruit set improves colour and pungency.",
    fertilizerTe: "ఎకరాకు 40 కిలోల నత్రజని, 20 భాస్వరం, 20 పొటాష్, 8–10 టన్నుల పశువుల ఎరువు. కాయ పట్టేటప్పుడు పొటాష్ అదనంగా.",
    spacing: "60 x 45 cm for most dry-chilli types. Raised beds in heavy rain areas.",
    pests: [
      { keys: ["thrips", "తామర", "leaf curl", "ఆకు ముడత"], advice: "Thrips and leaf curl: blue/yellow sticky traps, silver mulch on young crop, and remove infected plants early. Rotate insecticides (fipronil, spinosad, or spinetoram as per local label) so thrips do not resist one chemical." },
      { keys: ["fruit borer", "కాయ తొలుచు", "helicoverpa"], advice: "Fruit borer: pick damaged fruits, set pheromone traps, and spray HaNPV or a recommended diamide when small larvae are on the fruit surface." },
      { keys: ["powdery", "బూడిద తెగులు", "dieback", "కొమ్మెండు"], advice: "Powdery mildew and dieback: good airflow, no overhead water late in the day, wettable sulphur or hexaconazole for mildew, and copper plus a sticker for dieback after rain." },
      { keys: ["mite", "నల్లి", "murda"], advice: "Mites (murda): downward curled, brittle leaves. Use a specific acaricide such as spiromesifen or propargite. Ordinary insect sprays often make mites worse." }
    ],
    varieties: "Guntur types: LCA 620, LCA 625, and market hybrids for fresh green chilli. Match pungency to your buyer."
  },
  {
    id: "maize",
    names: ["maize", "corn", "మొక్కజొన్న", "mokka jonna", "jonnalu"],
    te: "మొక్కజొన్న",
    en: "Maize",
    seasons: ["kharif", "rabi", "వానాకాలం", "యాసంగి"],
    soils: ["loam", "red", "alluvial", "ఎర్రనేల"],
    water: "Most sensitive at tasseling and silking. One missed irrigation then cuts grain fill hard. Furrow irrigation every 7–10 days on loams in rabi.",
    waterTe: "పూత మరియు కంకి దశలో నీటి ఎద్దడి దిగుబడిని బాగా తగ్గిస్తుంది. రబీలో 7–10 రోజులకొకసారి చాళ్లలో నీరు.",
    fertilizer: "About 50–60 kg N, 24 kg P2O5, 20 kg K2O per acre. Place phosphorus at sowing. Split nitrogen: basal, knee-high, and tasseling.",
    fertilizerTe: "ఎకరాకు 50–60 కిలోల నత్రజని, 24 భాస్వరం, 20 పొటాష్. భాస్వరం విత్తేటప్పుడు. నత్రజనిని మూడు దఫాలుగా.",
    spacing: "60 x 20 cm. Seed rate about 8 kg/acre for hybrids.",
    pests: [
      { keys: ["fall armyworm", "faw", "అమెరికా లద్దెపురుగు", "army worm"], advice: "Fall armyworm: scout the whorl twice a week. Hand-pick egg masses. Use a whorl application of emamectin benzoate or chlorantraniliprole when fresh window-pane feeding appears. Egg parasitoids work if you avoid blanket sprays." },
      { keys: ["stem borer", "కాండం తొలుచు"], advice: "Stem borer: destroy stubble, and apply a granule in the whorl if dead hearts appear before tasseling." },
      { keys: ["blight", "turcicum", "ఆకు అంగారం"], advice: "Turcicum leaf blight: resistant hybrid, balanced nitrogen, and a mancozeb or azoxystrobin spray if long grey lesions race up the plant before grain fill." }
    ],
    varieties: "DHM 117, DHM 121, and private hybrids suited to your season. Rabi maize needs assured water."
  },
  {
    id: "groundnut",
    names: ["groundnut", "peanut", "వేరుశెనగ", "verushanaga", "palli"],
    te: "వేరుశెనగ",
    en: "Groundnut",
    seasons: ["kharif", "rabi", "summer", "వానాకాలం", "వేసవి"],
    soils: ["red", "sandy", "ఎర్రనేల", "loam"],
    water: "Flowering and pegging need steady moisture. Stop irrigation about 10 days before harvest so pods mature and digging is clean. Gypsum at pegging helps pod fill.",
    waterTe: "పూత మరియు పెగ్గింగ్ దశలో తేమ కావాలి. కోతకు 10 రోజుల ముందు నీరు ఆపండి. పెగ్గింగ్ దశలో జిప్సం వేయండి.",
    fertilizer: "20 kg N, 40 kg P2O5, 40 kg K2O per acre as a guide, plus gypsum 200 kg/acre at flowering. Seed treatment with Rhizobium.",
    fertilizerTe: "ఎకరాకు 20 నత్రజని, 40 భాస్వరం, 40 పొటాష్, పూత దశలో జిప్సం 200 కిలోలు. విత్తనానికి రైజోబియం.",
    spacing: "30 x 10 cm. Seed rate 50–60 kg kernels/acre for spreading types, higher for bunch types.",
    pests: [
      { keys: ["tikka", "leaf spot", "తిక్కా", "early leaf", "late leaf"], advice: "Tikka leaf spot: remove volunteer plants, use a resistant variety, and spray chlorothalonil or tebuconazole when spots first show. Late leaf spot after 60 days needs a tighter spray interval in humid weather." },
      { keys: ["spodoptera", "లద్దె", "tobacco caterpillar"], advice: "Spodoptera: pheromone traps, collect egg masses, and use SNPV or novaluron on young larvae. Mature larvae hide in soil by day." },
      { keys: ["aflatoxin", "పసుపు బూజు", "mold", "బూజు"], advice: "Aflatoxin: invert pods to dry, do not heap wet pods, dry to about 8% moisture, and store off the floor in a clean gunny. Rain at harvest is the main risk." },
      { keys: ["collar rot", "కాండం కుళ్ళు", "stem rot"], advice: "Collar and stem rot: seed treatment with tebuconazole, avoid deep sowing, and rotate with a cereal." }
    ],
    varieties: "Kadir 6 (K6), TAG 24, Kadiri Lepakshi. Bunch types suit rabi; spreading types suit kharif rain."
  },
  {
    id: "turmeric",
    names: ["turmeric", "పసుపు", "pasupu", "haldi"],
    te: "పసుపు",
    en: "Turmeric",
    seasons: ["kharif", "వానాకాలం"],
    soils: ["loam", "red", "ఎర్రనేల", "alluvial"],
    water: "Keep the ridge moist from sprouting through rhizome bulking (about month 4 to 7). Mulch heavily. Waterlogging rots rhizomes.",
    waterTe: "మొలక నుంచి దుంప పెరిగే దశ వరకు తేమ ఉంచండి. మల్చ్ వేయండి. ముంపు ఉంటే దుంప కుళ్లుతుంది.",
    fertilizer: "FYM 10 tonnes plus about 60 kg N, 24 kg P2O5, 40 kg K2O per acre. Split nitrogen three times.",
    fertilizerTe: "ఎకరాకు 10 టన్నుల పశువుల ఎరువు, 60 నత్రజని, 24 భాస్వరం, 40 పొటాష్. నత్రజనిని మూడు దఫాలుగా.",
    spacing: "Ridges 45–60 cm apart, 20–25 cm between plants. Seed rhizome 800–1000 kg/acre.",
    pests: [
      { keys: ["rhizome rot", "దుంప కుళ్ళు", "rot"], advice: "Rhizome rot: treat seed rhizomes with mancozeb plus carbendazim or a Trichoderma dip, plant on ridges, and drench the bed if yellowing starts from the base after heavy rain." },
      { keys: ["leaf spot", "ఆకు మచ్చ", "blotch"], advice: "Leaf spot and blotch: copper oxychloride or mancozeb when humid weather holds. Remove badly spotted leaves from the ridge." },
      { keys: ["shoot borer", "కాండం తొలుచు"], advice: "Shoot borer: cut and destroy the dead heart shoot, then spray a recommended quinalphos or lambda-cyhalothrin if fresh bore holes continue." }
    ],
    varieties: "Duggirala, Mydukur, Prathibha, and local high-curcumin clones. Cure properly (boil, dry to ~10% moisture) before storage."
  },
  {
    id: "sugarcane",
    names: ["sugarcane", "cane", "చెరకు", "cheraku"],
    te: "చెరకు",
    en: "Sugarcane",
    seasons: ["adsali", "eksali", "రబీ", "ఖరీఫ్"],
    soils: ["loam", "black", "alluvial", "నల్లరేగడి"],
    water: "A long-duration crop. Furrow or drip. Critical water is during tillering and grand growth. Trash mulch in ratoon saves two irrigations.",
    waterTe: "దుబ్బు మరియు ఎదుగుదల దశల్లో నీరు ముఖ్యం. రాటూన్‌లో చెత్త మల్చ్ రెండు నీటి తడులను ఆదా చేస్తుంది.",
    fertilizer: "About 100 kg N, 24 kg P2O5, 48 kg K2O per acre for plant crop, split through 120 days. Ratoon needs an early nitrogen dose.",
    fertilizerTe: "ప్లాంట్ క్రాప్‌కు ఎకరాకు సుమారు 100 కిలోల నత్రజని, 24 భాస్వరం, 48 పొటాష్. రాటూన్‌కు ముందుగానే నత్రజని.",
    spacing: "Paired rows or 90–120 cm furrows depending on variety and harvester.",
    pests: [
      { keys: ["early shoot", "కాండం తొలుచు", "internode borer", "top shoot"], advice: "Borers: trash mulching, detrash lower leaves, and release Trichogramma where the mill supports it. Avoid late nitrogen that keeps the crop soft." },
      { keys: ["red rot", "ఎర్రకుళ్ళు"], advice: "Red rot: use healthy setts from a clean plot, dip setts in a fungicide, rogue stools that show red internal tissue with a sour smell, and do not ratoon a badly infected field." },
      { keys: ["smut", "కాటుక తెగులు", "whip"], advice: "Smut: resistant variety, sett treatment, and pull out whip smut plants before the black spores spread." }
    ],
    varieties: "Co 86032 and locally recommended early and mid-late canes matched to your factory calendar."
  },
  {
    id: "tomato",
    names: ["tomato", "టమాటా", "tamata", "tomatoa"],
    te: "టమాటా",
    en: "Tomato",
    seasons: ["rabi", "summer", "kharif", "యాసంగి"],
    soils: ["loam", "red", "ఎర్రనేల"],
    water: "Drip is strongly preferred. Uneven water causes blossom-end rot and fruit cracking. Keep the root zone moist from flowering onward.",
    waterTe: "డ్రిప్ మంచిది. నీరు ఒకసారి ఎక్కువ ఒకసారి తక్కువైతే కాయలు పగులుతాయి మరియు కింది భాగం నల్లబడుతుంది.",
    fertilizer: "60 kg N, 30 kg P2O5, 30 kg K2O per acre plus FYM. Calcium nitrate if blossom-end rot shows. Stake or trellis indeterminate types.",
    fertilizerTe: "ఎకరాకు 60 నత్రజని, 30 భాస్వరం, 30 పొటాష్. కాయ అడుగు కుళ్లితే కాల్షియం ఇవ్వండి.",
    spacing: "60 x 45 cm on raised beds. Stake within three weeks of transplanting.",
    pests: [
      { keys: ["leaf curl", "ఆకు ముడత", "whitefly", "తెల్లదోమ"], advice: "Leaf curl virus is spread by whitefly. Use a tolerant hybrid, a nursery net, yellow traps, and remove infected plants. Spraying after the whole field is curled does not cure the virus." },
      { keys: ["fruit borer", "కాయ తొలుచు", "pinworm", "tuta"], advice: "Fruit borer and Tuta: pheromone traps, remove mined leaves, and rotate chlorantraniliprole with a different group. Do not spray the same chemical every week." },
      { keys: ["early blight", "late blight", "అంత్యకుళ్ళు", "blight"], advice: "Blight: stake for airflow, strip lower leaves, and spray mancozeb or a copper product before rain. Late blight after cool wet nights needs a tighter schedule." },
      { keys: ["blossom end", "కాయ కుళ్ళు", "cracking"], advice: "Blossom-end rot and cracking are water and calcium problems more than fungi. Steady drip and a calcium spray on young fruit help." }
    ],
    varieties: "Arka Rakshak and market hybrids with leaf-curl tolerance for summer; determinate types for a short rabi pick."
  },
  {
    id: "redgram",
    names: ["red gram", "toor", "tur", "pigeon pea", "కంది", "kandi"],
    te: "కంది",
    en: "Red gram (pigeon pea)",
    seasons: ["kharif", "వానాకాలం"],
    soils: ["red", "black", "ఎర్రనేల", "నల్లరేగడి"],
    water: "Mostly rainfed. One irrigation at flowering and one at pod fill doubles yield in a dry September. Do not waterlog black soils.",
    waterTe: "ఎక్కువగా వర్షాధారం. పూత మరియు కాయ దశలో ఒక్కో తడి దిగుబడిని పెంచుతుంది. నల్లనేలలో ముంపు వద్దు.",
    fertilizer: "8 kg N and 20 kg P2O5 per acre with Rhizobium and PSB seed treatment. Extra nitrogen makes the crop leafy and late.",
    fertilizerTe: "ఎకరాకు 8 కిలోల నత్రజని, 20 భాస్వరం. రైజోబియం విత్తన శుద్ధి. ఎక్కువ యూరియా పంటను ఆలస్యం చేస్తుంది.",
    spacing: "90–120 x 20 cm for long-duration types; closer for short-duration varieties used as intercrop.",
    pests: [
      { keys: ["pod borer", "helicoverpa", "శనగపచ్చ", "పచ్చపురుగు"], advice: "Pod borer: shake plants over a cloth at dawn, set pheromone traps, and spray HaNPV on young larvae. A chemical spray is useful only while larvae are still on the pod surface." },
      { keys: ["wilt", "ఎండు", "sterility mosaic", "ఆకు ముడత"], advice: "Wilt and sterility mosaic: resistant variety (for example PRG 176), remove ratoon and perennial bushes nearby, and do not save seed from mosaic plants. Whitefly and mites spread mosaic." },
      { keys: ["maruca", "spotted pod", "మారుకా"], advice: "Maruca webbed flowers: a spray at 50% flowering with a recommended chlorantraniliprole or novaluron, aimed into the flower web." }
    ],
    varieties: "PRG 176, LRG 52, and short-duration ICPL lines for double cropping."
  },
  {
    id: "banana",
    names: ["banana", "అరటి", "arati", "plantain"],
    te: "అరటి",
    en: "Banana",
    seasons: ["year-round", "ఏడాది"],
    soils: ["loam", "alluvial", "ఒండ్రు"],
    water: "Drip daily or every other day in summer. The bunch-emergence month is critical. Wind plus drought snaps pseudostems.",
    waterTe: "వేసవిలో డ్రిప్ దాదాపు ప్రతి రోజు. గెల వచ్చే నెలలో నీరు ముఖ్యం.",
    fertilizer: "Per plant per year, a common guide is 200 g N, 60 g P2O5, 200 g K2O split monthly, plus FYM in the pit.",
    fertilizerTe: "మొక్కకు ఏడాదికి సుమారు 200 గ్రా. నత్రజని, 60 భాస్వరం, 200 పొటాష్. నెలవారీగా విడగొట్టి వేయండి.",
    spacing: "1.8 x 1.8 m for many local types; tissue-culture Grand Naine often at 1.8 x 1.5 m.",
    pests: [
      { keys: ["sigatoka", "leaf spot", "ఆకు మచ్చ"], advice: "Sigatoka: remove spotted leaves, keep suckers to one follower, and spray propiconazole or mineral oil plus a fungicide in humid months." },
      { keys: ["weevil", "రైజోమ్", "pseudostem"], advice: "Rhizome weevil: clean planting material, trap with longitudinal pseudostem pieces, and avoid old infected stools." },
      { keys: ["bunchy top", "జుత్తు తెగులు", "aphid"], advice: "Bunchy top virus: rogue the whole mat, control banana aphids, and never take suckers from a bunchy-top garden." }
    ],
    varieties: "Karpura Chakkerakeli, Amruthapani for local markets; Grand Naine for distant markets."
  }
];

const SOIL_RULES = [
  {
    keys: ["నల్లరేగడి", "black soil", "black cotton", "regadi", "రేగడి"],
    te: "నల్లరేగడి నేలలో పత్తి, కంది, వరి (నీరు ఉంటే), శనగ, చెరకు బాగా పండుతాయి. నీరు ఇంకేలా చాళ్లు వేయండి. వేరుశెనగకు ఈ నేల కాయ తవ్వడం కష్టం.",
    en: "Black cotton soil suits cotton, red gram, chickpea, sugarcane, and paddy where water stands. Open drainage furrows. Groundnut is harder to lift from heavy black soil."
  },
  {
    keys: ["ఎర్రనేల", "red soil", "ఎర్ర", "chalka", "చల్కా"],
    te: "ఎర్రనేలలో వేరుశెనగ, మిరప, మొక్కజొన్న, పసుపు, ఆముదం అనుకూలం. సేంద్రియ ఎరువు వేసి తేమ నిలుపుకోండి.",
    en: "Red and chalka soils suit groundnut, chilli, maize, turmeric, and castor. Add organic manure so the soil holds moisture."
  },
  {
    keys: ["ఇసుక", "sandy", "లేత", "మెరక"],
    te: "ఇసుక నేలలో తరచుగా తేలికపాటి తడులు కావాలి. పెసర, మినుము, పుచ్చకాయ, కూరగాయలు సాగు చేయవచ్చు. ఎరువు కొద్దిగా తరచుగా వేయండి.",
    en: "Sandy soil needs frequent light irrigation. Green gram, black gram, watermelon, and vegetables fit. Split fertilizer so it is not leached."
  }
];

const SEASON_RULES = [
  {
    keys: ["వానాకాలం", "kharif", "ఖరీఫ్", "june", "జూన్", "july", "జులై", "monsoon"],
    te: "వానాకాలం (జూన్–జులై విత్తు): వరి, పత్తి, మొక్కజొన్న, కంది, వేరుశెనగ, పసుపు, సోయా. విత్తనం వర్షం నేల తడిసిన తర్వాతే వేయండి.",
    en: "Kharif (sow after soaking rain in June–July): paddy, cotton, maize, red gram, groundnut, turmeric, soybean. Do not sow into dry dust."
  },
  {
    keys: ["రబీ", "rabi", "యాసంగి", "yasangi", "october", "అక్టోబర్", "november", "నవంబర్"],
    te: "రబీ / యాసంగి: వరి (నీటి పారుదల), మొక్కజొన్న, శనగ, వేరుశెనగ, మిరప, టమాటా. చలిలో రసం పీల్చే పురుగులు ఎక్కువ. పొలం చుట్టూ కలుపు లేకుండా చూడండి.",
    en: "Rabi / Yasangi: irrigated paddy, maize, chickpea, groundnut, chilli, tomato. Cool weather favours aphids — keep field borders weed-free."
  },
  {
    keys: ["వేసవి", "summer", "ఏప్రిల్", "april", "may", "మే"],
    te: "వేసవి: నీరు లేకుండా విత్తకండి. పెసర, మినుము తక్కువ నీటితో వస్తాయి. కూరగాయలకు మల్చ్ మరియు డ్రిప్ అవసరం.",
    en: "Summer: do not sow without water. Green gram and black gram finish on fewer irrigations. Vegetables need mulch and drip."
  }
];

const GENERAL = [
  {
    keys: ["నమస్కారం", "నమస్తే", "hello", "hi", "హాయ్", "వందనం", "good morning", "శుభోదయం"],
    te: "నమస్కారం. నేను నేలవాయిస్. పంట, నేల, నీరు, పురుగు, ఎరువు గురించి తెలుగులో లేదా ఇంగ్లీషులో అడగండి.",
    en: "Namaskaram. I am NelaVoice. Ask me about crops, soil, water, pests, or fertilizer in Telugu or English."
  },
  {
    keys: ["ధన్యవాదాలు", "thanks", "thank you", "సూపర్"],
    te: "మీకు ఉపయోగపడితే సంతోషం. ఇంకేమైనా పంట ప్రశ్న ఉంటే అడగండి.",
    en: "Glad it helped. Ask if another crop question comes up."
  },
  {
    keys: ["ఎరువు", "fertilizer", "యూరియా", "urea", "dap", "డిఏపి", "potash", "పొటాష్", "ఎఫ్వైఎం", "fym", "manure"],
    te: "ఎరువు మట్టి పరీక్ష ప్రకారం వేయండి. సాధారణంగా భాస్వరం దుక్కిలో, నత్రజని విడతలుగా, పొటాష్ నేల తేలికగా ఉంటే రెండు దఫాలుగా. పశువుల ఎరువు భూసారాన్ని నిలుపుతుంది. ఏ పంటో చెబితే మోతాదు చెప్తాను.",
    en: "Base fertilizer on a soil test. Phosphorus goes in the last ploughing, nitrogen in splits, potash in two doses on light soil. Farmyard manure holds fertility. Name the crop and I will give a working dose."
  },
  {
    keys: ["నీరు", "నీటి", "irrigation", "డ్రిప్", "drip", "నీటిపారుదల", "తడి"],
    te: "పూత మరియు కాయ దశల్లో నీటి ఎద్దడి దిగుబడిని తగ్గిస్తుంది. ఉదయం లేదా సాయంత్రం నీరు పెట్టండి. డ్రిప్ మరియు మల్చ్ ఇసుక నేలల్లో బాగా పనిచేస్తాయి. పంట పేరు చెబితే దశలు చెప్తాను.",
    en: "Water stress at flowering and fruiting cuts yield the most. Irrigate morning or evening. Drip plus mulch suits sandy soil. Name the crop for stage-wise water advice."
  },
  {
    keys: ["విత్తన", "seed", "రకం", "variety", "విత్తే", "sowing", "నర్సరీ", "nursery"],
    te: "విత్తనం నమ్మకమైన చోట నుంచి తీసుకోండి. విత్తన శుద్ధి చేయండి. పంట మరియు జిల్లా చెబితే సూటిగా రకాలు చెప్తాను.",
    en: "Buy seed from a trusted source and treat it before sowing. Tell me the crop and I will name varieties used in Andhra Pradesh and Telangana."
  },
  {
    keys: ["మార్కెట్", "market", "ధర", "price", "అమ్మకం"],
    te: "ధరలు మండీకి మండీ మారతాయి. కోతకు ముందు సమీప వ్యవసాయ మార్కెట్ కమిటీ ధర చూడండి. నాణ్యత, తేమ, రంగు ధరను మారుస్తాయి. నేను నేటి ధరలను లైవ్‌గా తీసుకురాను.",
    en: "Prices change by market yard. Check your nearest agricultural market committee before harvest. Moisture, colour, and grade move the price. I do not fetch live prices."
  },
  {
    keys: ["వాతావరణం", "weather", "వర్షం", "rain", "వడగాలి", "cyclone"],
    te: "భారీ వర్షం ముందు కాలువలు తెరిచి, కోతకు వచ్చిన పంటను త్వరగా కోయండి. పిడుగు ఉరుముల సమయంలో పొలంలో విద్యుత్ పంపుల దగ్గర నిలబడకండి. వడగాలి హెచ్చరిక వస్తే అరటి మొక్కలకు ఊతం ఇవ్వండి.",
    en: "Before heavy rain, open drains and harvest whatever is mature. Stay away from electric pumps in lightning. Stake banana if a gale warning is out."
  },
  {
    keys: ["సహాయం", "help", "ఏమి చేయగలవు", "what can you do"],
    te: "నేను వరి, పత్తి, మిరప, మొక్కజొన్న, వేరుశెనగ, పసుపు, చెరకు, టమాటా, కంది, అరటి గురించి సలహా ఇస్తాను. ఉదాహరణ: “పత్తిలో గులాబీ పురుగు”, “ఎర్రనేలకు ఏ పంట”, “వరి ఎరువు”.",
    en: "I advise on paddy, cotton, chilli, maize, groundnut, turmeric, sugarcane, tomato, red gram, and banana. Try “pink bollworm in cotton”, “crop for red soil”, or “paddy fertilizer”."
  }
];

function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[“”"']/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function wantsTelugu(text) {
  return /[\u0C00-\u0C7F]/.test(text);
}

function hit(text, keys) {
  return keys.some((key) => text.includes(String(key).toLowerCase()));
}

function findCrop(text) {
  let best = null;
  let score = 0;
  for (const crop of CROPS) {
    let s = 0;
    for (const name of crop.names) {
      if (text.includes(name.toLowerCase())) s += name.length > 3 ? 3 : 2;
    }
    if (s > score) {
      score = s;
      best = crop;
    }
  }
  return best;
}

function cropReply(crop, text, te) {
  const pest = crop.pests.find((item) => hit(text, item.keys));
  const askWater = hit(text, ["నీరు", "నీటి", "irrigation", "water", "తడి", "డ్రిప్", "drip"]);
  const askFert = hit(text, ["ఎరువు", "fertilizer", "urea", "యూరియా", "dap", "డిఏపి", "potash", "పొటాష్", "dose", "మోతాదు"]);
  const askVar = hit(text, ["రకం", "variety", "విత్తన", "seed", "hybrid", "హైబ్రిడ్"]);
  const askSpace = hit(text, ["దూరం", "spacing", "విత్తే", "sowing", "నాటు", "transplant"]);

  const parts = [];
  parts.push(te ? `${crop.te} గురించి సలహా.` : `${crop.en}.`);

  if (pest) {
    parts.push(pest.advice);
  }
  if (askWater || (!pest && !askFert && !askVar && !askSpace)) {
    parts.push(te ? crop.waterTe : crop.water);
  }
  if (askFert || (!pest && !askWater && !askVar)) {
    parts.push(te ? crop.fertilizerTe : crop.fertilizer);
  }
  if (askVar) parts.push(crop.varieties);
  if (askSpace) parts.push(crop.spacing);
  if (!pest) {
    const names = crop.pests
      .map((item) => item.keys[0])
      .slice(0, 3)
      .join(", ");
    parts.push(
      te
        ? `పురుగు లేదా తెగులు ఉంటే పేరు చెప్పండి. తరచుగా వచ్చేవి: ${names}.`
        : `If you see a pest or disease, name it. Common ones: ${names}.`
    );
  }
  parts.push(
    te
      ? "ఇది సాధారణ సలహా. మీ జిల్లా వ్యవసాయ అధికారి లేదా రైతు భరోసా కేంద్రం సిఫార్సును పాటించండి. మందు లేబుల్ మీద ఉన్న వేచి ఉండే రోజులు తప్పక చూడండి."
      : "This is general guidance. Follow your district agriculture officer or Rythu Bharosa Kendra. Always keep the pesticide label waiting period."
  );
  return parts.join(" ");
}

function analyze(message) {
  const text = normalize(message);
  if (!text) {
    return {
      reply: "ఏదైనా పంట ప్రశ్న అడగండి. Ask a crop question.",
      language: "te",
      topic: "empty",
      crop: null
    };
  }

  const te = wantsTelugu(text);
  const crop = findCrop(text);

  if (crop) {
    return {
      reply: cropReply(crop, text, te),
      language: te ? "te" : "en",
      topic: "crop",
      crop: crop.id
    };
  }

  const soil = SOIL_RULES.find((rule) => hit(text, rule.keys));
  if (soil) {
    return {
      reply: te ? soil.te : soil.en,
      language: te ? "te" : "en",
      topic: "soil",
      crop: null
    };
  }

  const season = SEASON_RULES.find((rule) => hit(text, rule.keys));
  if (season) {
    return {
      reply: te ? season.te : season.en,
      language: te ? "te" : "en",
      topic: "season",
      crop: null
    };
  }

  const general = GENERAL.find((rule) => hit(text, rule.keys));
  if (general) {
    return {
      reply: te ? general.te : general.en,
      language: te ? "te" : "en",
      topic: "general",
      crop: null
    };
  }

  const fallbackTe =
    "అర్థమైంది, కానీ నిర్దిష్ట పంట కనబడలేదు. వరి, పత్తి, మిరప, మొక్కజొన్న, వేరుశెనగ, పసుపు, చెరకు, టమాటా, కంది, అరటి లో ఒకటి చెప్పండి. లేదా నేల (నల్లరేగడి, ఎర్రనేల) లేదా కాలం (వానాకాలం, రబీ) అడగండి.";
  const fallbackEn =
    "I can help once I know the crop. Ask about paddy, cotton, chilli, maize, groundnut, turmeric, sugarcane, tomato, red gram, or banana. You can also ask by soil (black or red) or season (kharif or rabi).";

  return {
    reply: te ? fallbackTe : fallbackEn,
    language: te ? "te" : "en",
    topic: "fallback",
    crop: null
  };
}

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    name: "NelaVoice AI",
    crops: CROPS.map((crop) => crop.id),
    history: history.length
  });
});

app.get("/api/crops", (_req, res) => {
  res.json(
    CROPS.map((crop) => ({
      id: crop.id,
      te: crop.te,
      en: crop.en,
      seasons: crop.seasons,
      pests: crop.pests.map((pest) => pest.keys[0])
    }))
  );
});

app.get("/api/history", (_req, res) => {
  res.json({ messages: history });
});

app.delete("/api/history", (_req, res) => {
  history = [];
  saveHistory(history);
  res.json({ ok: true, messages: [] });
});

app.post("/api/chat", (req, res) => {
  const message = String((req.body && req.body.message) || "").trim();
  const source = req.body && req.body.source === "voice" ? "voice" : "text";
  if (!message) {
    res.status(400).json({ error: "Message is empty." });
    return;
  }
  if (message.length > 1000) {
    res.status(400).json({ error: "Message is too long. Keep it under 1000 characters." });
    return;
  }

  const result = analyze(message);
  const now = new Date().toISOString();
  const userEntry = {
    id: `${Date.now()}-u`,
    role: "user",
    text: message,
    source,
    at: now
  };
  const botEntry = {
    id: `${Date.now()}-a`,
    role: "assistant",
    text: result.reply,
    language: result.language,
    topic: result.topic,
    crop: result.crop,
    at: now
  };
  history = saveHistory(history.concat([userEntry, botEntry]));
  res.json({ reply: result.reply, language: result.language, topic: result.topic, crop: result.crop, messages: history });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "NelaVoice hit a server error." });
});

app.listen(PORT, HOST, () => {
  console.log(`NelaVoice AI listening on http://${HOST}:${PORT}`);
});
