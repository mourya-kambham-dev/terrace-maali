/** Curated botanical visuals & page hero imagery matching the landing page aesthetic. */

export const PAGE_HERO_IMAGES = {
  planner:
    'https://images.unsplash.com/photo-1775681150219-b3d45dcd03f2?auto=format&fit=crop&w=1100&q=72&fm=webp',
  examples:
    'https://images.unsplash.com/photo-1752917680382-3ac274d84103?auto=format&fit=crop&w=1100&q=72&fm=webp',
  care:
    'https://images.unsplash.com/photo-1562778380-180f296dd897?auto=format&fit=crop&w=1100&q=72&fm=webp',
  basics:
    'https://images.unsplash.com/photo-1701270631125-a17435ed3976?auto=format&fit=crop&w=1100&q=72&fm=webp',
  checklist:
    'https://images.unsplash.com/photo-1635184494625-f2f8c8c0c9e7?auto=format&fit=crop&w=1100&q=72&fm=webp',
  saved:
    'https://images.unsplash.com/photo-1774979163719-26b41c6c8c05?auto=format&fit=crop&w=1100&q=72&fm=webp',
} as const;

export interface PlantVisualMeta {
  photoUrl: string;
  accentBg: string;
  categoryLabel: string;
}

export const PLANT_VISUALS: Record<string, PlantVisualMeta> = {
  tomato: {
    photoUrl:
      'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=700&q=80',
    accentBg: 'from-[#AE3721]/25 to-[#134540]/30',
    categoryLabel: 'Fruiting Crop',
  },
  coriander: {
    photoUrl:
      'https://images.unsplash.com/photo-1588879460618-9249e7d947d1?auto=format&fit=crop&w=700&q=80',
    accentBg: 'from-[#134540]/25 to-[#2B4644]/30',
    categoryLabel: 'Kitchen Herb',
  },
  chilli: {
    photoUrl:
      'https://images.unsplash.com/photo-1754994701837-83376fb06c42?auto=format&fit=crop&w=700&q=80',
    accentBg: 'from-[#134540]/25 to-[#8C2C1A]/25',
    categoryLabel: 'Fruiting Crop',
  },
  spinach: {
    photoUrl:
      'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=700&q=80',
    accentBg: 'from-[#134540]/30 to-[#0E1B1A]/35',
    categoryLabel: 'Leafy Green',
  },
  mint: {
    photoUrl:
      'https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?auto=format&fit=crop&w=700&q=80',
    accentBg: 'from-[#478F8A]/25 to-[#134540]/30',
    categoryLabel: 'Perennial Herb',
  },
  brinjal: {
    photoUrl:
      'https://images.unsplash.com/photo-1613881553903-4543f5f2cac9?auto=format&fit=crop&w=700&q=80',
    accentBg: 'from-[#4E2A5A]/25 to-[#134540]/25',
    categoryLabel: 'Fruiting Crop',
  },
  okra: {
    photoUrl:
      'https://images.unsplash.com/photo-1425543103986-22abb7d7e8d2?auto=format&fit=crop&w=700&q=80',
    accentBg: 'from-[#2E5C38]/25 to-[#134540]/25',
    categoryLabel: 'Summer Crop',
  },
  fenugreek: {
    photoUrl:
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=80',
    accentBg: 'from-[#2E5C38]/25 to-[#0E322F]/30',
    categoryLabel: 'Fast Leafy',
  },
  radish: {
    photoUrl:
      'https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?auto=format&fit=crop&w=700&q=80',
    accentBg: 'from-[#AE3721]/20 to-[#134540]/25',
    categoryLabel: 'Root Crop',
  },
  marigold: {
    photoUrl:
      'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=700&q=80',
    accentBg: 'from-[#E5A000]/25 to-[#AE3721]/20',
    categoryLabel: 'Pollinator',
  },
  tulsi: {
    photoUrl:
      'https://images.unsplash.com/photo-1618375569909-3c8616cf7733?auto=format&fit=crop&w=700&q=80',
    accentBg: 'from-[#134540]/25 to-[#0E1B1A]/30',
    categoryLabel: 'Perennial Herb',
  },
  curry_leaf: {
    photoUrl:
      'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=700&q=80',
    accentBg: 'from-[#134540]/30 to-[#2B4644]/30',
    categoryLabel: 'Perennial Tree',
  },
  bottle_gourd: {
    photoUrl:
      'https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=700&q=80',
    accentBg: 'from-[#2E5C38]/25 to-[#134540]/30',
    categoryLabel: 'Trellis Climber',
  },
  cherry_tomato: {
    photoUrl:
      'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=700&q=80',
    accentBg: 'from-[#C8432B]/25 to-[#134540]/25',
    categoryLabel: 'Fruiting Crop',
  },
  lemongrass: {
    photoUrl:
      'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=700&q=80',
    accentBg: 'from-[#478F8A]/25 to-[#134540]/25',
    categoryLabel: 'Aromatic Herb',
  },
  sweet_basil: {
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Ocimum_basilicum_8zz.jpg/330px-Ocimum_basilicum_8zz.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail',
    accentBg: 'from-[#134540]/25 to-[#2E5C38]/25',
    categoryLabel: 'Kitchen Herb',
  },
  cucumber: {
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/ARS_cucumber.jpg/330px-ARS_cucumber.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail',
    accentBg: 'from-[#2E5C38]/25 to-[#134540]/30',
    categoryLabel: 'Trellis Climber',
  },
  bitter_gourd: {
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c1/Momordica_charantia_charantia_-_amantedarmanin_-_133139850.jpeg/330px-Momordica_charantia_charantia_-_amantedarmanin_-_133139850.jpeg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail',
    accentBg: 'from-[#2E5C38]/25 to-[#0E322F]/30',
    categoryLabel: 'Trellis Climber',
  },
  ridge_gourd: {
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Luffa_acutangula_Chinese_okra.jpg/330px-Luffa_acutangula_Chinese_okra.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail',
    accentBg: 'from-[#2E5C38]/25 to-[#134540]/30',
    categoryLabel: 'Trellis Climber',
  },
  french_beans: {
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Snijboon_peulen_Phaseolus_vulgaris.jpg/330px-Snijboon_peulen_Phaseolus_vulgaris.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail',
    accentBg: 'from-[#134540]/25 to-[#2E5C38]/25',
    categoryLabel: 'Pod Crop',
  },
  carrot: {
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Daucus_carota_Aberystwyth_2024_Far.jpg/330px-Daucus_carota_Aberystwyth_2024_Far.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail',
    accentBg: 'from-[#E5A000]/20 to-[#AE3721]/20',
    categoryLabel: 'Root Crop',
  },
  beetroot: {
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Detroitdarkredbeets.png/330px-Detroitdarkredbeets.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail',
    accentBg: 'from-[#4E2A5A]/25 to-[#8C2C1A]/25',
    categoryLabel: 'Root Crop',
  },
  amaranthus: {
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Amaranthus_tricolor_in_a_flower_bed_near_Notre-Dame_cathedral_in_Paris3.jpg/330px-Amaranthus_tricolor_in_a_flower_bed_near_Notre-Dame_cathedral_in_Paris3.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail',
    accentBg: 'from-[#8C2C1A]/25 to-[#2E5C38]/25',
    categoryLabel: 'Leafy Green',
  },
  spring_onion: {
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Welsh_onion.jpg/330px-Welsh_onion.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail',
    accentBg: 'from-[#134540]/25 to-[#478F8A]/25',
    categoryLabel: 'Kitchen Herb',
  },
  strawberry: {
    photoUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Garden_strawberry_%28Fragaria_%C3%97_ananassa%29_single2.jpg/330px-Garden_strawberry_%28Fragaria_%C3%97_ananassa%29_single2.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail',
    accentBg: 'from-[#C8432B]/25 to-[#134540]/25',
    categoryLabel: 'Terrace Berry',
  },
};
