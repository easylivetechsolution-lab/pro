import headerVideo from '../assets/logistics_cinematic_night.mp4';
import fleetLineup from '../assets/images/fleet_yard_lineup_1795632604625.jpg';
import warehouseInterior from '../assets/images/warehouse_interior_hub_1795632603743.jpg';
import dispatchOffice from '../assets/images/dispatch_control_office_1795632605577.jpg';
import driverInspection from '../assets/images/real_driver_captain.jpg';

export interface CampusZone {
  id: string;
  sectionId: string;
  indexLabel: string;
  title: string;
  campusLocation: string;
  progressRange: [number, number];
}

export interface FreightService {
  id: string;
  code: string;
  title: string;
  tagline: string;
  description: string;
  capacityRange: string;
  transitStandard: string;
  idealFor: string[];
  equipment: string;
}

export interface FleetVehicle {
  id: string;
  category: string;
  model: string;
  trailerType: 'dryvan' | 'reefer' | 'flatbed' | 'box' | 'lowboy';
  payloadCapacity: string;
  dimensions: string;
  enginePower: string;
  range: string;
  availableUnits: number;
  totalUnits: number;
  capabilities: string[];
  description: string;
}

export interface RouteHub {
  id: string;
  city: string;
  state: string;
  region: 'West' | 'Midwest' | 'South' | 'Northeast';
  x: number;
  y: number;
  dockBays: number;
  dailyDepartures: number;
  transitToMajor: string;
  corridors: string[];
}

export interface ShipmentCheckpoint {
  timestamp: string;
  location: string;
  status: string;
  detail: string;
  completed: boolean;
}

export interface ShipmentRecord {
  trackingId: string;
  origin: string;
  destination: string;
  status: 'In Transit' | 'Out for Delivery' | 'At Cross-Dock Hub' | 'Delivered';
  progressPct: number;
  eta: string;
  equipment: string;
  weightLbs: string;
  temperature: string;
  driverUnit: string;
  sealNumber: string;
  checkpoints: ShipmentCheckpoint[];
}

export interface DriverPosition {
  id: string;
  title: string;
  division: string;
  homeTime: string;
  compensation: string;
  laneType: string;
  locations: string;
  requirements: string[];
  benefits: string[];
}

export interface RecurringLane {
  id: string;
  laneName: string;
  origin: string;
  destination: string;
  cadence: string;
  equipment: string;
  status: 'Active' | 'Scheduled';
  nextDispatch: string;
}

export type CrmStage = 'New Lead' | 'Quoted' | 'Booked' | 'In Transit' | 'Delivered';

export interface CrmRecord {
  id: string;
  accountName: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone?: string;
  pickupDate?: string;
  lane: string;
  equipment: string;
  estimatedValue: number;
  stage: CrmStage;
  assignedWorker: string;
  unitAssigned: string;
  priority: 'Standard' | 'Priority' | 'Expedited';
  updatedAt: string;
  notes: string;
  referralCode?: string;
}

export interface ReferralEntry {
  id: string;
  referrerName: string;
  referrerEmail: string;
  track: 'Commercial Shipper' | 'Class A Driver';
  referredParty: string;
  code: string;
  status: 'Pending Verification' | 'Qualified Load Active' | 'Bonus Paid';
  rewardAmount: string;
  createdAt: string;
}

export const HEADER_VIDEO_URL = headerVideo;

export const GENERATED_IMAGES = {
  heroHighway: new URL('../assets/images/hero_freight_highway_1795632603676.jpg', import.meta.url).href,
  warehouseInterior,
  fleetLineup,
  dispatchOffice,
  driverInspection,
} as const;

export type PageId =
  | 'home'
  | 'about'
  | 'services'
  | 'fleet'
  | 'routes'
  | 'tracking'
  | 'crm'
  | 'ai-ops'
  | 'quote'
  | 'referrals'
  | 'careers'
  | 'contact';

export const PAGE_CAMERA_PROGRESS: Record<PageId, number | null> = {
  home: null,
  about: 0.1,
  services: 0.2,
  fleet: 0.3,
  routes: 0.4,
  tracking: 0.5,
  crm: 0.6,
  'ai-ops': 0.65,
  quote: 0.7,
  referrals: 0.8,
  careers: 0.9,
  contact: 1.0,
};

export interface HomeChapter {
  id: string;
  pageId: PageId;
  indexLabel: string;
  title: string;
  campusLocation: string;
  progressCenter: number;
}

export const HOME_CHAPTERS: HomeChapter[] = [
  {
    id: 'home-hero',
    pageId: 'home',
    indexLabel: '01',
    title: 'Main Reception',
    campusLocation: 'Corporate Entrance Lobby',
    progressCenter: 0.0,
  },
  {
    id: 'home-about',
    pageId: 'about',
    indexLabel: '02',
    title: 'About Northline',
    campusLocation: 'Corporate Admin Wing',
    progressCenter: 0.1,
  },
  {
    id: 'home-services',
    pageId: 'services',
    indexLabel: '03',
    title: 'Services',
    campusLocation: 'Central Atrium & Skybridges',
    progressCenter: 0.2,
  },
  {
    id: 'home-fleet',
    pageId: 'fleet',
    indexLabel: '04',
    title: 'Our Fleet',
    campusLocation: 'Indoor Fleet Exhibition Hall',
    progressCenter: 0.3,
  },
  {
    id: 'home-routes',
    pageId: 'routes',
    indexLabel: '05',
    title: 'Routes & Hubs',
    campusLocation: 'High-Bay Warehouse & Bays',
    progressCenter: 0.4,
  },
  {
    id: 'home-tracking',
    pageId: 'tracking',
    indexLabel: '06',
    title: 'Tracking',
    campusLocation: 'Dispatch Control Mezzanine',
    progressCenter: 0.5,
  },
  {
    id: 'home-crm',
    pageId: 'crm',
    indexLabel: '07',
    title: 'Live CRM',
    campusLocation: 'Tracking & Telemetry Wall',
    progressCenter: 0.6,
  },
  {
    id: 'home-quote',
    pageId: 'quote',
    indexLabel: '08',
    title: 'Quote & Accounts',
    campusLocation: 'Commercial Accounts Wing',
    progressCenter: 0.7,
  },
  {
    id: 'home-referrals',
    pageId: 'referrals',
    indexLabel: '09',
    title: 'Referrals',
    campusLocation: 'Customer Service & Partner Desk',
    progressCenter: 0.8,
  },
  {
    id: 'home-careers',
    pageId: 'careers',
    indexLabel: '10',
    title: 'Careers & Why Us',
    campusLocation: 'Driver Operations & Training',
    progressCenter: 0.9,
  },
  {
    id: 'home-contact',
    pageId: 'contact',
    indexLabel: '11',
    title: 'CTA & Footer',
    campusLocation: 'North Atrium Overview',
    progressCenter: 1.0,
  },
];

export const CAMPUS_ZONES: CampusZone[] = [
  {
    id: 'main-reception',
    sectionId: 'home',
    indexLabel: '01',
    title: 'Main Reception',
    campusLocation: 'Corporate Entrance Lobby',
    progressRange: [0.0, 0.05],
  },
  {
    id: 'corporate-admin',
    sectionId: 'about',
    indexLabel: '02',
    title: 'Corporate Admin',
    campusLocation: 'Executive Glass Offices',
    progressRange: [0.05, 0.15],
  },
  {
    id: 'central-atrium',
    sectionId: 'services',
    indexLabel: '03',
    title: 'Central Atrium',
    campusLocation: 'Glass Skybridge Gallery',
    progressRange: [0.15, 0.25],
  },
  {
    id: 'fleet-hall',
    sectionId: 'fleet',
    indexLabel: '04',
    title: 'Indoor Fleet Hall',
    campusLocation: 'Class 8 Showcase & Maintenance',
    progressRange: [0.25, 0.35],
  },
  {
    id: 'warehouse-bay',
    sectionId: 'routes',
    indexLabel: '05',
    title: 'Freight Warehouse',
    campusLocation: 'High-Bay Racking & Interior Bays',
    progressRange: [0.35, 0.45],
  },
  {
    id: 'dispatch-mezzanine',
    sectionId: 'tracking',
    indexLabel: '06',
    title: 'Dispatch Mezzanine',
    campusLocation: 'Upper Control Gallery',
    progressRange: [0.45, 0.55],
  },
  {
    id: 'live-crm',
    sectionId: 'crm',
    indexLabel: '07',
    title: 'Telemetry & CRM',
    campusLocation: 'Curved Tracking Wall & Sync',
    progressRange: [0.55, 0.65],
  },
  {
    id: 'commercial-quote',
    sectionId: 'quote',
    indexLabel: '08',
    title: 'Book & Quote',
    campusLocation: 'Commercial Accounts Suite',
    progressRange: [0.65, 0.75],
  },
  {
    id: 'referrals-partner',
    sectionId: 'referrals',
    indexLabel: '09',
    title: 'Referrals',
    campusLocation: 'Customer Service & Partner Desk',
    progressRange: [0.75, 0.85],
  },
  {
    id: 'driver-training',
    sectionId: 'careers',
    indexLabel: '10',
    title: 'Careers',
    campusLocation: 'Driver Training & Lounge',
    progressRange: [0.85, 0.95],
  },
  {
    id: 'atrium-finale',
    sectionId: 'contact',
    indexLabel: '11',
    title: 'Contact',
    campusLocation: 'North Atrium Overview',
    progressRange: [0.95, 1.0],
  },
];

export const COMPANY_STATS = [
  { label: 'Years in Freight Operations', value: '28+', detail: 'Founded 1998 in Dallas-Fort Worth' },
  { label: 'Active Power Units', value: '420', detail: 'Late-model sleepers & regional tractors' },
  { label: 'Warehouse & Cross-Dock', value: '1.8M sq ft', detail: '6 climate-controlled regional hubs' },
  { label: 'On-Time Delivery Rate', value: '99.4%', detail: 'Verified across 142,000+ annual loads' },
];

export const INDUSTRIES_SERVED = [
  { name: 'Automotive & Tier-1 Parts', share: '24%', spec: 'JIT sequenced linehaul & cross-dock' },
  { name: 'Food, Beverage & Cold Chain', share: '28%', spec: 'FSMA compliant -20°F to +65°F reefers' },
  { name: 'Industrial Manufacturing', share: '22%', spec: 'Heavy machinery, steel coil & step-deck' },
  { name: 'Retail & Consumer Goods', share: '16%', spec: 'High-volume FTL & consolidated LTL' },
  { name: 'Building & Infrastructure', share: '10%', spec: 'Flatbed structural steel & timber' },
];

export const FREIGHT_SERVICES: FreightService[] = [
  {
    id: 'ftl',
    code: '01',
    title: 'Full Truckload (FTL)',
    tagline: 'Exclusive trailer capacity, direct point-to-point transit.',
    description:
      'Dedicated 53-foot dry van and temperature-controlled trailers sealed at origin and delivered straight to your consignee without intermediate re-handling.',
    capacityRange: 'Up to 45,000 lbs · 26 standard pallets',
    transitStandard: 'Same-day dispatch · Team expedited options',
    idealFor: ['High-volume replenishment', 'Time-sensitive manufacturing', 'High-value sealed cargo'],
    equipment: "53' Air-Ride Dry Van / Sleeper Tractor",
  },
  {
    id: 'ltl',
    code: '02',
    title: 'Less-Than-Truckload (LTL)',
    tagline: 'Consolidated pallet freight with scheduled hub linehauls.',
    description:
      'Cost-efficient freight consolidation for 1 to 12 pallets routed through our automated cross-dock terminals with barcode scan custody at every transfer.',
    capacityRange: '150 lbs – 15,000 lbs · 1–12 pallets',
    transitStandard: '1–4 business days regional & national',
    idealFor: ['Recurring B2B distributor orders', 'Multi-store retail restocks', 'Palletized parts'],
    equipment: "26' Liftgate Box Truck & 53' Pup Linehaul",
  },
  {
    id: 'freight-transport',
    code: '03',
    title: 'Cold Chain & Refrigerated Freight',
    tagline: 'Continuous cellular temperature monitoring from dock to door.',
    description:
      'Dual-zone refrigerated units engineered for pharmaceuticals, fresh produce, and frozen protein with real-time thermal telemetry alerts.',
    capacityRange: 'Up to 43,500 lbs · -20°F to +70°F',
    transitStandard: '24/7 thermal telemetry & FSMA compliance',
    idealFor: ['Fresh & frozen food', 'Biotech & medical supplies', 'Temperature-sensitive chemicals'],
    equipment: "53' Smart Reefer Trailer",
  },
  {
    id: 'dedicated',
    code: '04',
    title: 'Dedicated Fleet & Contract Trucking',
    tagline: 'Guaranteed trucks, assigned drivers, custom SOPs.',
    description:
      'Replace private fleet overhead with dedicated Northline tractors, uniformed drivers trained on your dock protocols, and guaranteed weekly lane capacity.',
    capacityRange: 'Scalable 5 to 75+ dedicated units',
    transitStandard: '99.7% contract SLA adherence',
    idealFor: ['Multi-plant manufacturing shuttles', 'Regional DC-to-store loops', 'Seasonal surge capacity'],
    equipment: 'Custom-spec Sleeper & Day Cab Fleet',
  },
  {
    id: 'specialized',
    code: '05',
    title: 'Specialized & Heavy Haul',
    tagline: 'Permitted over-dimensional freight and open-deck rigging.',
    description:
      'Engineered transport for oversized machinery, turbines, structural steel, and construction equipment with complete route surveys, pilot cars, and permits.',
    capacityRange: 'Up to 110,000 lbs · Multi-axle configurations',
    transitStandard: 'Full DOT permitting & escort coordination',
    idealFor: ['CNC & plant machinery', 'Earthmoving equipment', 'Structural steel & transformers'],
    equipment: "48' Step-Deck & RGN Lowboy",
  },
  {
    id: 'regional-longhaul',
    code: '06',
    title: 'Regional & Long-Distance Delivery',
    tagline: 'Synchronized short-haul shuttles and coast-to-coast lanes.',
    description:
      'Seamless handoffs between our 600-mile regional day-cab networks and 48-state OTR team sleepers for predictable multi-region supply chains.',
    capacityRange: 'Regional < 500 mi · National 48-state OTR',
    transitStandard: '500–650 mi/day solo · 1,100+ mi/day team',
    idealFor: ['Port drayage & inland rail transfer', 'Cross-country distribution', 'Inter-state plant supply'],
    equipment: 'Day Cab Tractors & Long-Haul Team Sleepers',
  },
];

export const FLEET_VEHICLES: FleetVehicle[] = [
  {
    id: 'class8-sleeper',
    category: 'Long-Haul Tractor + Dry Van',
    model: 'Northline Cascadia Aero 72" Sleeper',
    trailerType: 'dryvan',
    payloadCapacity: '45,000 lbs (20.4 metric tons)',
    dimensions: "53' L × 102\" W × 110\" H Interior",
    enginePower: '505 HP · 1,850 lb-ft · 12-Speed Automated',
    range: '2,200 mi dual-tank autonomy',
    availableUnits: 46,
    totalUnits: 190,
    capabilities: ['Air-ride suspension', 'E-track logistic posts', 'Satellite ELD & collision radar', 'Aero side skirts'],
    description:
      'Primary interstate workhorse built for high-cube dry cargo, retail distribution, and non-stop team transit across all 48 contiguous states.',
  },
  {
    id: 'smart-reefer',
    category: 'Refrigerated Cold Chain',
    model: "ThermoGuard 53' Dual-Temp Reefer",
    trailerType: 'reefer',
    payloadCapacity: '43,200 lbs (19.6 metric tons)',
    dimensions: "53' L × 98\" W × 104\" H Insulated",
    enginePower: 'Tier-4 Final Hybrid Diesel-Electric TRU',
    range: 'Continuous 140-hr autonomous cooling',
    availableUnits: 19,
    totalUnits: 95,
    capabilities: ['-20°F to +70°F precision lock', 'Dual-zone bulkhead option', 'Live cellular thermal logs', 'Food-grade aluminum floor'],
    description:
      'Precision cold-chain unit equipped with redundant thermal sensors and automated dispatch alerts for perishable food and pharma shipments.',
  },
  {
    id: 'step-deck',
    category: 'Flatbed & Step-Deck',
    model: "SteelHaul 48' Hydraulic Step-Deck",
    trailerType: 'flatbed',
    payloadCapacity: '48,000 lbs (21.7 metric tons)',
    dimensions: "48' L (11' upper / 37' lower) × 102\" W",
    enginePower: '525 HP Heavy-Spec Tandem Axle',
    range: '1,900 mi heavy-grade gearing',
    availableUnits: 14,
    totalUnits: 62,
    capabilities: ['Heavy-duty winches & chains', 'Full lumber & smoke tarping', 'Coil racks & edge protection', "10'6\" legal freight height"],
    description:
      'Open-deck workhorse engineered for crane-loaded industrial steel, palletized building materials, and tall machinery requiring lower deck clearance.',
  },
  {
    id: 'urban-box',
    category: 'Regional LTL & Final Mile',
    model: "MetroHaul 26' Liftgate Box Truck",
    trailerType: 'box',
    payloadCapacity: '12,500 lbs · 12 standard pallets',
    dimensions: "26' L × 96\" W × 96\" H Box",
    enginePower: '325 HP Clean-Diesel Urban Chassis',
    range: '650 mi regional cycle',
    availableUnits: 23,
    totalUnits: 48,
    capabilities: ['4,400 lb Tuck-Under Liftgate', 'Tight urban turning radius', 'Pallet jack onboard', 'Dock-high & curb delivery'],
    description:
      'Agile regional delivery truck built for LTL pickups, commercial job sites without loading docks, and high-frequency metro shuttle routes.',
  },
  {
    id: 'heavy-lowboy',
    category: 'Specialized Heavy Haul',
    model: 'TitanRGN 55-Ton Detachable Lowboy',
    trailerType: 'lowboy',
    payloadCapacity: '110,000 lbs (50 metric tons)',
    dimensions: "53' Total · 29' Well · 18\" Loaded Deck Height",
    enginePower: '605 HP Tri-Drive Heavy Tractor',
    range: 'Permitted interstate heavy corridors',
    availableUnits: 6,
    totalUnits: 25,
    capabilities: ['Hydraulic detachable gooseneck', 'Tri-axle + flip booster', 'Outrigger extension planks', 'Escort & permit package'],
    description:
      'Built for excavators, industrial presses, power generation turbines, and over-dimensional capital equipment requiring low center of gravity.',
  },
];

export const ROUTE_HUBS: RouteHub[] = [
  {
    id: 'dallas',
    city: 'Dallas-Fort Worth',
    state: 'TX',
    region: 'South',
    x: 515,
    y: 375,
    dockBays: 64,
    dailyDepartures: 92,
    transitToMajor: '1 day to Houston/Memphis · 2 days to Chicago/LA',
    corridors: ['I-35 NAFTA Spine', 'I-20 Southern Corridor', 'I-40 Southwest'],
  },
  {
    id: 'chicago',
    city: 'Chicago',
    state: 'IL',
    region: 'Midwest',
    x: 615,
    y: 205,
    dockBays: 56,
    dailyDepartures: 84,
    transitToMajor: 'Next-day Midwest · 2 days to NY/Dallas',
    corridors: ['I-80 Transcontinental', 'I-90 Northern Tier', 'I-55 Gulf Link'],
  },
  {
    id: 'atlanta',
    city: 'Atlanta',
    state: 'GA',
    region: 'South',
    x: 725,
    y: 345,
    dockBays: 48,
    dailyDepartures: 71,
    transitToMajor: 'Next-day Southeast · 2 days to Northeast/Texas',
    corridors: ['I-75 Industrial', 'I-85 Piedmont', 'I-20 East-West'],
  },
  {
    id: 'los-angeles',
    city: 'Inland Empire / LA',
    state: 'CA',
    region: 'West',
    x: 155,
    y: 320,
    dockBays: 52,
    dailyDepartures: 76,
    transitToMajor: 'Next-day West Coast · 2–3 days to Dallas/Chicago',
    corridors: ['I-10 Southern Transcon', 'I-5 Pacific Spine', 'I-15 Mountain'],
  },
  {
    id: 'seattle',
    city: 'Seattle-Tacoma',
    state: 'WA',
    region: 'West',
    x: 145,
    y: 95,
    dockBays: 32,
    dailyDepartures: 42,
    transitToMajor: 'Next-day PNW · 3 days to Midwest',
    corridors: ['I-5 Pacific Spine', 'I-90 Northern Tier'],
  },
  {
    id: 'newark',
    city: 'Newark / Port Elizabeth',
    state: 'NJ',
    region: 'Northeast',
    x: 865,
    y: 190,
    dockBays: 44,
    dailyDepartures: 68,
    transitToMajor: 'Same-day Tri-State · 2 days to Chicago/Atlanta',
    corridors: ['I-95 Atlantic Corridor', 'I-80 Keystone Link'],
  },
  {
    id: 'denver',
    city: 'Denver',
    state: 'CO',
    region: 'West',
    x: 375,
    y: 250,
    dockBays: 28,
    dailyDepartures: 38,
    transitToMajor: '1–2 days to West Coast & Midwest hubs',
    corridors: ['I-70 Central Mountain', 'I-25 Front Range'],
  },
];

export const ROUTE_CONNECTIONS: Array<[string, string, string]> = [
  ['los-angeles', 'seattle', 'I-5 Pacific Spine · 22 hrs'],
  ['los-angeles', 'denver', 'I-15 / I-70 Mountain · 19 hrs'],
  ['los-angeles', 'dallas', 'I-10 / I-20 Southern · 26 hrs'],
  ['seattle', 'chicago', 'I-90 Northern Tier · 38 hrs'],
  ['denver', 'dallas', 'US-287 / I-25 · 15 hrs'],
  ['denver', 'chicago', 'I-80 / I-76 Plains · 18 hrs'],
  ['dallas', 'chicago', 'I-55 / I-44 Spine · 17 hrs'],
  ['dallas', 'atlanta', 'I-20 Southern · 14 hrs'],
  ['chicago', 'atlanta', 'I-65 / I-75 · 13 hrs'],
  ['chicago', 'newark', 'I-80 Keystone · 14 hrs'],
  ['atlanta', 'newark', 'I-85 / I-95 Atlantic · 16 hrs'],
];

export const SAMPLE_SHIPMENTS: Record<string, ShipmentRecord> = {
  'NL-84920-TX': {
    trackingId: 'NL-84920-TX',
    origin: 'Dallas Terminal #01, TX',
    destination: 'Chicago Logistics Park, IL',
    status: 'In Transit',
    progressPct: 68,
    eta: 'Tomorrow · 06:30 CST',
    equipment: "53' Air-Ride Dry Van · Unit #T-418",
    weightLbs: '41,280 lbs',
    temperature: 'Ambient (64°F)',
    driverUnit: 'Team Dispatch · ELD Verified',
    sealNumber: 'SL-994021',
    checkpoints: [
      {
        timestamp: 'Nov 24 · 14:10 CST',
        location: 'Dallas Terminal #01, TX',
        status: 'Departed Origin Gate',
        detail: 'Trailer sealed (SL-994021) and cleared weighbridge at 74,820 lbs gross.',
        completed: true,
      },
      {
        timestamp: 'Nov 24 · 21:45 CST',
        location: 'Tulsa Corridor Checkpoint, OK',
        status: 'Corridor Scan Verified',
        detail: 'In-motion ELD & GPS telemetry nominal along I-44 Eastbound.',
        completed: true,
      },
      {
        timestamp: 'Nov 25 · 07:20 CST',
        location: 'Springfield Cross-Dock Relay, MO',
        status: 'Driver Relay Complete',
        detail: 'Tractor handoff completed in 18 minutes; no cargo re-handling.',
        completed: true,
      },
      {
        timestamp: 'Nov 26 · 06:30 CST',
        location: 'Chicago Logistics Park, IL',
        status: 'Scheduled Dock Arrival',
        detail: 'Assigned to Receiving Bay 14 for immediate unload.',
        completed: false,
      },
    ],
  },
  'NL-31044-IL': {
    trackingId: 'NL-31044-IL',
    origin: 'Chicago Terminal #02, IL',
    destination: 'Newark Port Hub, NJ',
    status: 'Out for Delivery',
    progressPct: 92,
    eta: 'Today · 15:45 EST',
    equipment: "53' Smart Reefer · Unit #R-209",
    weightLbs: '38,600 lbs',
    temperature: '34.2°F (Set 34.0°F)',
    driverUnit: 'Solo Senior Fleet · Unit #R-209',
    sealNumber: 'SL-782190',
    checkpoints: [
      {
        timestamp: 'Nov 24 · 08:00 CST',
        location: 'Chicago Cold Storage, IL',
        status: 'Pre-Cooled & Loaded',
        detail: 'Pulp temp verified at 34.1°F prior to door seal.',
        completed: true,
      },
      {
        timestamp: 'Nov 24 · 19:30 EST',
        location: 'Toledo Service Plaza, OH',
        status: 'Thermal Audit Passed',
        detail: 'Continuous telemetry intact; zero temperature excursion.',
        completed: true,
      },
      {
        timestamp: 'Nov 25 · 11:15 EST',
        location: 'Allentown Dispatch Gate, PA',
        status: 'Final Mile Approach',
        detail: 'Entered I-78 corridor; consignee dock window confirmed.',
        completed: true,
      },
      {
        timestamp: 'Nov 25 · 15:45 EST',
        location: 'Newark Port Hub, NJ',
        status: 'Out for Delivery',
        detail: '18 miles from consignee gate; POD ready upon sign-off.',
        completed: false,
      },
    ],
  },
  'NL-90218-WA': {
    trackingId: 'NL-90218-WA',
    origin: 'Seattle-Tacoma Port, WA',
    destination: 'Denver Distribution Center, CO',
    status: 'At Cross-Dock Hub',
    progressPct: 54,
    eta: 'Nov 26 · 11:00 MST',
    equipment: "48' Step-Deck Flatbed · Unit #F-112",
    weightLbs: '46,900 lbs',
    temperature: 'Open Deck · Tarped',
    driverUnit: 'Heavy Spec Flatbed · Unit #F-112',
    sealNumber: 'CHAIN-VERIFIED',
    checkpoints: [
      {
        timestamp: 'Nov 24 · 09:30 PST',
        location: 'Port of Tacoma, WA',
        status: 'Crane Loaded & Secured',
        detail: 'Industrial turbine housing strapped with 12 Grade-100 chains.',
        completed: true,
      },
      {
        timestamp: 'Nov 25 · 06:40 MST',
        location: 'Salt Lake Staging Yard, UT',
        status: 'Securement Inspection',
        detail: 'Mid-route chain tension & permit inspection completed.',
        completed: true,
      },
      {
        timestamp: 'Nov 26 · 11:00 MST',
        location: 'Denver Distribution Center, CO',
        status: 'Scheduled Rigging Offload',
        detail: 'Overhead crane scheduled at Yard Apron B.',
        completed: false,
      },
    ],
  },
};

export const RECURRING_LANES: RecurringLane[] = [
  {
    id: 'LN-101',
    laneName: 'Midwest Automotive JIT Shuttle',
    origin: 'Detroit, MI',
    destination: 'Chicago, IL',
    cadence: 'Daily · 3 Tractors',
    equipment: "53' Air-Ride Dry Van",
    status: 'Active',
    nextDispatch: 'Today · 18:00 EST',
  },
  {
    id: 'LN-204',
    laneName: 'Gulf Cold-Chain Produce Loop',
    origin: 'McAllen, TX',
    destination: 'Dallas, TX',
    cadence: 'Mon / Wed / Fri',
    equipment: "53' Dual-Temp Reefer",
    status: 'Active',
    nextDispatch: 'Tomorrow · 05:30 CST',
  },
  {
    id: 'LN-319',
    laneName: 'Atlantic Port Container Drayage',
    origin: 'Newark, NJ',
    destination: 'Allentown, PA',
    cadence: 'Weekdays · 4 Turns/Day',
    equipment: "Day Cab + 53' Chassis",
    status: 'Scheduled',
    nextDispatch: 'Tomorrow · 07:00 EST',
  },
];

export const INITIAL_CRM_RECORDS: CrmRecord[] = [
  {
    id: 'CRM-4012',
    accountName: 'Kestrel Automotive Components',
    contactPerson: 'Elena Rostova',
    contactEmail: 'erostova@kestrelauto.example',
    lane: 'Dallas, TX → Chicago, IL',
    equipment: "53' Air-Ride Dry Van",
    estimatedValue: 2890,
    stage: 'In Transit',
    assignedWorker: 'D. Mercer (Sr. Dispatcher)',
    unitAssigned: 'Unit #T-418',
    priority: 'Priority',
    updatedAt: 'Today · 10:42 CST',
    notes: 'BOL NL-84920-TX cleared Tulsa ELD checkpoint on schedule.',
  },
  {
    id: 'CRM-4015',
    accountName: 'Heartland Harvest Foods',
    contactPerson: 'Marcus Vance',
    contactEmail: 'mvance@heartlandfoods.example',
    lane: 'Chicago, IL → Newark, NJ',
    equipment: "53' Dual-Temp Reefer",
    estimatedValue: 3420,
    stage: 'Booked',
    assignedWorker: 'R. Alvarez (Cold Chain)',
    unitAssigned: 'Unit #R-209',
    priority: 'Expedited',
    updatedAt: 'Today · 09:15 CST',
    notes: 'Pre-cool set to 34.0°F; consignee dock window locked for 15:45 EST.',
  },
  {
    id: 'CRM-4019',
    accountName: 'Cascade Industrial Turbine',
    contactPerson: 'Hannah Cho',
    contactEmail: 'hcho@cascadeindustrial.example',
    lane: 'Seattle, WA → Denver, CO',
    equipment: "48' Hydraulic Step-Deck",
    estimatedValue: 4650,
    stage: 'Quoted',
    assignedWorker: 'T. Brooks (Heavy Haul)',
    unitAssigned: 'Pending Dispatch',
    priority: 'Priority',
    updatedAt: 'Today · 08:30 CST',
    notes: 'Rate sheet sent; awaiting customer PO approval for OS/OW permit.',
    referralCode: 'NL-REF-KESTREL',
  },
  {
    id: 'CRM-4024',
    accountName: 'Sunbelt Packaging Group',
    contactPerson: 'Carlos Mendez',
    contactEmail: 'cmendez@sunbeltpack.example',
    lane: 'Atlanta, GA → Newark, NJ',
    equipment: "26' Liftgate Box Truck (LTL)",
    estimatedValue: 1540,
    stage: 'New Lead',
    assignedWorker: 'A. Patel (Account Rep)',
    unitAssigned: 'Unassigned',
    priority: 'Standard',
    updatedAt: 'Today · 11:05 CST',
    notes: 'Inbound quote inquiry for 8-pallet recurring Tuesday/Thursday lane.',
  },
];

export const INITIAL_REFERRALS: ReferralEntry[] = [
  {
    id: 'REF-901',
    referrerName: 'Elena Rostova',
    referrerEmail: 'erostova@kestrelauto.example',
    track: 'Commercial Shipper',
    referredParty: 'Cascade Industrial Turbine',
    code: 'NL-REF-KESTREL',
    status: 'Qualified Load Active',
    rewardAmount: '$1,500 Dock Credit + 3% Lane Comm.',
    createdAt: 'Nov 18, 2026',
  },
  {
    id: 'REF-904',
    referrerName: 'Derrick Vance (Unit #T-204)',
    referrerEmail: 'dvance@northlinedrivers.example',
    track: 'Class A Driver',
    referredParty: 'Samuel Ortiz (CDL-A, 6 yrs)',
    code: 'NL-DRV-204',
    status: 'Bonus Paid',
    rewardAmount: '$2,500 Cash Bonus',
    createdAt: 'Nov 02, 2026',
  },
];

export const DRIVER_POSITIONS: DriverPosition[] = [
  {
    id: 'otr-class-a',
    title: 'Class A CDL OTR Linehaul Driver',
    division: 'National Long-Haul',
    homeTime: 'Bi-Weekly Guaranteed Reset',
    compensation: '$0.72 – $0.80 / mile · $92K–$112K/yr',
    laneType: 'No-Touch Freight · 85% Drop & Hook',
    locations: 'Dallas · Chicago · Atlanta · Inland Empire',
    requirements: [
      'Valid Class A CDL with 12+ months verifiable tractor-trailer experience',
      'Clean MVR and FMCSA Clearinghouse compliance',
      'Pass DOT physical and pre-employment road test',
    ],
    benefits: ['2024–2026 Cascadia sleepers with APUs', 'Full medical, dental & 401(k) 5% match', 'Quarterly safety & fuel efficiency bonuses'],
  },
  {
    id: 'regional-dedicated',
    title: 'Regional Dedicated Fleet Driver',
    division: 'Dedicated Customer Accounts',
    homeTime: 'Home Every Weekend (48–60 hrs)',
    compensation: '$1,850 – $2,250 / week guaranteed',
    laneType: 'Predictable Fixed Lanes · Regional < 550 mi',
    locations: 'Dallas · Chicago · Newark · Seattle',
    requirements: [
      'Valid Class A CDL with 9+ months regional or OTR experience',
      'Customer-first dock communication skills',
      'Electronic logging (ELD) proficiency',
    ],
    benefits: ['Assigned late-model day cab or sleeper', 'Paid orientation & paid holidays', 'Dedicated dispatch manager'],
  },
  {
    id: 'flatbed-specialist',
    title: 'Flatbed & Heavy-Haul Specialist',
    division: 'Specialized Open-Deck',
    homeTime: 'Weekly / Bi-Weekly Options',
    compensation: '30% Linehaul Revenue · $105K–$130K/yr',
    laneType: 'Steel, Machinery & Over-Dimensional',
    locations: 'Houston · Pittsburgh · Denver · Chicago',
    requirements: [
      'Class A CDL with minimum 24 months verifiable flatbed/step-deck experience',
      'Proven mastery of DOT load securement, chaining & tarping',
      'Clean CSA safety inspection record',
    ],
    benefits: ['Paid tarp & securement pay on every load', 'Upgraded 525–605 HP heavy-spec tractors', '$5,000 sign-on bonus paid in 6 months'],
  },
  {
    id: 'diesel-tech',
    title: 'Lead Fleet Diesel & Reefer Technician',
    division: 'Terminal Maintenance Shops',
    homeTime: 'Fixed 4×10 Shift Schedule',
    compensation: '$38 – $48 / hr + Tool Allowance',
    laneType: 'In-Shop Preventative & Diagnostics',
    locations: 'Dallas HQ · Chicago · Atlanta',
    requirements: [
      '3+ years Class 8 diesel diagnostics (Detroit, Cummins, PACCAR)',
      'ASE T-Series or Thermo King / Carrier reefer certification preferred',
      'Air brake & DOT annual inspection qualification',
    ],
    benefits: ['Climate-controlled modern maintenance bays', '$2,500 annual tool & boot stipend', 'OEM factory training sponsorship'],
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'Moving our Tier-1 stamping shuttles to Northline cut missed assembly windows to zero across 18 consecutive months and trimmed detention costs by 31%.',
    name: 'Elena Rostova',
    role: 'VP of Supply Chain Operations',
    company: 'Kestrel Automotive Components',
  },
  {
    quote:
      'Their live cellular reefer logs and dispatch mezzanine visibility meant our QA team could sign off cold-chain compliance before the truck even reached the dock.',
    name: 'Marcus Vance',
    role: 'Director of Cold Chain Logistics',
    company: 'Heartland Harvest Foods',
  },
];
