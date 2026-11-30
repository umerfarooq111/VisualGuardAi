/**
 * VisualGuard AI — Mock & Evaluation Data
 * 
 * Provides realistic sample media, detection coordinates, and simulated
 * processing records for demonstration and FYP evaluation.
 * 
 * Target Classes:
 *  - Human Faces (entity_type: 'face')
 *  - Vehicle License Plates (entity_type: 'license_plate')
 */

/**
 * High-resolution SVG data URL representing a realistic surveillance street intersection
 * with pedestrian crosswalk, vehicles, and distinct target regions for faces and plates.
 */
export const SAMPLE_STREET_IMAGE_DATA_URL = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#475569"/>
      <stop offset="100%" stop-color="#94a3b8"/>
    </linearGradient>
    <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#334155"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
    <linearGradient id="carBody" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#2563eb"/>
      <stop offset="100%" stop-color="#1d4ed8"/>
    </linearGradient>
    <linearGradient id="suvBody" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#dc2626"/>
      <stop offset="100%" stop-color="#991b1b"/>
    </linearGradient>
    <pattern id="brick" width="20" height="10" patternUnits="userSpaceOnUse">
      <rect width="20" height="10" fill="#64748b"/>
      <path d="M 0 10 L 20 10 M 10 0 L 10 10" stroke="#475569" stroke-width="1"/>
    </pattern>
  </defs>

  <!-- Sky & City Horizon -->
  <rect width="1280" height="400" fill="url(#sky)"/>
  
  <!-- Buildings Background -->
  <rect x="40" y="100" width="180" height="300" fill="#475569" opacity="0.8"/>
  <rect x="240" y="60" width="220" height="340" fill="#334155" opacity="0.9"/>
  <rect x="480" y="120" width="160" height="280" fill="#475569" opacity="0.7"/>
  <rect x="660" y="80" width="200" height="320" fill="#1e293b" opacity="0.85"/>
  <rect x="880" y="140" width="220" height="260" fill="#334155" opacity="0.8"/>
  <rect x="1120" y="110" width="160" height="290" fill="#475569" opacity="0.75"/>

  <!-- Building Windows -->
  <g fill="#fef08a" opacity="0.4">
    <rect x="260" y="90" width="16" height="20"/>
    <rect x="290" y="90" width="16" height="20"/>
    <rect x="320" y="90" width="16" height="20"/>
    <rect x="260" y="130" width="16" height="20"/>
    <rect x="290" y="130" width="16" height="20"/>
    <rect x="320" y="130" width="16" height="20"/>
    <rect x="690" y="110" width="18" height="22"/>
    <rect x="730" y="110" width="18" height="22"/>
    <rect x="770" y="110" width="18" height="22"/>
  </g>

  <!-- CCTV Camera Watermark & HUD -->
  <text x="50" y="45" font-family="monospace" font-size="16" fill="#10b981" font-weight="bold">CAM-04 [URBAN INTERSECTION N-WEST] • 1080p 30FPS • LIVE FEED</text>
  <circle cx="34" cy="40" r="6" fill="#ef4444"/>

  <!-- Sidewalk & Crosswalk -->
  <rect x="0" y="380" width="1280" height="60" fill="url(#brick)"/>
  <rect x="0" y="440" width="1280" height="280" fill="url(#road)"/>

  <!-- Crosswalk Zebra Stripes -->
  <g fill="#f8fafc" opacity="0.85">
    <rect x="100" y="460" width="50" height="220" transform="skewX(-20)"/>
    <rect x="200" y="460" width="50" height="220" transform="skewX(-20)"/>
    <rect x="300" y="460" width="50" height="220" transform="skewX(-20)"/>
    <rect x="400" y="460" width="50" height="220" transform="skewX(-20)"/>
  </g>

  <!-- Road Dividing Yellow Lines -->
  <line x1="600" y1="580" x2="1280" y2="580" stroke="#eab308" stroke-width="4" stroke-dasharray="30 20"/>

  <!-- ================= PEDESTRIAN #1 (Face at approx x: 26%, y: 22%) ================= -->
  <g id="pedestrian-1">
    <!-- Body & Coat -->
    <rect x="315" y="270" width="80" height="180" rx="10" fill="#0f172a"/>
    <!-- Head / Face Region -->
    <ellipse cx="355" cy="225" rx="36" ry="46" fill="#fed7aa"/>
    <!-- Hair -->
    <path d="M 320 220 C 320 180, 390 180, 390 220 Z" fill="#451a03"/>
    <!-- Eyes, Nose, Mouth (visual facial features) -->
    <circle cx="342" cy="220" r="4" fill="#0f172a"/>
    <circle cx="368" cy="220" r="4" fill="#0f172a"/>
    <path d="M 355 224 L 355 234 L 358 234" stroke="#d97706" stroke-width="2" fill="none"/>
    <path d="M 345 245 Q 355 252 365 245" stroke="#991b1b" stroke-width="2.5" fill="none"/>
    <!-- Legs -->
    <rect x="325" y="450" width="22" height="110" fill="#1e293b"/>
    <rect x="365" y="450" width="22" height="110" fill="#1e293b"/>
  </g>

  <!-- ================= PEDESTRIAN #2 (Face at approx x: 58%, y: 24%) ================= -->
  <g id="pedestrian-2">
    <!-- Body -->
    <rect x="715" y="290" width="70" height="160" rx="8" fill="#047857"/>
    <!-- Head / Face Region -->
    <ellipse cx="750" cy="245" rx="34" ry="42" fill="#fde68a"/>
    <!-- Hair -->
    <path d="M 720 235 C 720 195, 780 195, 780 235 Z" fill="#172554"/>
    <!-- Facial Features -->
    <circle cx="738" cy="242" r="3.5" fill="#0f172a"/>
    <circle cx="762" cy="242" r="3.5" fill="#0f172a"/>
    <path d="M 750 245 L 750 252" stroke="#b45309" stroke-width="2" fill="none"/>
    <path d="M 742 260 Q 750 266 758 260" stroke="#b91c1c" stroke-width="2" fill="none"/>
    <!-- Legs -->
    <rect x="725" y="450" width="20" height="100" fill="#334155"/>
    <rect x="760" y="450" width="20" height="100" fill="#334155"/>
  </g>

  <!-- ================= VEHICLE #1 (Blue Sedan) & License Plate #1 ================= -->
  <g id="sedan-vehicle">
    <!-- Sedan Body -->
    <path d="M 460 550 L 510 490 L 680 490 L 720 550 L 740 590 L 440 590 Z" fill="url(#carBody)"/>
    <!-- Windows -->
    <path d="M 515 495 L 590 495 L 590 540 L 485 540 Z" fill="#93c5fd" opacity="0.8"/>
    <path d="M 600 495 L 675 495 L 705 540 L 600 540 Z" fill="#93c5fd" opacity="0.8"/>
    <!-- Tail/Head Lights -->
    <rect x="445" y="555" width="20" height="16" rx="4" fill="#ef4444"/>
    <rect x="715" y="555" width="20" height="16" rx="4" fill="#fef08a"/>
    <!-- Wheels -->
    <circle cx="490" cy="590" r="26" fill="#0f172a"/>
    <circle cx="490" cy="590" r="14" fill="#94a3b8"/>
    <circle cx="680" cy="590" r="26" fill="#0f172a"/>
    <circle cx="680" cy="590" r="14" fill="#94a3b8"/>

    <!-- License Plate #1 (at approx x: 41%, y: 62% of 1280x720) -->
    <!-- Center plate between wheels -->
    <g id="plate-1">
      <rect x="540" y="565" width="100" height="34" rx="4" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <rect x="543" y="568" width="16" height="28" fill="#1d4ed8"/>
      <text x="546" y="586" font-family="sans-serif" font-size="10" fill="#ffffff" font-weight="bold">PK</text>
      <text x="566" y="588" font-family="monospace" font-size="18" fill="#0f172a" font-weight="bold" letter-spacing="2">ABC-784</text>
    </g>
  </g>

  <!-- ================= VEHICLE #2 (Red SUV) & License Plate #2 ================= -->
  <g id="suv-vehicle">
    <!-- SUV Body -->
    <path d="M 880 520 L 920 450 L 1120 450 L 1180 520 L 1200 580 L 860 580 Z" fill="url(#suvBody)"/>
    <!-- Windows -->
    <path d="M 925 455 L 1010 455 L 1010 510 L 895 510 Z" fill="#fca5a5" opacity="0.6"/>
    <path d="M 1020 455 L 1115 455 L 1155 510 L 1020 510 Z" fill="#fca5a5" opacity="0.6"/>
    <!-- Wheels -->
    <circle cx="910" cy="580" r="30" fill="#0f172a"/>
    <circle cx="910" cy="580" r="16" fill="#94a3b8"/>
    <circle cx="1140" cy="580" r="30" fill="#0f172a"/>
    <circle cx="1140" cy="580" r="16" fill="#94a3b8"/>

    <!-- License Plate #2 (at approx x: 74%, y: 55% of 1280x720) -->
    <g id="plate-2">
      <rect x="980" y="545" width="105" height="36" rx="4" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <rect x="983" y="548" width="16" height="30" fill="#15803d"/>
      <text x="986" y="566" font-family="sans-serif" font-size="10" fill="#ffffff" font-weight="bold">ICT</text>
      <text x="1006" y="570" font-family="monospace" font-size="19" fill="#0f172a" font-weight="bold" letter-spacing="2">LEA-901</text>
    </g>
  </g>

  <!-- Surveillance Grid Overlay (Subtle) -->
  <g stroke="#38bdf8" stroke-width="0.5" opacity="0.2">
    <line x1="0" y1="240" x2="1280" y2="240"/>
    <line x1="0" y1="480" x2="1280" y2="480"/>
    <line x1="426" y1="0" x2="426" y2="720"/>
    <line x1="852" y1="0" x2="852" y2="720"/>
  </g>
</svg>
`)}`;

/**
 * Pre-defined evaluation entities matching the coordinates of the Street Scene
 * in normalized percentages (0 - 100%) for seamless responsiveness across any screen size.
 */
export const SAMPLE_STREET_ENTITIES = [
  {
    entity_id: 101,
    entity_type: 'face',
    label: 'Pedestrian Face #1',
    confidence: 0.962,
    tracking_id: 'TRK-F01',
    // Normalized percentage coords relative to 1280x720:
    // cx: 355 (27.7%), cy: 225 (31.25%), rx: 36, ry: 46 -> x: 24.5%, y: 24.5%, w: 6.5%, h: 13.5%
    bbox: {
      x: 24.2,
      y: 24.0,
      width: 6.8,
      height: 14.0,
      // pixel equivalents for 1280x720 reference:
      pixel_x: 310,
      pixel_y: 173,
      pixel_width: 87,
      pixel_height: 101,
    },
    isDemo: true,
  },
  {
    entity_id: 102,
    entity_type: 'face',
    label: 'Pedestrian Face #2',
    confidence: 0.918,
    tracking_id: 'TRK-F02',
    // cx: 750 (58.6%), cy: 245 (34.0%), rx: 34, ry: 42 -> x: 55.5%, y: 27.5%, w: 6.2%, h: 12.8%
    bbox: {
      x: 55.4,
      y: 27.2,
      width: 6.4,
      height: 13.0,
      pixel_x: 709,
      pixel_y: 196,
      pixel_width: 82,
      pixel_height: 94,
    },
    isDemo: true,
  },
  {
    entity_id: 201,
    entity_type: 'license_plate',
    label: 'Sedan Plate [ABC-784]',
    confidence: 0.975,
    tracking_id: 'TRK-P01',
    // x: 540 (42.2%), y: 565 (78.5%), w: 100 (7.8%), h: 34 (4.7%)
    bbox: {
      x: 41.8,
      y: 77.8,
      width: 8.4,
      height: 5.2,
      pixel_x: 535,
      pixel_y: 560,
      pixel_width: 108,
      pixel_height: 38,
    },
    isDemo: true,
  },
  {
    entity_id: 202,
    entity_type: 'license_plate',
    label: 'SUV Plate [LEA-901]',
    confidence: 0.934,
    tracking_id: 'TRK-P02',
    // x: 980 (76.5%), y: 545 (75.7%), w: 105 (8.2%), h: 36 (5.0%)
    bbox: {
      x: 76.0,
      y: 75.0,
      width: 8.8,
      height: 5.6,
      pixel_x: 973,
      pixel_y: 540,
      pixel_width: 113,
      pixel_height: 40,
    },
    isDemo: true,
  },
];

/**
 * Pre-configured Demonstration Sample Media items
 */
export const SAMPLE_PRESET_MEDIA = [
  {
    media_id: 901,
    file_name: 'urban_intersection_surveillance.jpg',
    mediaType: 'image',
    file_path: 'demo_assets/urban_intersection.jpg',
    dataUrl: SAMPLE_STREET_IMAGE_DATA_URL,
    status: 'ready',
    metadata: {
      file_size: 2450000,
      width: 1920,
      height: 1080,
      aspect_ratio: '16:9',
      duration_seconds: null,
      fps: null,
      format: 'JPEG Image',
      codec: 'image/jpeg',
      detection_count: 4,
    },
    entities: SAMPLE_STREET_ENTITIES,
  },
  {
    media_id: 902,
    file_name: 'traffic_patrol_cam02.mp4',
    mediaType: 'video',
    file_path: 'demo_assets/traffic_patrol.mp4',
    dataUrl: SAMPLE_STREET_IMAGE_DATA_URL, // fallback image canvas preview
    status: 'ready',
    metadata: {
      file_size: 14850000,
      width: 1920,
      height: 1080,
      aspect_ratio: '16:9',
      duration_seconds: 18.5,
      fps: 30.0,
      format: 'MPEG-4 Container',
      codec: 'video/mp4 (H.264 / AVC)',
      detection_count: 4,
    },
    entities: SAMPLE_STREET_ENTITIES.map((e) => ({
      ...e,
      tracking_id: e.tracking_id || (e.entity_type === 'face' ? 'TRK-F01' : 'TRK-P01'),
    })),
  },
  {
    media_id: 903,
    file_name: 'commercial_parking_cctv.png',
    mediaType: 'image',
    file_path: 'demo_assets/parking_cctv.png',
    dataUrl: SAMPLE_STREET_IMAGE_DATA_URL,
    status: 'ready',
    metadata: {
      file_size: 3820000,
      width: 2560,
      height: 1440,
      aspect_ratio: '16:9',
      duration_seconds: null,
      fps: null,
      format: 'PNG Image',
      codec: 'image/png',
      detection_count: 3,
    },
    entities: [
      SAMPLE_STREET_ENTITIES[0],
      SAMPLE_STREET_ENTITIES[2],
      SAMPLE_STREET_ENTITIES[3],
    ],
  },
];

/**
 * Historical simulated task records for the TaskListHistory component
 */
export const SAMPLE_TASK_HISTORY = [
  {
    task_id: 84,
    media_id: 901,
    media_name: 'urban_intersection_surveillance.jpg',
    status: 'completed',
    progress: 100,
    protection_type: 'both',
    concealment_style: 'blur',
    blur_intensity: 35.0,
    targets_concealed: 4,
    created_at: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
  },
  {
    task_id: 83,
    media_id: 902,
    media_name: 'traffic_patrol_cam02.mp4',
    status: 'completed',
    progress: 100,
    protection_type: 'number_plates',
    concealment_style: 'pixelate',
    blur_intensity: 60.0,
    targets_concealed: 2,
    created_at: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    task_id: 82,
    media_id: 903,
    media_name: 'commercial_parking_cctv.png',
    status: 'completed',
    progress: 100,
    protection_type: 'faces',
    concealment_style: 'solid_mask',
    blur_intensity: 100.0,
    targets_concealed: 1,
    created_at: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
];
