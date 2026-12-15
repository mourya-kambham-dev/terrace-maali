import {
  ApiContainer,
  ApiPlant,
  BasicsCard,
  BasicsResponse,
  BudgetTier,
  BudgetTierComparison,
  CareDiagnosePayload,
  CareDiagnoseResponse,
  CareStageGuidance,
  CareSymptom,
  ContainerSummary,
  ContainerWarning,
  GrowthStage,
  PlanRequestPayload,
  PlanResponseData,
  PostHarvestRecharge,
  PriceBenchmark,
  Season,
  SeasonalGuidance,
  SunlightBand,
  SunlightWarning,
  WarningTip,
  WorkedExample,
} from '../types/garden';

export const FALLBACK_PLANTS: ApiPlant[] = [
  {
    id: 'tomato',
    name: { en: 'Tomato' },
    botanical_name: 'Solanum lycopersicum',
    sun: 'full',
    sunlight_hours: '6-8 hrs',
    min_bag_size: 12,
    recommended_container_id: '12x12',
    days_to_harvest: '60–75 days',
    watering_cadence: 'Every morning in summer; every 2 days in winter',
    spacing_note: '1 plant per 12×12 bag with a 3 ft bamboo stake',
    difficulty: 'Easy',
    companions: ['Marigold', 'Holy Basil'],
    tags: ['tough', 'vegetable', 'fruiting'],
    tip: {
      en: 'Stake the main stem early and pinch lower suckers so airflow prevents leaf blight.',
    },
  },
  {
    id: 'coriander',
    name: { en: 'Coriander / Cilantro' },
    botanical_name: 'Coriandrum sativum',
    sun: 'partial',
    sunlight_hours: '3-5 hrs',
    min_bag_size: 9,
    recommended_container_id: '9x9',
    days_to_harvest: '28–35 days',
    watering_cadence: 'Light misting until sprout, then every 1–2 days',
    spacing_note: 'Sow 15–20 crushed seeds evenly per 9×9 bag',
    difficulty: 'Easy',
    companions: ['Spinach', 'Radish'],
    tags: ['tough', 'herb', 'leafy'],
    tip: {
      en: 'Gently crush whole coriander seeds into two halves before sowing for faster germination.',
    },
  },
  {
    id: 'chilli',
    name: { en: 'Green Chilli' },
    botanical_name: 'Capsicum annuum',
    sun: 'full',
    sunlight_hours: '6-8 hrs',
    min_bag_size: 12,
    recommended_container_id: '12x12',
    days_to_harvest: '65–80 days',
    watering_cadence: 'Check top 2 in; slightly dry cycle boosts fruiting',
    spacing_note: '1 plant per 12×12 bag',
    difficulty: 'Easy',
    companions: ['Marigold', 'Coriander'],
    tags: ['tough', 'vegetable', 'fruiting'],
    tip: {
      en: 'Avoid overwatering once flowering starts; slightly dry cycles encourage better fruit set.',
    },
  },
  {
    id: 'spinach',
    name: { en: 'Spinach' },
    botanical_name: 'Spinacia oleracea',
    sun: 'partial',
    sunlight_hours: '3-5 hrs',
    min_bag_size: 9,
    recommended_container_id: '9x9',
    days_to_harvest: '25–35 days',
    watering_cadence: 'Keep topsoil evenly moist; avoid midday drenching',
    spacing_note: '8–10 seeds per 9×9 bag, thinned to 2 in apart',
    difficulty: 'Easy',
    companions: ['Coriander', 'Radish'],
    tags: ['tough', 'leafy', 'fast-growing'],
    tip: {
      en: 'Harvest outer leaves first with scissors so the center keeps producing multiple cuts.',
    },
  },
  {
    id: 'mint',
    name: { en: 'Mint' },
    botanical_name: 'Mentha spicata',
    sun: 'partial',
    sunlight_hours: '3-5 hrs',
    min_bag_size: 9,
    recommended_container_id: '9x9',
    days_to_harvest: '25–30 days',
    watering_cadence: 'Daily light watering in warm weather; keep damp',
    spacing_note: '3–4 stem cuttings in a dedicated 9×9 bag',
    difficulty: 'Easy',
    companions: ['Tomato', 'Coriander'],
    tags: ['tough', 'herb', 'perennial'],
    tip: {
      en: 'Grow mint in its own container because its runners spread aggressively and crowd neighbors.',
    },
  },
  {
    id: 'brinjal',
    name: { en: 'Eggplant (Brinjal)' },
    botanical_name: 'Solanum melongena',
    sun: 'full',
    sunlight_hours: '6-8 hrs',
    min_bag_size: 15,
    recommended_container_id: '15x15',
    days_to_harvest: '70–85 days',
    watering_cadence: 'Deep morning soak; mulch top 1 in to retain moisture',
    spacing_note: '1 plant per 15×15 deep bag',
    difficulty: 'Easy',
    companions: ['Marigold', 'Spinach'],
    tags: ['tough', 'vegetable', 'fruiting'],
    tip: {
      en: 'Give brinjal a deep 15x15 bag and spray neem oil biweekly to deter aphids and shoot borers.',
    },
  },
  {
    id: 'okra',
    name: { en: 'Okra' },
    botanical_name: 'Abelmoschus esculentus',
    sun: 'full',
    sunlight_hours: '6-8 hrs',
    min_bag_size: 12,
    recommended_container_id: '12x12',
    days_to_harvest: '45–55 days',
    watering_cadence: 'Every 1–2 days; avoid splashing foliage in evening',
    spacing_note: '1–2 plants per 12×12 bag',
    difficulty: 'Easy',
    companions: ['Marigold', 'Radish'],
    tags: ['tough', 'vegetable', 'summer'],
    tip: {
      en: 'Soak okra seeds overnight in warm water before direct sowing; harvest pods while tender.',
    },
  },
  {
    id: 'fenugreek',
    name: { en: 'Fenugreek' },
    botanical_name: 'Trigonella foenum-graecum',
    sun: 'partial',
    sunlight_hours: '4-5 hrs',
    min_bag_size: 9,
    recommended_container_id: '9x9',
    days_to_harvest: '20–28 days',
    watering_cadence: 'Gentle daily misting until 3 in tall',
    spacing_note: 'Broadcast 1 tbsp seeds per 9×9 bag',
    difficulty: 'Easy',
    companions: ['Spinach', 'Coriander'],
    tags: ['tough', 'leafy', 'fast-growing'],
    tip: {
      en: 'Fenugreek is ready in 25-30 days; sow a fresh batch every two weeks for a steady supply.',
    },
  },
  {
    id: 'radish',
    name: { en: 'Radish' },
    botanical_name: 'Raphanus sativus',
    sun: 'full',
    sunlight_hours: '5-6 hrs',
    min_bag_size: 9,
    recommended_container_id: '15x12',
    days_to_harvest: '25–35 days',
    watering_cadence: 'Steady moisture prevents woody or cracked roots',
    spacing_note: '5–6 roots spaced 3 in apart in a 15×12 wide bag',
    difficulty: 'Easy',
    companions: ['Coriander', 'Spinach'],
    tags: ['root', 'fast-growing'],
    tip: {
      en: 'Keep the mix loose with cocopeat so roots grow straight without forking.',
    },
  },
  {
    id: 'marigold',
    name: { en: 'Marigold' },
    botanical_name: 'Tagetes erecta',
    sun: 'full',
    sunlight_hours: '6+ hrs',
    min_bag_size: 9,
    recommended_container_id: '9x9',
    days_to_harvest: '45–55 days',
    watering_cadence: 'Every 2 days at base; pinch spent blooms',
    spacing_note: '1–2 plants per 9×9 bag near fruiting crops',
    difficulty: 'Easy',
    companions: ['Tomato', 'Green Chilli', 'Eggplant (Brinjal)'],
    tags: ['tough', 'flower', 'pollinator'],
    tip: {
      en: 'Place marigolds near tomatoes and chillies to attract pollinators and deter nematodes.',
    },
  },
  {
    id: 'tulsi',
    name: { en: 'Holy Basil' },
    botanical_name: 'Ocimum tenuiflorum',
    sun: 'partial',
    sunlight_hours: '4-6 hrs',
    min_bag_size: 12,
    recommended_container_id: '12x12',
    days_to_harvest: '30–40 days',
    watering_cadence: 'Morning watering; keep drains clear during monsoon',
    spacing_note: '1 sturdy sapling per 12×12 bag',
    difficulty: 'Easy',
    companions: ['Tomato', 'Mint'],
    tags: ['tough', 'herb', 'perennial'],
    tip: {
      en: 'Pinch off flower spikes regularly to keep the plant bushy and aromatic.',
    },
  },
  {
    id: 'curry_leaf',
    name: { en: 'Curry Leaf' },
    botanical_name: 'Murraya koenigii',
    sun: 'full',
    sunlight_hours: '6+ hrs',
    min_bag_size: 15,
    recommended_container_id: '15x15',
    days_to_harvest: '60–90 days',
    watering_cadence: 'Allow top 2 in to dry slightly between deep waterings',
    spacing_note: '1 sapling per 15×15 deep bag',
    difficulty: 'Easy',
    companions: ['Lemongrass', 'Holy Basil'],
    tags: ['tough', 'herb', 'perennial'],
    tip: {
      en: 'Feed monthly with diluted buttermilk or vermicompost; avoid waterlogging in winter.',
    },
  },
  {
    id: 'bottle_gourd',
    name: { en: 'Bottle Gourd' },
    botanical_name: 'Lagenaria siceraria',
    sun: 'full',
    sunlight_hours: '6-8 hrs',
    min_bag_size: 18,
    recommended_container_id: '18x18',
    days_to_harvest: '60–75 days',
    watering_cadence: 'Daily morning soak once vines climb trellis',
    spacing_note: '1 vine per 18×18 jumbo bag + 6 ft nylon trellis',
    difficulty: 'Moderate',
    companions: ['Marigold', 'Radish'],
    tags: ['climber', 'vegetable', 'fruiting'],
    tip: {
      en: 'Needs a sturdy terrace trellis and hand pollination in the evening if bees are scarce.',
    },
  },
  {
    id: 'cherry_tomato',
    name: { en: 'Cherry Tomato' },
    botanical_name: 'Solanum lycopersicum var. cerasiforme',
    sun: 'full',
    sunlight_hours: '6-8 hrs',
    min_bag_size: 12,
    recommended_container_id: '12x12',
    days_to_harvest: '50–65 days',
    watering_cadence: 'Consistent morning watering prevents fruit splitting',
    spacing_note: '1 plant per 12×12 bag with a 4 ft stake',
    difficulty: 'Easy',
    companions: ['Holy Basil', 'Marigold'],
    tags: ['tough', 'vegetable', 'fruiting'],
    tip: {
      en: 'Cherry tomatoes fruit more heavily and handle terrace heat better than large heirloom varieties.',
    },
  },
  {
    id: 'lemongrass',
    name: { en: 'Lemongrass' },
    botanical_name: 'Cymbopogon citratus',
    sun: 'full',
    sunlight_hours: '5-7 hrs',
    min_bag_size: 12,
    recommended_container_id: '15x12',
    days_to_harvest: '60–75 days',
    watering_cadence: '2–3 times weekly; thrives in warm, well-drained mix',
    spacing_note: '2–3 rooted stalks in a 15×12 wide bag',
    difficulty: 'Easy',
    companions: ['Curry Leaf', 'Mint'],
    tags: ['tough', 'herb', 'perennial'],
    tip: {
      en: 'Cut stalks just above the base node; it regrows vigorously and helps repel terrace mosquitoes.',
    },
  },
];

export const FALLBACK_CONTAINERS: ApiContainer[] = [
  {
    id: '9x9',
    label: { en: '9x9 inch HDPE Grow Bag' },
    size_inches: 9,
    height_inches: 9,
    volume_liters: 9.5,
    price_inr: 90,
  },
  {
    id: '12x12',
    label: { en: '12x12 inch HDPE Grow Bag' },
    size_inches: 12,
    height_inches: 12,
    volume_liters: 22.0,
    price_inr: 140,
  },
  {
    id: '15x12',
    label: { en: '15x12 inch Wide HDPE Grow Bag' },
    size_inches: 15,
    height_inches: 12,
    volume_liters: 35.0,
    price_inr: 170,
  },
  {
    id: '15x15',
    label: { en: '15x15 inch Deep HDPE Grow Bag' },
    size_inches: 15,
    height_inches: 15,
    volume_liters: 43.0,
    price_inr: 190,
  },
  {
    id: '18x18',
    label: { en: '18x18 inch Jumbo HDPE Grow Bag' },
    size_inches: 18,
    height_inches: 18,
    volume_liters: 75.0,
    price_inr: 260,
  },
];

export const FALLBACK_WARNINGS: WarningTip[] = [
  {
    id: 'large_bag_dry_twig_hack',
    category: 'soil_tip',
    trigger: 'large_bag_15_plus',
    title: { en: 'Dry-Twig & Leaf Bottom-Fill Hack (15x15+)' },
    message: {
      en: 'For 15x15 and larger bags, line the bottom 25-30% with dry twigs, fallen leaves, and torn brown cardboard before adding potting mix. It cuts terrace weight, improves drainage, and saves soil.',
    },
  },
  {
    id: 'cheap_hdpe_gsm_trap',
    category: 'buying_trap',
    trigger: 'scratch',
    title: { en: 'Avoid Thin (<180 GSM) Grow Bags' },
    message: {
      en: 'Ultra-cheap grow bags tear in a single hot summer. Look for 220-260 GSM UV-stabilized HDPE with stitched handles and pre-punched side drainage holes.',
    },
  },
  {
    id: 'cocopeat_wash_trap',
    category: 'buying_trap',
    trigger: 'always',
    title: { en: 'Wash & Buffer Cocopeat Blocks' },
    message: {
      en: 'Unwashed low-EC-untested cocopeat can burn tender roots with excess salts. Soak a 5 kg dry block in ~25-30 L water (expands to ~60 L) and squeeze-drain once before mixing.',
    },
  },
  {
    id: 'terrace_heavy_clay_trap',
    category: 'soil_tip',
    trigger: 'always',
    title: { en: 'Never Use 100% Red Soil on a Terrace' },
    message: {
      en: 'Pure garden soil compacts in bags, waterlogs roots, and adds heavy dead-load to the roof slab. Stick to the 40% soil, 30% cocopeat, 30% vermicompost + neem cake mix.',
    },
  },
  {
    id: 'existing_pots_drainage_check',
    category: 'container_tip',
    trigger: 'existing_pots',
    title: { en: 'Check Drainage & Elevate Existing Pots' },
    message: {
      en: 'Before refilling old pots, clear blocked bottom holes and place pots on bricks or pot stands so runoff does not stain or dampen the terrace slab.',
    },
  },
];

export const FALLBACK_BASICS_CARDS: BasicsCard[] = [
  {
    id: 'npk_plain_english',
    topic: 'soil',
    title: { en: 'NPK in Plain English' },
    summary: {
      en: 'Every plant needs three main nutrients: Nitrogen (N) for leafy growth, Phosphorus (P) for strong roots, and Potassium (K) for flowers and fruiting. In a home terrace garden, vermicompost and neem cake supply gentle, slow-release NPK without burning roots.',
    },
    action_tip: {
      en: 'Add 2 handfuls of vermicompost per pot every 15 days instead of buying chemical NPK granules.',
    },
    read_time_sec: 20,
  },
  {
    id: 'why_40_30_30_protects_slab',
    topic: 'soil',
    title: { en: 'Why 40-30-30 Protects Your Terrace Slab' },
    summary: {
      en: 'Pure red or garden soil turns heavy and waterlogged when rained on, adding unnecessary dead-load to your roof. Mixing 40% soil, 30% cocopeat, and 30% vermicompost cuts saturated weight by roughly 40% while keeping roots airy.',
    },
    action_tip: {
      en: 'Never fill a terrace grow bag with 100% nursery soil; always blend in cocopeat and compost first.',
    },
    read_time_sec: 20,
  },
  {
    id: 'cocopeat_wash_and_expand',
    topic: 'soil',
    title: { en: 'Expand & Wash Low-EC Cocopeat Blocks' },
    summary: {
      en: 'A dry 5 kg cocopeat brick expands to roughly 60 liters when soaked in water. Unwashed high-salt cocopeat can scorch tender seedling roots, so rinsing or buying low-EC washed blocks makes a huge difference.',
    },
    action_tip: {
      en: 'Soak a 5 kg block in 25–30 L water for 20 minutes, squeeze out excess water, and fluff before mixing.',
    },
    read_time_sec: 25,
  },
  {
    id: 'soil_squeeze_moisture_test',
    topic: 'soil',
    title: { en: 'The 5-Second Soil Squeeze Test' },
    summary: {
      en: 'Good terrace potting mix should feel like a wrung-out sponge—damp and crumbly, never muddy or dripping. If water drips when you squeeze a handful, the mix needs more cocopeat or drainage holes.',
    },
    action_tip: {
      en: 'Before planting, squeeze a handful of moist mix: it should hold shape briefly and crumble when poked.',
    },
    read_time_sec: 15,
  },
  {
    id: 'full_sun_vs_partial_shade',
    topic: 'sun',
    title: { en: 'Full Sun (6+ hrs) vs. Partial Shade (3–5 hrs)' },
    summary: {
      en: 'Fruiting crops like Tomato, Green Chilli, Eggplant, and Okra need 6+ hours of direct sunlight to set fruit. Leafy greens and herbs like Coriander, Spinach, and Mint actually prefer 3–5 hours and bolt less in afternoon shade.',
    },
    action_tip: {
      en: 'Track where sunlight hits your terrace at 9 AM, 1 PM, and 4 PM before placing heavy 15×15 bags.',
    },
    read_time_sec: 25,
  },
  {
    id: 'summer_afternoon_heat_shield',
    topic: 'sun',
    title: { en: 'Protecting Pots from Harsh Afternoon Heat' },
    summary: {
      en: 'In peak summer heat (40°C / 104°F+), black HDPE bags and concrete slabs radiate intense heat that cooks surface roots. Grouping pots together and mulching the top inch with dry leaves keeps root zones cooler.',
    },
    action_tip: {
      en: 'Place taller fruiting bags on the west side to cast light afternoon shade onto leafy greens.',
    },
    read_time_sec: 20,
  },
  {
    id: 'dry_twig_bottom_fill_hack',
    topic: 'containers',
    title: { en: 'Save 25% Soil in 15×15+ Bags with Dry Twigs' },
    summary: {
      en: 'Deep 15×15 and 18×18 grow bags take 43–75 liters of mix, which gets pricey and heavy fast. Lining the bottom 25% with dry twigs, fallen leaves, and torn brown cardboard cuts soil cost and creates a natural drainage layer.',
    },
    action_tip: {
      en: 'Pack 3–4 inches of dry leaves and twigs at the bottom of any 15×15 or 18×18 bag before adding soil.',
    },
    read_time_sec: 20,
  },
  {
    id: 'drainage_holes_and_risers',
    topic: 'containers',
    title: { en: 'Drainage Holes & Brick Risers Save Roofs' },
    summary: {
      en: 'Grow bags sitting flat on a terrace trap stagnant water underneath, staining tiles and causing dampness. Raising bags on 2-inch bricks or drain-cell mats lets air circulate and excess water flow straight to the drain.',
    },
    action_tip: {
      en: 'Check that side-bottom holes are open, and rest every bag on two flat bricks or a drain mat.',
    },
    read_time_sec: 20,
  },
  {
    id: 'hdpe_gsm_quality_rule',
    topic: 'containers',
    title: { en: 'Why 220–260 GSM UV-Stabilized HDPE Matters' },
    summary: {
      en: 'Ultra-cheap 120–150 GSM grow bags turn brittle and split within a single hot summer. UV-stabilized 220–260 GSM HDPE bags last 3–5 years even in direct rooftop sun.',
    },
    action_tip: {
      en: 'Check the GSM spec and stitched handles before buying online—avoid listings that hide thickness.',
    },
    read_time_sec: 20,
  },
  {
    id: 'finger_knuckle_watering_rule',
    topic: 'watering',
    title: { en: 'The Finger-Knuckle Watering Rule' },
    summary: {
      en: 'More beginner terrace plants die from overwatering than underwatering. Even if the top looks dry in the sun, cocopeat underneath often stays wet.',
    },
    action_tip: {
      en: 'Poke your index finger 2 inches into the soil—only water if it feels dry at your middle knuckle.',
    },
    read_time_sec: 15,
  },
  {
    id: 'best_time_to_water_terrace',
    topic: 'watering',
    title: { en: 'Water Early Morning, Not Midday' },
    summary: {
      en: 'Watering at 1 PM wastes moisture to rapid evaporation and can scald leaves if droplets sit in harsh sun. Morning watering (6–9 AM) hydrates roots for the whole day; evening is your backup in peak summer.',
    },
    action_tip: {
      en: 'Aim water gently at the base of the stem rather than soaking leaves late at night.',
    },
    read_time_sec: 20,
  },
  {
    id: 'tissue_germination_test',
    topic: 'watering',
    title: { en: '3-Day Damp Tissue Seed Test' },
    summary: {
      en: 'Old seed packets often fail silently in soil, wasting weeks of waiting. Testing 5–10 seeds inside a damp paper towel or cotton cloth tells you in 3 days whether the packet is viable.',
    },
    action_tip: {
      en: 'Fold seeds in a damp tissue inside a closed container for 3 days; sow the sprouted ones immediately.',
    },
    read_time_sec: 20,
  },
  {
    id: 'wait_5_days_nursery_saplings',
    topic: 'pests',
    title: { en: 'Wait 5–7 Days Before Repotting Nursery Plants' },
    summary: {
      en: 'Nursery saplings are raised under shade nets with frequent misting. Moving them straight into harsh terrace sun and a new pot on Day 1 causes transplant shock and leaf drop.',
    },
    action_tip: {
      en: 'Keep new nursery saplings in partial shade on your balcony for 5–7 days before transplanting.',
    },
    read_time_sec: 20,
  },
  {
    id: 'neem_cake_vs_neem_oil',
    topic: 'pests',
    title: { en: 'Neem Cake (Soil) vs. Neem Oil (Leaves)' },
    summary: {
      en: 'Beginners often confuse the two: neem cake powder is mixed into soil to stop root grubs and nematodes, while cold-pressed neem oil is diluted in water with a drop of mild soap and sprayed under leaves for aphids and mealybugs.',
    },
    action_tip: {
      en: 'Mix 5 ml neem oil + 2 drops mild liquid soap in 1 L water and spray leaf undersides at dusk.',
    },
    read_time_sec: 25,
  },
  {
    id: 'check_leaf_undersides_weekly',
    topic: 'pests',
    title: { en: 'Flip Leaves Once a Week' },
    summary: {
      en: 'Aphids, whiteflies, and mealybugs almost always hide on the underside of tender new leaves before you notice curling on top. Catching 5 bugs early takes a quick water jet; waiting two weeks ruins the plant.',
    },
    action_tip: {
      en: 'Every Sunday morning, flip 3–4 young leaves per plant and wash off any clusters with a spray bottle.',
    },
    read_time_sec: 15,
  },
  {
    id: 'skip_chemical_dap_urea_upsells',
    topic: 'buying',
    title: { en: 'Skip Chemical DAP & Urea Upsells' },
    summary: {
      en: 'Local nurseries often bundle tiny packets of white urea or grey DAP granules for beginners. In small pots, even a half-spoon too much chemically burns roots and kills beneficial soil microbes.',
    },
    action_tip: {
      en: 'Stick to vermicompost and neem cake for your first 60 days—your 30% compost mix is plenty.',
    },
    read_time_sec: 20,
  },
  {
    id: 'avoid_premixed_heavy_potting_bags',
    topic: 'buying',
    title: { en: "Why Pre-Mixed 'Magic Potting Soil' Costs 2× More" },
    summary: {
      en: "Ready-made 5 kg 'garden soil' bags sold online are often mostly sand or heavy clay priced at 3–4× bulk cost. Buying a 5 kg dry cocopeat block, local garden soil, and vermicompost separately saves ~30–40%.",
    },
    action_tip: {
      en: 'Use the terraceMaali 40-30-30 calculator weights to buy individual inputs in bulk.',
    },
    read_time_sec: 20,
  },
  {
    id: 'check_seed_pack_date_not_photo',
    topic: 'buying',
    title: { en: 'Check Seed Packing Date, Not the Cover Photo' },
    summary: {
      en: 'Glossy online seed combos with 30 varieties at a steep discount often contain old or low-germination stock. Fresh, open-pollinated (OP) seeds packed within the last 6 months sprout reliably for beginners.',
    },
    action_tip: {
      en: 'Start with 3–5 reliable varieties packed within 6 months rather than a 30-seed mega combo.',
    },
    read_time_sec: 20,
  },
];

export const FALLBACK_PRICE_BENCHMARKS: PriceBenchmark[] = [
  {
    id: 'hdpe_9x9',
    category: 'container',
    container_id: '9x9',
    label: '9×9 inch HDPE Grow Bag (220–260 GSM)',
    unit_label: 'per bag',
    assumed_inr: 90,
    typical_range_inr: [70, 120],
    last_checked: 'Dec 2026',
    verification_note:
      'Often sold in packs of 4–6 online (divide pack price by bag count). Verify 220–260 GSM UV-stabilized HDPE with drainage holes.',
    check_links: [
      { site: 'Amazon.in', label: 'Check on Amazon.in', url: 'https://www.amazon.in/s?k=9x9+inch+HDPE+grow+bag+260+GSM' },
      { site: 'Ugaoo', label: 'Check on Ugaoo', url: 'https://www.ugaoo.com/search?q=grow+bag+9x9' },
      { site: 'TrustBasket', label: 'Check on TrustBasket', url: 'https://www.trustbasket.com/search?q=9x9+grow+bag' },
    ],
  },
  {
    id: 'hdpe_12x12',
    category: 'container',
    container_id: '12x12',
    label: '12×12 inch HDPE Grow Bag (220–260 GSM)',
    unit_label: 'per bag',
    assumed_inr: 140,
    typical_range_inr: [110, 175],
    last_checked: 'Dec 2026',
    verification_note:
      'Standard size for Tomato, Chilli, Okra, and Holy Basil. Check pack quantity (usually sold as a 5-pack around ₹550–₹800).',
    check_links: [
      { site: 'Amazon.in', label: 'Check on Amazon.in', url: 'https://www.amazon.in/s?k=12x12+inch+HDPE+grow+bag+260+GSM' },
      { site: 'Flipkart', label: 'Check on Flipkart', url: 'https://www.flipkart.com/search?q=12x12+hdpe+grow+bag+260+gsm' },
      { site: 'TrustBasket', label: 'Check on TrustBasket', url: 'https://www.trustbasket.com/search?q=12x12+grow+bag' },
    ],
  },
  {
    id: 'hdpe_15x12',
    category: 'container',
    container_id: '15x12',
    label: '15×12 inch Wide HDPE Grow Bag (220–260 GSM)',
    unit_label: 'per bag',
    assumed_inr: 170,
    typical_range_inr: [135, 210],
    last_checked: 'Dec 2026',
    verification_note:
      'Ideal wide-mouth bag for Radish and Lemongrass. Verify stitched side handles before buying.',
    check_links: [
      { site: 'Amazon.in', label: 'Check on Amazon.in', url: 'https://www.amazon.in/s?k=15x12+inch+HDPE+grow+bag+260+GSM' },
      { site: 'TrustBasket', label: 'Check on TrustBasket', url: 'https://www.trustbasket.com/search?q=15x12+grow+bag' },
    ],
  },
  {
    id: 'hdpe_15x15',
    category: 'container',
    container_id: '15x15',
    label: '15×15 inch Deep HDPE Grow Bag (220–260 GSM)',
    unit_label: 'per bag',
    assumed_inr: 190,
    typical_range_inr: [155, 240],
    last_checked: 'Dec 2026',
    verification_note:
      'Deep root zone for Brinjal and Curry Leaf. Pair with the 25% dry-twig bottom fill to cut soil weight.',
    check_links: [
      { site: 'Amazon.in', label: 'Check on Amazon.in', url: 'https://www.amazon.in/s?k=15x15+inch+HDPE+grow+bag+260+GSM' },
      { site: 'Flipkart', label: 'Check on Flipkart', url: 'https://www.flipkart.com/search?q=15x15+hdpe+grow+bag+260+gsm' },
    ],
  },
  {
    id: 'hdpe_18x18',
    category: 'container',
    container_id: '18x18',
    label: '18×18 inch Jumbo HDPE Grow Bag (220–260 GSM)',
    unit_label: 'per bag',
    assumed_inr: 260,
    typical_range_inr: [210, 320],
    last_checked: 'Dec 2026',
    verification_note:
      'Heavy climber size for Bottle Gourd. Insist on reinforced handles and place over a structural beam or parapet.',
    check_links: [
      { site: 'Amazon.in', label: 'Check on Amazon.in', url: 'https://www.amazon.in/s?k=18x18+inch+HDPE+grow+bag+260+GSM' },
      { site: 'TrustBasket', label: 'Check on TrustBasket', url: 'https://www.trustbasket.com/search?q=18x18+grow+bag' },
    ],
  },
  {
    id: 'garden_soil',
    category: 'material',
    container_id: null,
    label: 'Garden Soil (Red / Loamy Topsoil)',
    unit_label: 'per kg',
    assumed_inr: 12,
    typical_range_inr: [8, 22],
    last_checked: 'Dec 2026',
    verification_note:
      'Cheapest at a local plant nursery (₹150–₹250 per 20–25 kg gunny sack) vs. online delivery where shipping inflates per-kg price.',
    check_links: [
      { site: 'Amazon.in', label: 'Compare online on Amazon.in', url: 'https://www.amazon.in/s?k=garden+soil+for+plants+10kg' },
      { site: 'Ugaoo', label: 'Check on Ugaoo', url: 'https://www.ugaoo.com/search?q=garden+soil' },
    ],
  },
  {
    id: 'cocopeat',
    category: 'material',
    container_id: null,
    label: 'Washed Low-EC Cocopeat Block (5 kg dry)',
    unit_label: 'per kg',
    assumed_inr: 45,
    typical_range_inr: [35, 65],
    last_checked: 'Dec 2026',
    verification_note:
      "A 5 kg dry block typically costs ₹180–₹300 (₹36–₹60/kg) and expands to ~60 L. Look for 'Low-EC / Washed' on the label.",
    check_links: [
      { site: 'Amazon.in', label: 'Check 5 kg block on Amazon.in', url: 'https://www.amazon.in/s?k=low+EC+washed+cocopeat+block+5kg' },
      { site: 'Flipkart', label: 'Check on Flipkart', url: 'https://www.flipkart.com/search?q=cocopeat+block+5kg+low+ec' },
      { site: 'Ugaoo', label: 'Check on Ugaoo', url: 'https://www.ugaoo.com/search?q=cocopeat+block' },
    ],
  },
  {
    id: 'vermicompost',
    category: 'material',
    container_id: null,
    label: 'Sieved Organic Vermicompost',
    unit_label: 'per kg',
    assumed_inr: 25,
    typical_range_inr: [18, 38],
    last_checked: 'Dec 2026',
    verification_note:
      '10 kg bags typically run ₹200–₹350 online and ₹150–₹220 at local nurseries or KVK/municipal compost outlets.',
    check_links: [
      { site: 'Amazon.in', label: 'Check 10 kg bag on Amazon.in', url: 'https://www.amazon.in/s?k=organic+vermicompost+10kg' },
      { site: 'Flipkart', label: 'Check on Flipkart', url: 'https://www.flipkart.com/search?q=vermicompost+10kg' },
      { site: 'TrustBasket', label: 'Check on TrustBasket', url: 'https://www.trustbasket.com/search?q=vermicompost' },
    ],
  },
  {
    id: 'neem_cake',
    category: 'material',
    container_id: null,
    label: 'Cold-Pressed Neem Cake Powder',
    unit_label: 'per g',
    assumed_inr: 0.08,
    typical_range_inr: [0.06, 0.14],
    last_checked: 'Dec 2026',
    verification_note:
      'Typically ₹70–₹130 per 1 kg pack (₹0.07–₹0.13/g). You only need ~2.5 g per liter of mix.',
    check_links: [
      { site: 'Amazon.in', label: 'Check 1 kg pack on Amazon.in', url: 'https://www.amazon.in/s?k=neem+cake+powder+for+plants+1kg' },
      { site: 'Ugaoo', label: 'Check on Ugaoo', url: 'https://www.ugaoo.com/search?q=neem+cake' },
    ],
  },
  {
    id: 'starter_tools',
    category: 'tools',
    container_id: null,
    label: 'Starter Tools & Cold-Pressed Neem Oil',
    unit_label: 'per kit',
    assumed_inr: 350,
    typical_range_inr: [300, 480],
    last_checked: 'Dec 2026',
    verification_note:
      'Covers a basic metal hand trowel (~₹120), 5L rose watering can (~₹140), and 100 ml cold-pressed neem oil (~₹110).',
    check_links: [
      { site: 'Amazon.in', label: 'Check Trowel + Neem Oil on Amazon.in', url: 'https://www.amazon.in/s?k=hand+trowel+watering+can+neem+oil+gardening' },
      { site: 'Flipkart', label: 'Check on Flipkart', url: 'https://www.flipkart.com/search?q=gardening+hand+trowel+5l+watering+can' },
    ],
  },
  {
    id: 'premixed_soil',
    category: 'benchmark',
    container_id: null,
    label: 'Pre-Mixed Ready Potting Soil (Retail Comparison)',
    unit_label: 'per kg',
    assumed_inr: 45,
    typical_range_inr: [35, 65],
    last_checked: 'Dec 2026',
    verification_note:
      'Ready-to-use branded potting mixes typically sell at ₹350–₹600 for 10 kg (~₹35–₹60/kg), whereas mixing 40-30-30 yourself averages ~₹17–₹20/kg.',
    check_links: [
      { site: 'Amazon.in', label: 'Compare ready potting mix on Amazon.in', url: 'https://www.amazon.in/s?k=ready+potting+soil+mix+10kg' },
      { site: 'Ugaoo', label: 'Compare on Ugaoo', url: 'https://www.ugaoo.com/search?q=potting+mix' },
    ],
  },
];

export const FALLBACK_CARE_SYMPTOMS: CareSymptom[] = [
  {
    id: 'yellow_lower_leaves',
    symptom_title: { en: 'Older lower leaves turning yellow' },
    short_label: { en: 'Yellow lower leaves' },
    applies_to_tags: ['vegetable', 'fruiting', 'leafy', 'herb', 'climber', 'perennial'],
    likely_causes: [
      'Nitrogen depletion in older potting mix (especially after 25–35 days without top-dressing).',
      'Normal aging of bottom shade leaves, OR persistent wet feet flushing nutrients out.',
    ],
    five_sec_check: {
      en: 'Check two things: (1) Are ONLY the oldest bottom 2–3 leaves yellow while new top shoots are bright green? That points to hungry soil or normal aging. (2) Poke 2 inches deep—if the mix is soggy and smells sour, waterlogging is blocking nutrient uptake.',
    },
    immediate_fix_steps: [
      'Pinch or snip fully yellowed lower leaves cleanly at the stem so the plant stops wasting energy.',
      'If top 2 inches of soil feel damp-crumbly (not soggy), gently scratch the top 1 inch and mix in 2 handfuls of sieved vermicompost + 1 tsp neem cake per 12×12 bag, then water lightly.',
      'If soil is waterlogged, skip feeding for 4 days, clear bottom drain holes with a stick, and elevate the bag on 2-inch bricks.',
    ],
    what_not_to_do: {
      en: 'Do not add raw kitchen waste directly on top or dump chemical urea granules—both burn stressed roots and attract fungus gnats.',
    },
    expected_recovery_window:
      "Yellow leaves won't turn green again, but new top growth should deepen in color within 7–10 days.",
    source_basis: 'Container horticulture nutrition & nitrogen mobility in potting media',
  },
  {
    id: 'flower_drop',
    symptom_title: { en: 'Flowers blooming then dropping without fruit' },
    short_label: { en: 'Flowers dropping' },
    applies_to_tags: ['fruiting', 'climber'],
    likely_causes: [
      'Peak afternoon terrace heat (>35–38°C) making pollen sterile or stressing the plant.',
      'Erratic watering (bone-dry then flooded) or lack of bee/wind pollination on enclosed balconies.',
      'Excess nitrogen / low potassium & phosphorus or a pot too small for a fruiting crop.',
    ],
    five_sec_check: {
      en: 'Inspect a fallen flower stem: if the tiny green stem behind the flower turns yellow and snaps cleanly, it is heat, thirst swing, or unpollinated drop. Also check if afternoon sun hits black HDPE bags directly without mulch.',
    },
    immediate_fix_steps: [
      'Water steadily every morning (6–9 AM) so soil stays evenly like a wrung-out sponge—never let flowering fruiting crops wilt hard.',
      'Tap tomato/chilli/brinjal flower clusters gently at 9–11 AM to shake pollen loose; for bottle gourd, hand-pollinate female flowers in the evening.',
      'Mulch the top 1 inch of soil with dry leaves to cool roots, and top-dress with 2 handfuls of vermicompost + 1 tbsp wood ash or banana-peel compost for gentle potassium.',
    ],
    what_not_to_do: {
      en: 'Do not spray neem oil directly onto open flowers during morning hours—it coats pollen and keeps bees away.',
    },
    expected_recovery_window:
      'Next flower flush should hold and set tiny fruit within 7–14 days once watering and pollination stabilize.',
    source_basis: 'Warm-season container vegetable fruit-set and pollination guidelines',
  },
  {
    id: 'curling_leaves',
    symptom_title: { en: 'New leaves curling, puckering, or feeling sticky' },
    short_label: { en: 'Curling / sticky leaves' },
    applies_to_tags: ['vegetable', 'fruiting', 'herb', 'leafy', 'perennial'],
    likely_causes: [
      'Sap-sucking pests (aphids, thrips, whiteflies, or spider mites) hiding on leaf undersides.',
      'Afternoon heat curl (leaves roll upward like boats to reduce sun loss) or early viral leaf curl spread by whiteflies.',
    ],
    five_sec_check: {
      en: 'Flip 3–4 curled young leaves and look closely under good light: tiny green/black dots, pale specks, fine webbing, or sticky honeydew mean sap-suckers. If undersides are completely clean and leaves uncurl after sunset, it is heat protection.',
    },
    immediate_fix_steps: [
      'If pests are present, spray the undersides first with a firm plain-water jet to knock colonies off.',
      'At dusk (after 5:30 PM), mix 5 ml cold-pressed neem oil + 2 drops mild liquid soap in 1 L water (shake vigorously) and coat leaf undersides thoroughly.',
      'Repeat the dusk spray every 4 days for 2 weeks; prune severely crinkled tips if whitefly viral curl is spreading.',
    ],
    what_not_to_do: {
      en: 'Never spray neem oil in midday sun—the oil cooks leaf tissue within hours.',
    },
    expected_recovery_window:
      'Existing curled leaves stay wrinkled, but fresh central shoots should emerge flat within 10–14 days.',
    source_basis: 'Integrated Pest Management (IPM) botanical spray protocol for fruiting crops',
  },
  {
    id: 'soggy_soil_root_rot',
    symptom_title: { en: 'Soil stays wet/smelly or plant wilts despite wet soil' },
    short_label: { en: 'Soggy soil / wilting' },
    applies_to_tags: ['vegetable', 'fruiting', 'leafy', 'herb', 'root', 'perennial', 'flower', 'climber'],
    likely_causes: [
      'Blocked grow-bag drainage holes or pots sitting flat on wet terrace tiles without risers.',
      '100% heavy red/clay garden soil compacting around roots and suffocating oxygen.',
    ],
    five_sec_check: {
      en: 'Poke a finger 2 inches deep and smell it: cool, mud-like, sour, or swampy soil while the plant droops confirms root suffocation—adding more water will kill it faster.',
    },
    immediate_fix_steps: [
      'Stop watering immediately and move the bag to bright morning sun/breezy spot (not harsh afternoon scorch if badly wilted).',
      'Lift the bag onto two flat bricks or a drain-cell mat and poke the side-bottom drainage holes open with a pencil or stick.',
      'Use a fork to gently aerate the top 2 inches of crusted soil without snapping thick roots; once half-dry, water with 1 tsp neem cake soaked in 1 L water.',
    ],
    what_not_to_do: {
      en: 'Do not water a drooping plant without checking knuckle-depth moisture first.',
    },
    expected_recovery_window:
      'Stems should perk back up within 24–72 hours once oxygen returns to the root zone.',
    source_basis: 'Container aeration & root-zone porosity principles for rooftop terraces',
  },
  {
    id: 'leggy_weak_stems',
    symptom_title: { en: 'Tall, thin, pale stems leaning toward light' },
    short_label: { en: 'Leggy / weak stems' },
    applies_to_tags: ['vegetable', 'fruiting', 'leafy', 'herb', 'flower'],
    likely_causes: [
      'Too little direct sun (<4 hours for fruiting crops or <2.5 hours for greens) behind a parapet wall or grille.',
      'Overcrowded seedlings competing in one pot without thinning.',
    ],
    five_sec_check: {
      en: "Track sunlight directly on the pot's soil surface at 9 AM, 1 PM, and 4 PM—if it gets under 4 hours of direct sun, stems stretch for light. Also check if more than 1–2 fruiting stems share a single 12×12 bag.",
    },
    immediate_fix_steps: [
      'Shift the bag onto a brick/stand away from parapet wall shadows or to the sunniest terrace edge.',
      'For leggy Tomato seedlings, repot deeper—bury up to two-thirds of the bare lower stem horizontally/deeply so extra roots form along the buried stem.',
      'Thin crowded Coriander/Spinach/Fenugreek seedlings with scissors so remaining stems have breathing room, and stake tall fruiting stems early.',
    ],
    what_not_to_do: {
      en: "Do not push extra fertilizer to 'strengthen' a shaded plant—fertilizer without sunlight only creates softer, taller growth.",
    },
    expected_recovery_window:
      'Thicker new leaves and side shoots appear within 7–12 days after increasing direct sunlight.',
    source_basis: 'Photomorphogenesis & spacing standards for urban kitchen gardens',
  },
  {
    id: 'white_cottony_pests',
    symptom_title: { en: 'White cottony tufts or ants crawling up stems' },
    short_label: { en: 'White bugs / mealybugs' },
    applies_to_tags: ['vegetable', 'fruiting', 'herb', 'perennial', 'flower', 'climber'],
    likely_causes: [
      'Mealybugs protected by waxy white fluff, often farmed and carried up stems by terrace ants.',
    ],
    five_sec_check: {
      en: 'Look closely at stem joints, leaf axils, and under leaves: cottony white blobs that smear yellowish/pinkish when dabbed with a wet cotton bud—plus a trail of ants—confirm mealybugs.',
    },
    immediate_fix_steps: [
      'Isolate the affected pot 3–4 feet away from healthy plants so crawlers cannot hop across touching leaves.',
      'Wipe off visible white clusters using a cotton swab dipped in mild soapy water (or 50% diluted rubbing alcohol for heavy woody stems like Curry Leaf or Holy Basil).',
      'Spray 5 ml neem oil + 3 drops mild liquid dish soap in 1 L water thoroughly into stem joints at dusk every 4 days for 3 rounds, and sprinkle turmeric/cinnamon around the pot rim to deter ants.',
    ],
    what_not_to_do: {
      en: 'Do not rely on plain water misting alone—mealybug wax repels plain water unless a drop of soap breaks surface tension.',
    },
    expected_recovery_window:
      'Visible infestations clear in 10–14 days with 3 consistent soap-neem rounds.',
    source_basis: 'Organic horticultural mealybug suppression with soap-emulsified neem oil',
  },
  {
    id: 'stunted_in_small_pot',
    symptom_title: { en: 'Plant stopped growing & pot dries out twice a day' },
    short_label: { en: 'Stunted / dries fast' },
    applies_to_tags: ['vegetable', 'fruiting', 'root', 'perennial', 'climber'],
    likely_causes: [
      'Root-bound plant outgrowing a small pot (< recommended bag size) with roots circling the bottom.',
      'Mix depleted of organic matter (cocopeat/compost washed down) leaving hard, fast-drying soil.',
    ],
    five_sec_check: {
      en: 'Gently tilt or feel the pot sides / peek at bottom drain holes: if white roots are poking out of drainage holes or water runs straight down the gap between soil and bag wall, it is root-bound.',
    },
    immediate_fix_steps: [
      "Step up into the plant's minimum recommended HDPE bag size (e.g., 12×12 for Tomato/Chilli, 15×15 for Brinjal/Curry Leaf, 18×18 for Bottle Gourd) filled with fresh 40-30-30 mix.",
      'Transplant in the late evening (after 5 PM) keeping the root ball intact; water deeply once and keep in bright indirect light for 2 days.',
      "If repotting isn't possible right now, top-dress with 1 inch of vermicompost + cocopeat and add a dry-leaf mulch layer to slow evaporation.",
    ],
    what_not_to_do: {
      en: 'Do not yank the plant out by its stem at midday—midday root disturbance causes severe wilt.',
    },
    expected_recovery_window:
      'Root recovery takes 3–5 days, followed by steady fresh shoot growth within 2 weeks.',
    source_basis: 'Container root-volume guidelines for terrace and balcony vegetable cultivation',
  },
];

const BUDGET_TIERS: Record<BudgetTier, [number, string]> = {
  starter: [0, 'Core soil mix, grow bags (if needed), and starter seed packets'],
  balanced: [350, 'Includes hand trowel, 5L watering can, and cold-pressed neem oil'],
  full: [750, 'Includes balanced kit plus trellis net, liquid seaweed, and potting mat'],
};

const HORTICULTURAL_SOURCES = [
  'Container Horticulture Standard: 40-30-30 lightweight container substrate & grow-bag volumes',
  'Urban Terrace IPM Guidelines: Container vegetable spacing, neem-based pest care & heat stress mitigation',
  'UV-Stabilized HDPE Spec: 220–260 GSM woven bags & low-EC washed cocopeat (5 kg ≈ 60 L expanded)',
];

function buildSunlightWarnings(
  sunlightBand: SunlightBand,
  selectedPlants: ApiPlant[]
): SunlightWarning[] {
  if (sunlightBand === 'full') return [];
  const fullSunPlants = selectedPlants.filter((p) => p.sun === 'full');
  if (fullSunPlants.length > 0) {
    const names = fullSunPlants.map((p) => p.name.en).join(', ');
    return [
      {
        id: 'full_sun_mismatch',
        plant_ids: fullSunPlants.map((p) => p.id),
        message: {
          en: `${names} need 6+ hours of direct sun to fruit well. On a ${
            sunlightBand === 'partial' ? '3–5 hr partial-sun' : '<3 hr shaded'
          } terrace, expect leggy stems and fewer harvests—swap to Spinach, Coriander, Mint, or Fenugreek for reliable yields.`,
        },
      },
    ];
  }
  if (sunlightBand === 'shade') {
    return [
      {
        id: 'deep_shade_note',
        plant_ids: selectedPlants.map((p) => p.id),
        message: {
          en: 'With under 3 hours of direct sun, focus on Mint, Coriander, and quick microgreens placed along the brightest parapet edge.',
        },
      },
    ];
  }
  return [];
}

function checkContainerFit(plant: ApiPlant, container: ApiContainer): ContainerWarning | null {
  if (container.size_inches >= plant.min_bag_size) return null;
  return {
    id: `small_pot_${plant.id}_${container.id}`,
    plant_id: plant.id,
    chosen_container_id: container.id,
    recommended_container_id: plant.recommended_container_id,
    message: {
      en: `${plant.name.en} needs at least a ${plant.min_bag_size}" bag (recommended ${plant.recommended_container_id.replace(
        'x',
        '×'
      )}). In a smaller ${container.label.en}, roots become root-bound early, soil dries out twice as fast, and yields drop sharply.`,
    },
  };
}

function buildSeasonalGuidance(season: Season = 'summer'): SeasonalGuidance {
  if (season === 'monsoon') {
    return {
      season: 'monsoon',
      headline: 'Monsoon drainage & root-rot guard',
      watering_adjustment:
        'Skip morning watering whenever rain soaked pots overnight; always run the 2-inch knuckle check first.',
      shielding_or_drainage:
        'Elevate every grow bag on 2-inch bricks or drain-cell mats and clear side holes weekly so rainwater never pools.',
      crop_note:
        'Add 1 tsp extra neem cake per pot before heavy rains and pause liquid feeds during continuous downpours.',
    };
  }
  if (season === 'winter') {
    return {
      season: 'winter',
      headline: 'Winter cool-weather & mildew care',
      watering_adjustment:
        'Cut watering frequency by ~40% (every 2–3 days after knuckle check) because evaporation drops sharply.',
      shielding_or_drainage:
        'Place pots in the sunniest south/west corner and water at the stem base before 10 AM so leaves dry before dusk.',
      crop_note:
        'Peak season for Spinach, Fenugreek, Coriander, Radish, and Tomato; watch lower leaves for white powdery mildew.',
    };
  }
  return {
    season: 'summer',
    headline: 'Summer heat-shield & mulch routine (35–44°C)',
    watering_adjustment:
      'Water deeply at 6:30 AM and do a quick 5 PM wilt check; never drench hot soil at midday.',
    shielding_or_drainage:
      'Mulch the top 1 inch with dry leaves or cocopeat and use a 30–50% shade net between 12 PM and 4 PM.',
    crop_note:
      "Cluster black HDPE bags together so pots shade each other's sides and keep root zones cool.",
  };
}

function buildPostHarvestRecharge(): PostHarvestRecharge {
  return {
    headline: 'Post-harvest soil recharge & crop rotation (Day 75+)',
    steps: [
      'Cut spent annuals (Tomato, Okra, Brinjal) at soil level once fruiting slows; pull thick woody roots.',
      'Spread the used 40-30-30 mix on a mat in bright sun for 2–3 days to reset fungus gnats and dampness.',
      'Blend in 20% fresh vermicompost + 1–2 tbsp neem cake + 1 handful cocopeat per bag, then rotate to a different crop family (e.g., Fruiting → Leafy Greens).',
    ],
    reuse_note:
      'A well-aerated 40-30-30 mix can be recharged and reused for 3–4+ growing cycles instead of buying new soil.',
  };
}

export function calculatePlanLocally(payload: PlanRequestPayload): PlanResponseData {
  const plantMap = new Map(FALLBACK_PLANTS.map((p) => [p.id, p]));
  const containerMap = new Map(FALLBACK_CONTAINERS.map((c) => [c.id, c]));

  const containerCounts = new Map<string, number>();
  const selectedPlantObjs: ApiPlant[] = [];
  const seenPlantIds = new Set<string>();
  const containerWarnings: ContainerWarning[] = [];
  const seenContainerWarnings = new Set<string>();
  let totalPots = 0;

  for (const selection of payload.plants) {
    const plant = plantMap.get(selection.plant_id);
    if (!plant) continue;
    const cid = selection.container_id || plant.recommended_container_id;
    const chosenContainer = containerMap.get(cid);
    if (!chosenContainer) continue;

    const cWarn = checkContainerFit(plant, chosenContainer);
    if (cWarn && !seenContainerWarnings.has(cWarn.id)) {
      seenContainerWarnings.add(cWarn.id);
      containerWarnings.push(cWarn);
    }
    if (!seenPlantIds.has(plant.id)) {
      seenPlantIds.add(plant.id);
      selectedPlantObjs.push(plant);
    }
    containerCounts.set(cid, (containerCounts.get(cid) ?? 0) + selection.count);
    totalPots += selection.count;
  }

  const containers: ContainerSummary[] = [];
  const perBagVolumes = [];
  let totalVolumeLiters = 0;
  let containersCost = 0;
  let hasLargeBag = false;

  for (const [cid, count] of containerCounts.entries()) {
    const container = containerMap.get(cid)!;
    const vol = Math.round(container.volume_liters * count * 100) / 100;
    totalVolumeLiters += vol;
    if (container.size_inches >= 15 && container.height_inches >= 15) {
      hasLargeBag = true;
    }
    const unitPrice = payload.mode === 'scratch' ? container.price_inr : 0;
    const linePrice = unitPrice * count;
    containersCost += linePrice;

    containers.push({
      container_id: container.id,
      label: container.label,
      count,
      unit_price_inr: unitPrice,
      total_price_inr: linePrice,
      total_volume_liters: vol,
    });
    perBagVolumes.push({
      container_id: container.id,
      label: container.label,
      count,
      volume_per_bag_liters: container.volume_liters,
      total_volume_liters: vol,
    });
  }

  const roundedVol = Math.round(totalVolumeLiters * 100) / 100;
  const gardenSoilKg = Math.round(totalVolumeLiters * 0.4 * 1.25 * 100) / 100;
  const cocopeatKg = Math.round(totalVolumeLiters * 0.3 * (5 / 60) * 100) / 100;
  const vermicompostKg = Math.round(totalVolumeLiters * 0.3 * 0.65 * 100) / 100;
  const neemCakeG = Math.round(totalVolumeLiters * 2.5 * 10) / 10;

  const soilRate = payload.unit_costs?.garden_soil_inr_per_kg ?? 12;
  const cocopeatRate = payload.unit_costs?.cocopeat_inr_per_kg ?? 45;
  const compostRate = payload.unit_costs?.vermicompost_inr_per_kg ?? 25;
  const neemRate = payload.unit_costs?.neem_cake_inr_per_g ?? 0.08;

  const gardenSoilInr = Math.round(gardenSoilKg * soilRate);
  const cocopeatInr = Math.round(cocopeatKg * cocopeatRate);
  const vermicompostInr = Math.round(vermicompostKg * compostRate);
  const neemCakeInr = Math.round(neemCakeG * neemRate);

  const baseTotal =
    containersCost + gardenSoilInr + cocopeatInr + vermicompostInr + neemCakeInr;
  const selectedTier: BudgetTier = payload.budget_tier || 'starter';
  const extrasInr = BUDGET_TIERS[selectedTier][0];

  const activeTriggers = new Set(['always', payload.mode]);
  if (hasLargeBag) activeTriggers.add('large_bag_15_plus');

  const dryMixKg = gardenSoilKg + cocopeatKg + vermicompostKg + neemCakeG / 1000;
  const wetWeightKg = Math.round((dryMixKg + totalVolumeLiters * 0.32 + totalPots * 0.25) * 10) / 10;

  const budgetComparison: BudgetTierComparison[] = (
    Object.entries(BUDGET_TIERS) as [BudgetTier, [number, string]][]
  ).map(([tier, [tierExtras, desc]]) => ({
    tier,
    extras_description: { en: desc },
    extras_inr: tierExtras,
    total_inr: baseTotal + tierExtras,
  }));

  return {
    mode: payload.mode,
    budget_tier: selectedTier,
    total_pots: totalPots,
    containers,
    soil_mix: {
      total_volume_liters: roundedVol,
      garden_soil_kg: gardenSoilKg,
      cocopeat_kg: cocopeatKg,
      vermicompost_kg: vermicompostKg,
      neem_cake_g: neemCakeG,
    },
    cost_breakdown: {
      containers_inr: containersCost,
      garden_soil_inr: gardenSoilInr,
      cocopeat_inr: cocopeatInr,
      vermicompost_inr: vermicompostInr,
      neem_cake_inr: neemCakeInr,
      tier_extras_inr: extrasInr,
      total_inr: baseTotal + extrasInr,
    },
    budget_comparison: budgetComparison,
    tips: FALLBACK_WARNINGS.filter((w) => activeTriggers.has(w.trigger)),
    wet_weight_kg: wetWeightKg,
    slab_safety_note: {
      en: `Estimated saturated load is ~${wetWeightKg} kg across ${totalPots} ${
        totalPots === 1 ? 'pot' : 'pots'
      }. Place bags on brick or drain-cell risers along parapet walls or structural beams so water drains cleanly without slab dampness.`,
    },
    math_breakdown: {
      total_volume_liters: roundedVol,
      per_bag_volumes: perBagVolumes,
      explanation: {
        en: `${roundedVol} L total pot volume is split 40% garden soil (${gardenSoilKg} kg at 1.25 kg/L), 30% cocopeat (${cocopeatKg} kg dry at 5 kg per 60 L expanded), and 30% vermicompost (${vermicompostKg} kg at 0.65 kg/L) + ${neemCakeG} g neem cake. This cuts saturated roof load by ~40% compared to 100% red garden soil.`,
      },
    },
    buying_specs: [
      ...(payload.mode === 'scratch'
        ? [
            {
              id: 'hdpe_gsm',
              title: { en: '220–260 GSM UV-Stabilized HDPE Bags' },
              detail: {
                en: 'Skip thin 120 GSM bags that crack in one summer; insist on stitched handles and side drainage holes.',
              },
            },
          ]
        : []),
      {
        id: 'washed_cocopeat',
        title: { en: 'Washed Low-EC Cocopeat Blocks' },
        detail: {
          en: 'Buy low-EC washed blocks (5 kg expands to ~60 L) and rinse once before mixing to avoid salt burn.',
        },
      },
      {
        id: 'vermicompost_neem',
        title: { en: 'Sieved Vermicompost + Cold-Pressed Neem Cake' },
        detail: {
          en: 'Look for dark, earthy-smelling compost with zero plastic bits; neem cake prevents root grubs naturally.',
        },
      },
      {
        id: 'skip_chemical_upsells',
        title: { en: 'Skip Chemical DAP / Urea Upsells' },
        detail: {
          en: 'Beginners often get sold synthetic granules that burn container roots; your 30% vermicompost covers early feeding.',
        },
      },
    ],
    sunlight_warnings: buildSunlightWarnings(
      payload.sunlight_hours_band ?? 'full',
      selectedPlantObjs
    ),
    container_warnings: containerWarnings,
    assumptions: {
      garden_soil_inr_per_kg: soilRate,
      cocopeat_inr_per_kg: cocopeatRate,
      vermicompost_inr_per_kg: compostRate,
      neem_cake_inr_per_g: neemRate,
      soil_density_kg_per_l: 1.25,
      cocopeat_expanded_l_per_5kg: 60,
      vermicompost_density_kg_per_l: 0.65,
      sources: HORTICULTURAL_SOURCES,
    },
    seasonal_guidance: buildSeasonalGuidance(payload.season ?? 'summer'),
    post_harvest_recharge: buildPostHarvestRecharge(),
  };
}

function buildStageGuidance(plant: ApiPlant, stage: GrowthStage): CareStageGuidance {
  const isFruiting = plant.tags.includes('fruiting') || plant.tags.includes('climber');
  const isLeafy = plant.tags.includes('leafy') || plant.tags.includes('herb');
  const isRoot = plant.tags.includes('root');

  if (stage === 'seedling') {
    return {
      stage: 'seedling',
      watering_rule:
        'Keep the top 1 inch evenly damp with a gentle rose-can or spray bottle—never pour a heavy mug stream that uproots baby stems.',
      feeding_rule:
        'Do not add extra fertilizer or DAP/urea yet. Your 30% vermicompost base feeds seedlings safely for the first 21 days.',
      watchout:
        'Keep nursery saplings in partial shade for 5–7 days before full terrace sun; thin crowded seed sprouts early with scissors.',
    };
  }
  if (stage === 'vegetative') {
    return {
      stage: 'vegetative',
      watering_rule:
        'Use the 2-inch knuckle check at 6–9 AM: water thoroughly until a few drops trickle out bottom holes only if soil feels dry at your middle knuckle.',
      feeding_rule:
        'Top-dress 1–2 handfuls of sieved vermicompost + 1 tsp neem cake per pot every 15 days and lightly fork into the top inch.',
      watchout: isRoot
        ? 'Keep the top mix loose around shoulders so developing roots stay straight without forking.'
        : 'Flip 3–4 young leaves every Sunday morning to catch aphids or whiteflies early before leaves curl.',
    };
  }
  if (stage === 'flowering') {
    return {
      stage: 'flowering',
      watering_rule:
        'Keep moisture steady (wrung-out sponge feel) in the morning; wild wet-dry swings cause flower buds to drop.',
      feeding_rule: isFruiting
        ? 'Switch to bloom support: 2 handfuls vermicompost + 1 tbsp wood ash or dried banana-peel compost every 15 days. Avoid excess nitrogen.'
        : 'Pinch flower spikes (manjari/bolting stalks) on herbs & greens unless saving seed, to keep leaves tender.',
      watchout: isFruiting
        ? 'Avoid spraying neem oil directly onto open flowers in the morning; tap flower clusters gently at 9–11 AM to help pollination.'
        : 'Harvest outer leaves regularly if warm afternoons trigger early bolting.',
    };
  }
  return {
    stage: 'fruiting',
    watering_rule:
      'Water deeply every morning at the stem base (and check at 5 PM in 40°C+ peak summer); mulch the top inch with dry leaves to keep surface roots cool.',
    feeding_rule:
      isFruiting || !isLeafy
        ? 'Feed every 12–15 days with 2 handfuls vermicompost (or diluted liquid seaweed 3 ml/L) to sustain heavy fruit load.'
        : 'Harvest outer leaves/stems cleanly and add 1 handful vermicompost after every 2–3 harvests.',
    watchout: isFruiting
      ? 'Stake heavy fruiting branches early and harvest pods/fruits on time so the plant keeps producing new flushes.'
      : 'Never cut more than one-third of a perennial herb at once so regrowth stays vigorous.',
  };
}

export function diagnoseCareLocally(payload: CareDiagnosePayload): CareDiagnoseResponse {
  const plant = FALLBACK_PLANTS.find((p) => p.id === payload.plant_id) ?? FALLBACK_PLANTS[0];
  const container = payload.container_id
    ? FALLBACK_CONTAINERS.find((c) => c.id === payload.container_id) ?? null
    : null;
  const potCheck = container ? checkContainerFit(plant, container) : null;
  const sunWarnings = buildSunlightWarnings(payload.sunlight_hours_band, [plant]);
  const matchedSymptom = payload.symptom_id
    ? FALLBACK_CARE_SYMPTOMS.find((s) => s.id === payload.symptom_id) ?? null
    : null;

  return {
    plant,
    stage_guidance: buildStageGuidance(plant, payload.stage),
    pot_check: potCheck,
    sunlight_check: sunWarnings[0] ?? null,
    matched_symptom: matchedSymptom,
    plant_specific_tip: plant.tip,
    verification_note:
      'Always verify soil moisture at 2-inch knuckle depth and inspect leaf undersides before watering or spraying—never follow a blind calendar.',
    seasonal_guidance: buildSeasonalGuidance(payload.season ?? 'summer'),
  };
}

export function getFallbackBasics(topic?: string): BasicsResponse {
  const filtered =
    topic && topic !== 'all'
      ? FALLBACK_BASICS_CARDS.filter((c) => c.topic === topic.toLowerCase())
      : FALLBACK_BASICS_CARDS;
  return { total: filtered.length, cards: filtered };
}

export const FALLBACK_WORKED_EXAMPLES: WorkedExample[] = [
  {
    id: 'sunny_3pot_starter',
    title: '3-Pot Sunny Rooftop Starter',
    city_context: 'Bengaluru / Hyderabad Open Terrace · 6–7 hrs Direct Sun',
    mode: 'scratch',
    budget_tier: 'starter',
    sunlight_hours_band: 'full',
    plants: [
      { plant_id: 'tomato', count: 1 },
      { plant_id: 'chilli', count: 1 },
      { plant_id: 'coriander', count: 1 },
    ],
    premixed_benchmark_inr: 1750,
    outcome_summary:
      'Harvested ~1.4 kg tomatoes, weekly green chillies, and 3 cuts of coriander across an 8-week cycle with zero waterlogging.',
    hiccup_and_fix: {
      day: 'Day 22',
      issue: 'Lower tomato leaves curled upward after a 38°C afternoon.',
      resolution:
        'Checked moisture at 2-inch knuckle depth (dry), shifted watering to 6:30 AM, mulched top 1 inch with dry leaves, and moved bags onto 2-inch brick risers.',
    },
    timeline: [
      {
        day: 'Day 1',
        title: 'Soaked 5 kg cocopeat block & checked side holes',
        detail:
          'Bought 2× 12×12 + 1× 9×9 HDPE bags (260 GSM), local topsoil, and 10 kg vermicompost. Placed all 3 bags on bricks along the parapet beam.',
      },
      {
        day: 'Day 14',
        title: 'Coriander thinned & tomato staked',
        detail:
          'Pre-crushed coriander sprouted evenly; tied tomato main stem loosely to a 3 ft bamboo stake.',
      },
      {
        day: 'Day 32',
        title: 'First chilli & tomato blossoms',
        detail:
          'Top-dressed 1 handful vermicompost per pot and gently tapped tomato flower clusters around 10 AM.',
      },
      {
        day: 'Day 58',
        title: 'Steady kitchen harvest',
        detail:
          'First ripe tomatoes picked; third coriander cut regrew after mild vermicompost top-up.',
      },
    ],
    computed_plan: calculatePlanLocally({
      mode: 'scratch',
      budget_tier: 'starter',
      sunlight_hours_band: 'full',
      plants: [
        { plant_id: 'tomato', count: 1 },
        { plant_id: 'chilli', count: 1 },
        { plant_id: 'coriander', count: 1 },
      ],
    }),
  },
  {
    id: 'partial_balcony_herbs',
    title: 'Partial-Sun Balcony Herb & Tea Trio',
    city_context: 'Pune / Mumbai East Balcony · 3.5–4.5 hrs Morning Sun',
    mode: 'scratch',
    budget_tier: 'starter',
    sunlight_hours_band: 'partial',
    plants: [
      { plant_id: 'coriander', count: 1 },
      { plant_id: 'mint', count: 1 },
      { plant_id: 'tulsi', count: 1 },
    ],
    premixed_benchmark_inr: 1350,
    outcome_summary:
      'Compact 41 L balcony setup stayed under 44 kg wet load and yielded fresh mint, coriander, and tulsi leaves from Day 24 onward.',
    hiccup_and_fix: {
      day: 'Day 11',
      issue: 'Mint leaf tips showed slight browning after transplanting nursery cuttings.',
      resolution:
        'Kept pots in bright shade for 4 days to recover from transplant shock and flushed the mix once to clear residual cocopeat salts.',
    },
    timeline: [
      {
        day: 'Day 1',
        title: 'Mixed 41 L lightweight 40-30-30 batch',
        detail:
          'Used 2× 9×9 bags (coriander, mint) and 1× 12×12 bag (tulsi) with drip trays raised on pot stands.',
      },
      {
        day: 'Day 12',
        title: 'Pinched tulsi growing tips',
        detail:
          'Pinched the top two leaf nodes on tulsi so side branches bush out instead of growing leggy.',
      },
      {
        day: 'Day 28',
        title: 'First harvest cut (never >1/3rd)',
        detail:
          'Snipped outer coriander stems and upper mint sprigs cleanly, leaving runners intact for rapid regrowth.',
      },
    ],
    computed_plan: calculatePlanLocally({
      mode: 'scratch',
      budget_tier: 'starter',
      sunlight_hours_band: 'partial',
      plants: [
        { plant_id: 'coriander', count: 1 },
        { plant_id: 'mint', count: 1 },
        { plant_id: 'tulsi', count: 1 },
      ],
    }),
  },
  {
    id: 'existing_pots_summer_veggies',
    title: 'Existing-Pots Summer Veggie Refill',
    city_context: 'Chennai / Delhi South Terrace · 6+ hrs Full Sun (Own Pots)',
    mode: 'existing_pots',
    budget_tier: 'balanced',
    sunlight_hours_band: 'full',
    plants: [
      { plant_id: 'brinjal', count: 1 },
      { plant_id: 'okra', count: 2 },
    ],
    premixed_benchmark_inr: 2650,
    outcome_summary:
      'Refilled 3 old terrace pots (15×15 + two 12×12) using dry-twig bottom fill, saving ~25% soil and harvesting 18+ tender okra pods and 6 brinjals.',
    hiccup_and_fix: {
      day: 'Day 29',
      issue: 'Tiny green aphids spotted under brinjal leaves.',
      resolution:
        'Verified undersides during Sunday check, washed leaves with mild water jet, and misted 3 ml/L cold-pressed neem oil at dusk.',
    },
    timeline: [
      {
        day: 'Day 1',
        title: 'Unblocked old drain holes + 25% dry-twig base',
        detail:
          'Packed 4 inches of dry twigs and cardboard at the bottom of the 15×15 brinjal pot before adding the 40-30-30 blend.',
      },
      {
        day: 'Day 7',
        title: 'Direct-sowed pre-soaked okra seeds',
        detail:
          'Soaked okra seeds overnight in warm water; 2 seedlings per 12×12 pot sprouted in 5 days.',
      },
      {
        day: 'Day 48',
        title: 'Biweekly neem + vermicompost rhythm',
        detail:
          'Harvested okra pods every 2–3 days while tender so plants kept setting new flowers.',
      },
    ],
    computed_plan: calculatePlanLocally({
      mode: 'existing_pots',
      budget_tier: 'balanced',
      sunlight_hours_band: 'full',
      plants: [
        { plant_id: 'brinjal', count: 1 },
        { plant_id: 'okra', count: 2 },
      ],
    }),
  },
];
