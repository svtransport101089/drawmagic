import { CatalogTemplate, GalleryArtwork } from '../types/drawmagic';

export const KIDS_COLOURING_CATEGORIES = [
  'Animals',
  'Birds',
  'Flowers',
  'Fruits',
  'Vegetables',
  'Vehicles',
  'Cartoon-style original characters',
  'Alphabets',
  'Numbers',
  'Shapes',
  'Nature',
  'Festivals',
  'Educational colouring',
] as const;

export const TEMPLATE_CATEGORIES = [
  'Drawing templates',
  'Kids colouring pages',
  'Greeting cards',
  'Birthday designs',
  'Posters',
  'School projects',
  'Mandala patterns',
  'Educational worksheets',
] as const;

export const BUNDLED_COLOURING_PAGES: CatalogTemplate[] = [
  {
    id: 'kc_fox',
    title: 'Friendly Woodland Fox',
    category: 'Animals',
    kind: 'colouring',
    description: 'Closed-region woodland fox outline built for click-to-fill colouring.',
    width: 900,
    height: 700,
    accentColor: '#ea580c',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 700" width="900" height="700">
      <g fill="none" stroke="#111827" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M270 210 L220 95 L350 165 Z"/>
        <path d="M630 210 L680 95 L550 165 Z"/>
        <path d="M250 220 C240 160 660 160 650 220 C675 310 560 400 450 400 C340 400 225 310 250 220 Z"/>
        <path d="M255 275 Q355 290 450 398"/>
        <path d="M645 275 Q545 290 450 398"/>
        <ellipse cx="365" cy="255" rx="22" ry="26"/>
        <ellipse cx="535" cy="255" rx="22" ry="26"/>
        <ellipse cx="450" cy="365" rx="26" ry="18"/>
        <path d="M350 395 C300 470 300 580 340 615 L560 615 C600 580 600 470 550 395 Z"/>
        <ellipse cx="450" cy="515" rx="68" ry="85"/>
        <path d="M565 555 C690 565 760 470 725 385 C695 320 620 355 595 435 C580 485 570 520 565 555 Z"/>
        <path d="M680 365 Q700 420 724 435"/>
        <path d="M120 615 L780 615"/>
      </g>
    </svg>`,
  },
  {
    id: 'kc_bird',
    title: 'Garden Songbird on Branch',
    category: 'Birds',
    kind: 'colouring',
    description: 'Cheerful songbird perched on a leafy spring branch.',
    width: 900,
    height: 700,
    accentColor: '#0284c7',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 700" width="900" height="700">
      <g fill="none" stroke="#111827" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M120 490 Q450 450 780 510 L780 535 Q450 475 120 515 Z"/>
        <path d="M295 335 C295 220 425 180 490 245 C540 295 570 375 505 445 C425 500 295 440 295 335 Z"/>
        <circle cx="385" cy="255" r="78"/>
        <path d="M312 245 L245 270 L315 292 Z"/>
        <circle cx="362" cy="242" r="16"/>
        <path d="M395 330 C445 315 515 345 485 405 C445 430 390 390 395 330 Z"/>
        <path d="M530 375 L645 315 L635 375 L515 415 Z"/>
        <path d="M620 468 C645 410 705 405 720 460 C695 495 645 495 620 468 Z"/>
        <path d="M185 480 C150 425 185 375 235 415 C245 455 215 485 185 480 Z"/>
        <path d="M395 462 L390 482 M445 466 L440 486"/>
      </g>
    </svg>`,
  },
  {
    id: 'kc_flower',
    title: 'Sunlit Daisy Bouquet',
    category: 'Flowers',
    kind: 'colouring',
    description: 'Large crisp petals and vase shapes for easy colouring.',
    width: 900,
    height: 700,
    accentColor: '#db2777',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 700" width="900" height="700">
      <g fill="none" stroke="#111827" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="450" cy="210" r="46"/>
        <ellipse cx="450" cy="118" rx="28" ry="44"/>
        <ellipse cx="450" cy="302" rx="28" ry="44"/>
        <ellipse cx="358" cy="210" rx="44" ry="28"/>
        <ellipse cx="542" cy="210" rx="44" ry="28"/>
        <ellipse cx="385" cy="145" rx="34" ry="24" transform="rotate(45 385 145)"/>
        <ellipse cx="515" cy="145" rx="34" ry="24" transform="rotate(-45 515 145)"/>
        <ellipse cx="385" cy="275" rx="34" ry="24" transform="rotate(-45 385 275)"/>
        <ellipse cx="515" cy="275" rx="34" ry="24" transform="rotate(45 515 275)"/>
        <path d="M442 346 L442 440 M458 346 L458 440"/>
        <path d="M360 440 L540 440 L570 615 L330 615 Z"/>
        <path d="M348 495 L552 495 M338 555 L562 555"/>
        <path d="M442 390 C375 360 350 400 410 420 Z"/>
        <path d="M458 390 C525 360 550 400 490 420 Z"/>
      </g>
    </svg>`,
  },
  {
    id: 'kc_fruits',
    title: 'Orchard Apple & Pear Basket',
    category: 'Fruits',
    kind: 'colouring',
    description: 'Woven fruit basket with crisp apple, pear, and citrus slices.',
    width: 900,
    height: 700,
    accentColor: '#16a34a',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 700" width="900" height="700">
      <g fill="none" stroke="#111827" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M230 390 L670 390 L610 595 L290 595 Z"/>
        <rect x="210" y="355" width="480" height="35" rx="14"/>
        <path d="M250 455 L650 455 M270 525 L630 525"/>
        <path d="M350 390 L370 595 M450 390 L450 595 M550 390 L530 595"/>
        <path d="M295 355 C265 245 365 215 390 250 C415 215 510 245 480 355 Z"/>
        <path d="M390 250 L395 190"/>
        <path d="M395 215 C430 185 455 210 420 232 Z"/>
        <path d="M495 355 C485 275 535 235 545 190 C555 150 595 150 605 190 C615 235 665 275 645 355 Z"/>
        <circle cx="290" cy="240" r="56"/>
      </g>
    </svg>`,
  },
  {
    id: 'kc_vegetables',
    title: 'Garden Carrot & Tomato Patch',
    category: 'Vegetables',
    kind: 'colouring',
    description: 'Healthy garden vegetables ready for vibrant green and orange fills.',
    width: 900,
    height: 700,
    accentColor: '#f97316',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 700" width="900" height="700">
      <g fill="none" stroke="#111827" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M260 270 C340 240 410 310 340 570 C280 570 210 330 260 270 Z"/>
        <path d="M300 255 C270 175 310 140 325 215 C345 130 395 160 355 245 Z"/>
        <circle cx="575" cy="435" r="125"/>
        <path d="M575 310 L545 270 L575 290 L605 265 L590 310 Z"/>
        <path d="M120 570 L780 570"/>
      </g>
    </svg>`,
  },
  {
    id: 'kc_vehicle',
    title: 'Express Steam Locomotive',
    category: 'Vehicles',
    kind: 'colouring',
    description: 'Classic locomotive with big geometric wheels and puffing steam.',
    width: 900,
    height: 700,
    accentColor: '#2563eb',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 700" width="900" height="700">
      <g fill="none" stroke="#111827" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
        <rect x="190" y="230" width="180" height="210" rx="12"/>
        <rect x="225" y="265" width="110" height="80" rx="8"/>
        <rect x="370" y="300" width="290" height="140" rx="16"/>
        <rect x="550" y="195" width="60" height="105"/>
        <path d="M535 195 L625 195 L615 170 L545 170 Z"/>
        <path d="M660 440 L725 440 L660 365 Z"/>
        <circle cx="280" cy="485" r="68"/>
        <circle cx="280" cy="485" r="24"/>
        <circle cx="445" cy="495" r="56"/>
        <circle cx="585" cy="495" r="56"/>
        <circle cx="585" cy="115" r="36"/>
        <circle cx="655" cy="85" r="46"/>
        <path d="M120 552 L780 552"/>
      </g>
    </svg>`,
  },
  {
    id: 'kc_character',
    title: 'Pip the Stargazer Robot',
    category: 'Cartoon-style original characters',
    kind: 'colouring',
    description: 'Original DrawMagic character holding a glowing star lantern.',
    width: 900,
    height: 700,
    accentColor: '#7c3aed',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 700" width="900" height="700">
      <g fill="none" stroke="#111827" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
        <line x1="450" y1="140" x2="450" y2="95"/>
        <circle cx="450" cy="78" r="20"/>
        <rect x="335" y="140" width="230" height="150" rx="34"/>
        <circle cx="400" cy="205" r="24"/>
        <circle cx="500" cy="205" r="24"/>
        <path d="M400 250 Q450 280 500 250"/>
        <rect x="355" y="305" width="190" height="195" rx="24"/>
        <rect x="395" y="345" width="110" height="75" rx="12"/>
        <path d="M355 340 L265 405 L285 435 L355 385"/>
        <path d="M545 340 L635 405 L615 435 L545 385"/>
        <rect x="385" y="500" width="46" height="95" rx="12"/>
        <rect x="469" y="500" width="46" height="95" rx="12"/>
        <polygon points="650,240 668,285 715,285 678,315 692,360 650,332 608,360 622,315 585,285 632,285"/>
      </g>
    </svg>`,
  },
  {
    id: 'kc_alphabet',
    title: 'Letter A — Apple & Rocket',
    category: 'Alphabets',
    kind: 'colouring',
    description: 'Bold block Letter A paired with an orchard apple to colour.',
    width: 900,
    height: 700,
    accentColor: '#dc2626',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 700" width="900" height="700">
      <g fill="none" stroke="#111827" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M160 560 L290 140 L370 140 L500 560 L425 560 L395 455 L265 455 L235 560 Z"/>
        <polygon points="285,390 375,390 330,235"/>
        <path d="M555 350 C520 260 610 230 635 265 C660 230 750 260 715 350 C705 460 665 520 635 505 C605 520 565 460 555 350 Z"/>
        <path d="M635 265 L645 205"/>
        <path d="M645 225 C685 190 715 215 675 245 Z"/>
      </g>
    </svg>`,
  },
  {
    id: 'kc_numbers',
    title: 'Counting 1 · 2 · 3 Stars',
    category: 'Numbers',
    kind: 'colouring',
    description: 'Large bubble numbers 1, 2, and 3 with matching star tokens.',
    width: 900,
    height: 700,
    accentColor: '#eab308',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 700" width="900" height="700">
      <g fill="none" stroke="#111827" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M170 210 L230 160 L230 420 L275 420 L275 465 L155 465 L155 420 L185 420 L185 245 L155 265 Z"/>
        <path d="M360 220 C360 155 495 155 495 235 C495 305 405 345 395 415 L500 415 L500 465 L345 465 C345 360 445 295 445 235 C445 200 405 200 405 235 Z"/>
        <path d="M590 210 C605 160 725 160 725 225 C725 265 695 290 665 300 C705 310 735 345 735 395 C735 470 595 475 585 410 L635 400 C645 430 685 430 685 390 C685 350 645 335 620 335 L620 285 C655 285 675 265 675 235 C675 205 635 205 630 225 Z"/>
        <polygon points="215,525 228,555 260,555 235,575 245,605 215,585 185,605 195,575 170,555 202,555"/>
        <polygon points="425,525 438,555 470,555 445,575 455,605 425,585 395,605 405,575 380,555 412,555"/>
        <polygon points="660,525 673,555 705,555 680,575 690,605 660,585 630,605 640,575 615,555 647,555"/>
      </g>
    </svg>`,
  },
  {
    id: 'kc_shapes',
    title: 'Geometric Castle & Rocket',
    category: 'Shapes',
    kind: 'colouring',
    description: 'Triangles, squares, circles, and arches combined into a storybook castle.',
    width: 900,
    height: 700,
    accentColor: '#0d9488',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 700" width="900" height="700">
      <g fill="none" stroke="#111827" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
        <rect x="200" y="280" width="120" height="290"/>
        <polygon points="180,280 260,150 340,280"/>
        <rect x="580" y="280" width="120" height="290"/>
        <polygon points="560,280 640,150 720,280"/>
        <rect x="320" y="340" width="260" height="230"/>
        <rect x="395" y="190" width="110" height="150"/>
        <polygon points="375,190 450,85 525,190"/>
        <path d="M405 570 L405 475 C405 435 495 435 495 475 L495 570 Z"/>
        <circle cx="260" cy="365" r="28"/>
        <circle cx="640" cy="365" r="28"/>
        <circle cx="450" cy="260" r="26"/>
      </g>
    </svg>`,
  },
  {
    id: 'kc_nature',
    title: 'Alpine Lake & Pine Valley',
    category: 'Nature',
    kind: 'colouring',
    description: 'Bold mountain peaks, sunbeams, and evergreen trees.',
    width: 900,
    height: 700,
    accentColor: '#059669',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 700" width="900" height="700">
      <g fill="none" stroke="#111827" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="670" cy="175" r="65"/>
        <path d="M120 470 L320 210 L515 470 Z"/>
        <path d="M395 470 L565 250 L775 470 Z"/>
        <path d="M250 300 L320 325 L385 295"/>
        <path d="M120 470 L780 470"/>
        <polygon points="180,585 230,455 280,585"/>
        <polygon points="710,585 755,465 800,585"/>
        <path d="M340 470 C395 520 510 530 560 615"/>
      </g>
    </svg>`,
  },
  {
    id: 'kc_festivals',
    title: 'Celebration Lantern & Diya',
    category: 'Festivals',
    kind: 'colouring',
    description: 'Traditional festive diya lamp and hanging celebration lantern.',
    width: 900,
    height: 700,
    accentColor: '#d97706',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 700" width="900" height="700">
      <g fill="none" stroke="#111827" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M450 225 C485 275 485 335 450 355 C415 335 415 275 450 225 Z"/>
        <path d="M235 385 C270 545 630 545 665 385 Q450 435 235 385 Z"/>
        <path d="M250 420 Q450 475 650 420"/>
        <path d="M315 495 L585 495 L560 545 L340 545 Z"/>
        <circle cx="220" cy="210" r="55"/>
        <circle cx="680" cy="210" r="55"/>
        <line x1="220" y1="90" x2="220" y2="155"/>
        <line x1="680" y1="90" x2="680" y2="155"/>
      </g>
    </svg>`,
  },
  {
    id: 'kc_educational',
    title: 'Solar System Orbits',
    category: 'Educational colouring',
    kind: 'colouring',
    description: 'Sun and orbiting planets with crisp orbital rings for classroom learning.',
    width: 900,
    height: 700,
    accentColor: '#4f46e5',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 700" width="900" height="700">
      <g fill="none" stroke="#111827" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="450" cy="350" r="72"/>
        <circle cx="450" cy="350" r="145" stroke-dasharray="10 10"/>
        <circle cx="450" cy="350" r="225" stroke-dasharray="10 10"/>
        <circle cx="450" cy="350" r="305" stroke-dasharray="10 10"/>
        <circle cx="570" cy="270" r="26" fill="#ffffff"/>
        <circle cx="250" cy="250" r="38" fill="#ffffff"/>
        <circle cx="660" cy="520" r="46" fill="#ffffff"/>
        <ellipse cx="660" cy="520" rx="78" ry="20" transform="rotate(-22 660 520)"/>
      </g>
    </svg>`,
  },
];

export const BUNDLED_TEMPLATES: CatalogTemplate[] = [
  {
    id: 'tpl_mandala_raster',
    title: 'Symmetrical Botanical Mandala',
    category: 'Mandala patterns',
    kind: 'drawing',
    description: 'High-contrast archival mandala ready for colouring or ink layering.',
    width: 1000,
    height: 1000,
    imageUrl: '/src/assets/images/template_mandala_art_1797242186723.jpg',
    accentColor: '#4f46e5',
  },
  {
    id: 'tpl_perspective_grid',
    title: 'Architectural Perspective Grid',
    category: 'Drawing templates',
    kind: 'drawing',
    description: 'Two-point perspective horizon guides for product and interior sketches.',
    width: 1200,
    height: 800,
    accentColor: '#2563eb',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
      <g stroke="#94a3b8" stroke-width="2" fill="none">
        <line x1="0" y1="400" x2="1200" y2="400" stroke="#475569" stroke-width="3"/>
        <line x1="120" y1="400" x2="1200" y2="80"/>
        <line x1="120" y1="400" x2="1200" y2="240"/>
        <line x1="120" y1="400" x2="1200" y2="560"/>
        <line x1="120" y1="400" x2="1200" y2="720"/>
        <line x1="1080" y1="400" x2="0" y2="80"/>
        <line x1="1080" y1="400" x2="0" y2="240"/>
        <line x1="1080" y1="400" x2="0" y2="560"/>
        <line x1="1080" y1="400" x2="0" y2="720"/>
        <line x1="600" y1="60" x2="600" y2="740" stroke-dasharray="8 8"/>
      </g>
    </svg>`,
  },
  {
    id: 'tpl_greeting_card',
    title: 'Botanical Thank You Card',
    category: 'Greeting cards',
    kind: 'drawing',
    description: 'Foldable botanical border frame with space for custom lettering.',
    width: 1000,
    height: 750,
    accentColor: '#059669',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 750" width="1000" height="750">
      <g fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round">
        <rect x="55" y="55" width="890" height="640" rx="20"/>
        <rect x="75" y="75" width="850" height="600" rx="12" stroke-dasharray="10 8"/>
        <circle cx="150" cy="150" r="35"/>
        <circle cx="850" cy="150" r="35"/>
        <circle cx="150" cy="600" r="35"/>
        <circle cx="850" cy="600" r="35"/>
      </g>
    </svg>`,
  },
  {
    id: 'tpl_birthday_card',
    title: 'Festive Birthday Banner Card',
    category: 'Birthday designs',
    kind: 'drawing',
    description: 'Festive bunting, layered birthday cake, and celebration badge.',
    width: 1000,
    height: 750,
    accentColor: '#e11d48',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 750" width="1000" height="750">
      <g fill="none" stroke="#111827" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M90 120 Q500 210 910 120"/>
        <polygon points="180,145 220,225 255,155"/>
        <polygon points="340,165 375,245 415,170"/>
        <polygon points="585,170 625,245 660,165"/>
        <polygon points="745,155 780,225 820,145"/>
        <rect x="330" y="450" width="340" height="150" rx="14"/>
        <rect x="380" y="350" width="240" height="100" rx="12"/>
        <line x1="450" y1="290" x2="450" y2="350"/>
        <line x1="500" y1="275" x2="500" y2="350"/>
        <line x1="550" y1="290" x2="550" y2="350"/>
      </g>
    </svg>`,
  },
  {
    id: 'tpl_science_poster',
    title: 'Classroom Science Poster Grid',
    category: 'Posters',
    kind: 'drawing',
    description: 'Structured poster frame with header banner and 3 illustration panels.',
    width: 900,
    height: 1200,
    accentColor: '#0284c7',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1200" width="900" height="1200">
      <g fill="none" stroke="#334155" stroke-width="4">
        <rect x="50" y="50" width="800" height="1100" rx="16"/>
        <rect x="90" y="95" width="720" height="150" rx="12"/>
        <rect x="90" y="285" width="340" height="360" rx="12"/>
        <rect x="470" y="285" width="340" height="360" rx="12"/>
        <rect x="90" y="685" width="720" height="410" rx="12"/>
      </g>
    </svg>`,
  },
  {
    id: 'tpl_school_diagram',
    title: 'Plant Lifecycle School Project',
    category: 'School projects',
    kind: 'drawing',
    description: 'Four-stage circular diagram template for science assignments.',
    width: 1000,
    height: 800,
    accentColor: '#16a34a',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 800" width="1000" height="800">
      <g fill="none" stroke="#1e293b" stroke-width="5">
        <circle cx="500" cy="180" r="95"/>
        <circle cx="770" cy="400" r="95"/>
        <circle cx="500" cy="620" r="95"/>
        <circle cx="230" cy="400" r="95"/>
        <path d="M605 210 Q710 250 740 300" stroke-dasharray="8 6"/>
        <path d="M740 500 Q710 560 605 595" stroke-dasharray="8 6"/>
        <path d="M395 595 Q290 560 260 500" stroke-dasharray="8 6"/>
        <path d="M260 300 Q290 245 395 210" stroke-dasharray="8 6"/>
      </g>
    </svg>`,
  },
  {
    id: 'tpl_fraction_worksheet',
    title: 'Fraction Circles Worksheet',
    category: 'Educational worksheets',
    kind: 'drawing',
    description: 'Halves, thirds, quarters, and sixths circles for visual math colouring.',
    width: 1000,
    height: 800,
    accentColor: '#7c3aed',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 800" width="1000" height="800">
      <g fill="none" stroke="#111827" stroke-width="5">
        <circle cx="260" cy="230" r="120"/>
        <line x1="260" y1="110" x2="260" y2="350"/>
        <circle cx="740" cy="230" r="120"/>
        <line x1="740" y1="110" x2="740" y2="350"/>
        <line x1="620" y1="230" x2="860" y2="230"/>
        <circle cx="260" cy="560" r="120"/>
        <line x1="260" y1="560" x2="260" y2="440"/>
        <line x1="260" y1="560" x2="364" y2="620"/>
        <line x1="260" y1="560" x2="156" y2="620"/>
        <circle cx="740" cy="560" r="120"/>
        <line x1="740" y1="440" x2="740" y2="680"/>
        <line x1="636" y1="500" x2="844" y2="620"/>
        <line x1="636" y1="620" x2="844" y2="500"/>
      </g>
    </svg>`,
  },
  ...BUNDLED_COLOURING_PAGES.slice(0, 4).map((c) => ({
    ...c,
    category: 'Kids colouring pages',
  })),
];

export const BUNDLED_GALLERY_ARTWORKS: GalleryArtwork[] = [
  {
    id: 'gal_alpine_meadows',
    title: 'Sunlit Alpine Meadows',
    artist: 'DrawMagic Studio Collection',
    category: 'Landscape',
    description: 'Layered mountain ridges and meadow paths rendered with soft brush gradients.',
    imageUrl: '/src/assets/images/gallery_landscape_art_1797242186227.jpg',
    dimensions: '1200 × 900',
  },
  {
    id: 'gal_botanical_study',
    title: 'Wildflower & Citrus Study',
    artist: 'DrawMagic Studio Collection',
    category: 'Botanical',
    description: 'Botanical gouache study featuring eucalyptus, poppies, and citrus slices.',
    imageUrl: '/src/assets/images/gallery_botanical_art_1797242189080.jpg',
    dimensions: '1200 × 900',
  },
  {
    id: 'gal_studio_desk',
    title: 'Botanical Composition Tablet',
    artist: 'DrawMagic Studio Collection',
    category: 'Illustration',
    description: 'Multi-layered foliage composition built in the DrawMagic studio workspace.',
    imageUrl: '/src/assets/images/hero_studio_showcase_1797242187926.jpg',
    dimensions: '1600 × 900',
  },
  {
    id: 'gal_kids_jungle',
    title: 'Jungle Friends Colouring Table',
    artist: 'DrawMagic Kids Pack',
    category: 'Kids Colouring',
    description: 'Bright animal colouring pages finished with vibrant palette fills.',
    imageUrl: '/src/assets/images/kids_colouring_preview_1797242187905.jpg',
    dimensions: '1200 × 900',
  },
  {
    id: 'gal_mandala_ink',
    title: 'Archival Botanical Mandala',
    artist: 'DrawMagic Patterns',
    category: 'Mandala',
    description: 'Symmetrical fine-line mandala pattern ready for print or digital fill.',
    imageUrl: '/src/assets/images/template_mandala_art_1797242186723.jpg',
    dimensions: '1000 × 1000',
  },
  {
    id: 'gal_coastal_lighthouse',
    title: 'Coastal Lighthouse Morning',
    artist: 'DrawMagic Vector Showcase',
    category: 'Landscape',
    description: 'Clean geometric coastal study created using DrawMagic shape and brush tools.',
    dimensions: '1000 × 750',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 750" width="1000" height="750">
      <rect width="1000" height="750" fill="#e0f2fe"/>
      <circle cx="760" cy="180" r="78" fill="#fde047"/>
      <path d="M0 520 Q250 480 500 520 T1000 520 L1000 750 L0 750 Z" fill="#0284c7"/>
      <path d="M0 585 Q280 555 550 585 T1000 585 L1000 750 L0 750 Z" fill="#0369a1"/>
      <polygon points="150,550 390,550 430,750 110,750" fill="#475569"/>
      <polygon points="245,550 325,550 305,230 265,230" fill="#f8fafc" stroke="#1e293b" stroke-width="5"/>
      <rect x="255" y="185" width="60" height="45" fill="#fbbf24" stroke="#1e293b" stroke-width="5"/>
      <polygon points="245,185 285,140 325,185" fill="#dc2626" stroke="#1e293b" stroke-width="5"/>
      <polygon points="315,205 900,120 900,290" fill="#fef08a" opacity="0.45"/>
    </svg>`,
  },
];
