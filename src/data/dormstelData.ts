export interface HeroSlide {
  id: number;
  image: string;
  alt: string;
  subtitle: string;
  title: string;
  ctaLabel: string;
  ctaTo: string;
}

export interface RoomData {
  slug: string;
  name: string;
  hotelName: string;
  location: string;
  beds: string;
  baths: number;
  bathsLabel: string;
  price: number;
  priceFormatted: string;
  priceDisplay: string;
  shortDescription: string;
  description: string;
  cardImage: string;
  gallery: string[];
  amenities: string[];
  filterAmenities: string[];
  filterServices: string[];
  mapEmbedUrl: string;
}

export interface HotelData {
  slug: string;
  name: string;
  location: string;
  shortLocation: string;
  description: string;
  cardImage: string;
  gallery: string[];
  amenities: string[];
  mapEmbedUrl: string;
}

export interface AttractionData {
  name: string;
  image: string;
}

export interface FacilityData {
  title: string;
  icon: string;
}

export interface FilterOption {
  id: string;
  label: string;
  value: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 1,
    image: "/assets/staynest/hero.png",
    alt: "StayNest Sanctuary",
    subtitle: "Welcome to StayNest",
    title: "Find your nest. Make it memorable.",
    ctaLabel: "EXPLORE STAYS",
    ctaTo: "/stays",
  },
  {
    id: 2,
    image: "/assets/staynest/ask-staynest-bg.png",
    alt: "StayNest Lakehouse",
    subtitle: "Curated Retreats",
    title: "Peaceful getaways. Meaningful experiences.",
    ctaLabel: "VIEW HOTELS",
    ctaTo: "/hotels",
  },
  {
    id: 3,
    image: "/assets/staynest/suite-forest.jpg",
    alt: "StayNest Suites",
    subtitle: "Quiet Luxury",
    title: "Spaces crafted for unhurried rest.",
    ctaLabel: "BOOK NOW",
    ctaTo: "/rooms",
  },
];

export const STATS = [
  { number: "100%", desc: "Facilities and Hygiene Check" },
  { number: "4.9", desc: "On Tripadvisor" },
  { number: "98%", desc: "Our clients are satisfied" },
];

export const ROOMS: RoomData[] = [
  {
    slug: "forest-canopy-suite",
    name: "Forest Canopy Suite",
    hotelName: "StayNest Sanctuary",
    location: "StayNest Sanctuary, Alibaug, Maharashtra, India",
    beds: "1 King Bed",
    baths: 1,
    bathsLabel: "1 Bath",
    price: 4800,
    priceFormatted: "₹ 4,800 /night",
    priceDisplay: "₹4,800 / night",
    shortDescription:
      "Warm oak paneling, oatmeal linen bedding, and floor-to-ceiling windows framing misty forested hills in quiet morning light.",
    description:
      "Set among mature coastal palms and wooded hills, the Forest Canopy Suite pairs warm oak joinery with organic oatmeal linens and a private veranda. Wake to filtered morning light, enjoy artisanal pour-over coffee, and unwind in a deep soaking tub.",
    cardImage: "/assets/staynest/suite-forest.jpg",
    gallery: [
      "/assets/staynest/suite-forest.jpg",
      "/assets/staynest/suite-sand.jpg",
      "/assets/staynest/auth-hero.png",
      "/assets/staynest/forgot-hero.png",
      "/assets/staynest/reset-hero.png",
      "/assets/staynest/hero.png",
    ],
    amenities: [
      "Private Veranda",
      "Soaking Tub",
      "Organic Linen",
      "Artisanal Coffee Bar",
      "High-Speed Wi-Fi",
      "Climate Control",
      "24/7 Concierge",
      "Breakfast Included",
    ],
    filterAmenities: ["wifi", "ac", "curtains"],
    filterServices: ["parking", "taxi", "guide", "elevator", "reception"],
    mapEmbedUrl: "https://www.google.com/maps?q=Alibaug%20Maharashtra&z=12&output=embed",
  },
  {
    slug: "sandstone-garden-villa",
    name: "Sandstone Garden Villa",
    hotelName: "StayNest Sanctuary",
    location: "StayNest Sanctuary, Alibaug, Maharashtra, India",
    beds: "2 Queen Beds",
    baths: 2,
    bathsLabel: "2 Baths",
    price: 6200,
    priceFormatted: "₹ 6,200 /night",
    priceDisplay: "₹6,200 / night",
    shortDescription:
      "Minimalist limewash walls, honed travertine stone, brushed brass lighting, and a private courtyard garden for unhurried stays.",
    description:
      "Designed for travelers seeking calm spaciousness, the Sandstone Garden Villa features hand-troweled limewash walls, travertine stone surfaces, dual rain showers, and a secluded courtyard lounge.",
    cardImage: "/assets/staynest/suite-sand.jpg",
    gallery: [
      "/assets/staynest/suite-sand.jpg",
      "/assets/staynest/suite-forest.jpg",
      "/assets/staynest/auth-hero.png",
      "/assets/staynest/forgot-hero.png",
      "/assets/staynest/reset-hero.png",
      "/assets/staynest/hero.png",
    ],
    amenities: [
      "Private Courtyard",
      "Travertine Bath",
      "Brass Reading Lamps",
      "High-Speed Wi-Fi",
      "Valet Parking",
      "Climate Control",
      "In-Villa Dining",
      "24/7 Concierge",
    ],
    filterAmenities: ["wifi", "ac", "tv", "parking"],
    filterServices: ["parking", "taxi", "guide", "elevator", "reception"],
    mapEmbedUrl: "https://www.google.com/maps?q=Alibaug%20Maharashtra&z=12&output=embed",
  },
  {
    slug: "lakeside-horizon-loft",
    name: "Lakeside Horizon Loft",
    hotelName: "StayNest Lakehouse",
    location: "StayNest Lakehouse, Udaipur, Rajasthan, India",
    beds: "1 King Bed",
    baths: 1,
    bathsLabel: "1 Bath",
    price: 3900,
    priceFormatted: "₹ 3,900 /night",
    priceDisplay: "₹3,900 / night",
    shortDescription:
      "Elevated lakefront views, sunlit arched windows, handcrafted teak furniture, and effortless access to the water's edge.",
    description:
      "Overlooking tranquil lake waters, the Lakeside Horizon Loft blends contemporary minimalism with heritage warmth—complete with a sunset reading nook, curated minibar, and complimentary kayak access.",
    cardImage: "/assets/staynest/auth-hero.png",
    gallery: [
      "/assets/staynest/auth-hero.png",
      "/assets/staynest/ask-staynest-bg.png",
      "/assets/staynest/suite-forest.jpg",
      "/assets/staynest/suite-sand.jpg",
      "/assets/staynest/forgot-hero.png",
      "/assets/staynest/reset-hero.png",
    ],
    amenities: [
      "Lakefront Balcony",
      "Sunset Reading Nook",
      "Curated Minibar",
      "High-Speed Wi-Fi",
      "Climate Control",
      "Breakfast Included",
      "24/7 Concierge",
    ],
    filterAmenities: ["wifi", "ac", "tv", "parking"],
    filterServices: ["parking", "taxi", "guide", "elevator", "reception"],
    mapEmbedUrl: "https://www.google.com/maps?q=Udaipur%20Rajasthan&z=12&output=embed",
  },
  {
    slug: "timberline-courtyard-room",
    name: "Timberline Courtyard Room",
    hotelName: "StayNest Lakehouse",
    location: "StayNest Lakehouse, Udaipur, Rajasthan, India",
    beds: "1 Queen Bed",
    baths: 1,
    bathsLabel: "1 Bath",
    price: 3200,
    priceFormatted: "₹ 3,200 /night",
    priceDisplay: "₹3,200 / night",
    shortDescription:
      "Intimate sanctuary opening onto a quiet stone courtyard, featuring natural textiles, soft ambient lighting, and workspace.",
    description:
      "Ideal for solo travelers and couples, the Timberline Courtyard Room offers a serene retreat with bespoke wooden furnishings, high-speed Wi-Fi, and direct access to our courtyard tea terrace.",
    cardImage: "/assets/staynest/forgot-hero.png",
    gallery: [
      "/assets/staynest/forgot-hero.png",
      "/assets/staynest/suite-sand.jpg",
      "/assets/staynest/suite-forest.jpg",
      "/assets/staynest/reset-hero.png",
      "/assets/staynest/auth-hero.png",
      "/assets/staynest/hero.png",
    ],
    amenities: [
      "Courtyard Access",
      "Dedicated Workspace",
      "Organic Bath Botanicals",
      "High-Speed Wi-Fi",
      "Climate Control",
      "24/7 Concierge",
    ],
    filterAmenities: ["wifi", "ac"],
    filterServices: ["parking", "taxi", "guide", "reception"],
    mapEmbedUrl: "https://www.google.com/maps?q=Udaipur%20Rajasthan&z=12&output=embed",
  },
];

export const HOTELS: HotelData[] = [
  {
    slug: "staynest-sanctuary",
    name: "StayNest Sanctuary",
    location: "Alibaug, Maharashtra, India",
    shortLocation: "Alibaug, Maharashtra",
    description:
      "Tucked between coastal palms and misty hills, StayNest Sanctuary is an intimate retreat designed around slow mornings, warm natural materials, and attentive hospitality. Enjoy our infinity pool, farm-to-table dining, and curated nature walks.",
    cardImage: "/assets/staynest/hero.png",
    gallery: [
      "/assets/staynest/hero.png",
      "/assets/staynest/suite-forest.jpg",
      "/assets/staynest/suite-sand.jpg",
      "/assets/staynest/auth-hero.png",
    ],
    amenities: [
      "Infinity Pool",
      "Farm-to-Table Dining",
      "Free WiFi",
      "Breakfast Included",
      "Valet Parking",
      "Spa & Wellness",
      "24/7 Concierge",
    ],
    mapEmbedUrl: "https://www.google.com/maps?q=Alibaug%20Maharashtra&z=12&output=embed",
  },
  {
    slug: "staynest-lakehouse",
    name: "StayNest Lakehouse",
    location: "Udaipur, Rajasthan, India",
    shortLocation: "Udaipur, Rajasthan",
    description:
      "Set along tranquil lake waters, StayNest Lakehouse pairs timeless courtyard architecture with quiet modern comfort. Watch golden hour from the pier, dine under the stars, and explore nearby heritage palaces.",
    cardImage: "/assets/staynest/ask-staynest-bg.png",
    gallery: [
      "/assets/staynest/ask-staynest-bg.png",
      "/assets/staynest/auth-hero.png",
      "/assets/staynest/forgot-hero.png",
      "/assets/staynest/reset-hero.png",
    ],
    amenities: [
      "Lakefront Pier",
      "Rooftop Tea Terrace",
      "Free WiFi",
      "Airport Transfer",
      "Climate Control",
      "24/7 Concierge",
    ],
    mapEmbedUrl: "https://www.google.com/maps?q=Udaipur%20Rajasthan&z=12&output=embed",
  },
];

export const FACILITIES: FacilityData[] = [
  { title: "Taxi Booking", icon: "hicon hicon-taxi-service" },
  { title: "Guide Booking", icon: "hicon hicon-mmb-account" },
  { title: "Free Wi-Fi", icon: "hicon hicon-wifi" },
  { title: "Air Conditioning", icon: "hicon hicon-air-conditioning" },
  { title: "Television", icon: "hicon hicon-satellite-television" },
  { title: "24-Hour Reception", icon: "hicon hicon-24hour-room-service" },
  { title: "Cloud Nine lounge", icon: "hicon hicon-assembly-restaurant" },
  { title: "Roof top cafe", icon: "hicon hicon-coffee-shop" },
  { title: "Free Parking", icon: "hicon hicon-valet-parking" },
  { title: "Expert Clean", icon: "hicon hicon-solid-cleanliness" },
  { title: "Elevator", icon: "hicon hicon-elevator" },
  { title: "Instant Room Service", icon: "hicon hicon-room-service" },
];

export const ATTRACTIONS: AttractionData[] = [
  { name: "Serene Lakefront", image: "/assets/staynest/ask-staynest-bg.png" },
  { name: "Hilltop Sanctuary", image: "/assets/staynest/hero.png" },
  { name: "Forest Pavilion", image: "/assets/staynest/forgot-hero.png" },
  { name: "Valley Overlook", image: "/assets/staynest/reset-hero.png" },
  { name: "Heritage Courtyard", image: "/assets/staynest/auth-hero.png" },
  { name: "Timber Retreat", image: "/assets/staynest/suite-forest.jpg" },
  { name: "Limestone Villa", image: "/assets/staynest/suite-sand.jpg" },
];

export const ATTRACTION_LIST_GRID: AttractionData[] = [
  { name: "Baroda Museum", image: "/assets/images/attractions/baroda-museum.webp" },
  { name: "Lakshmi Vilas Palace", image: "/assets/images/attractions/lakshmi-vilas-palace.webp" },
  { name: "Sayaji Baug", image: "/assets/images/attractions/sayaji-baug.webp" },
  { name: "Eme Temple", image: "/assets/images/attractions/eme-temple.webp" },
  { name: "Sulpaneshvar", image: "/assets/images/attractions/sulpaneshvar.webp" },
  { name: "Pavagadh", image: "/assets/images/attractions/pavagadh.webp" },
  { name: "Jambughoda", image: "/assets/images/attractions/jambughoda.webp" },
  { name: "Statue Of Unity", image: "/assets/images/attractions/statue-of-unity.webp" },
  { name: "Sursagar Lake", image: "/assets/images/attractions/sursagar-lake.webp" },
];

export const EXPLORE_STAY_CARDS = [
  {
    title: "Affordable & Social",
    desc: "Budget-friendly accommodations with shared dormitories and private rooms.",
  },
  {
    title: "Prime Location",
    desc: "Stay close to popular attractions, business hubs, and transportation links.",
  },
  {
    title: "Facilities & Services",
    desc: "Access on-site dining, swimming pool, fitness center, and 24/7 room service.",
  },
];

export const ABOUT_STRENGTHS = [
  { title: "Great travel experiences", icon: "hicon hicon-150 hicon-confirmation-instant" },
  { title: "Competitive pricing offers", icon: "hicon hicon-150 hicon-menu-price-display" },
  { title: "Flexible itinerary options", icon: "hicon hicon-150 hicon-pay-on-checkin" },
  { title: "Leading industry reputation", icon: "hicon hicon-150 hicon-agoda-price-guarante" },
];

export const NOTABLE_LUXURIES: { label: string; to: string }[] = [
  { label: "Affordable Luxury", to: "/rooms" },
  { label: "Mixed Accommodations", to: "/rooms" },
  { label: "Social Spaces for Networking", to: "/hotels" },
  { label: "Prime Locations Near Attractions", to: "/attractions" },
  { label: "Co-Working Spaces for Digital Nomads", to: "/hotels" },
  { label: "Eco-Friendly and Sustainable Practices", to: "/hotels" },
  { label: "24/7 Security and Surveillance", to: "/hotels" },
  { label: "Pet-Friendly Accommodations", to: "/rooms" },
  { label: "Budget Travel Made Comfortable", to: "/rooms" },
  { label: "Modern Interiors with a Rustic Touch", to: "/hotels" },
  { label: "Quiet Zones for Relaxation", to: "/hotels" },
  { label: "Affordable Meal Plans and Breakfast Options", to: "/hotels" },
  { label: "Safety Features for Solo Female Travelers", to: "/rooms" },
  { label: "Flexible Check-in/Check-out Options", to: "/rooms" },
  { label: "Fast and Reliable Wi-Fi Everywhere", to: "/#ourFacilities" },
];

export const ROOM_TYPE_OPTIONS: FilterOption[] = [
  { id: "rtPremium", label: "Premium Dorms", value: "premium-dorms" },
  { id: "rtDeluxe", label: "Deluxe Room", value: "deluxe-room" },
  { id: "rtSupreme", label: "Supreme Room", value: "supreme-room" },
];

export const ROOM_BATH_OPTIONS: FilterOption[] = [
  { id: "bath1", label: "1", value: "1" },
  { id: "bath3", label: "3", value: "3" },
];

export const ROOM_AMENITY_OPTIONS: FilterOption[] = [
  { id: "amCurtains", label: "Privacy Curtains on each bed", value: "curtains" },
  { id: "amWifi", label: "Free Wifi", value: "wifi" },
  { id: "amAc", label: "Air Conditioning", value: "ac" },
  { id: "amTv", label: "Television", value: "tv" },
  { id: "amParking", label: "Valet Parking", value: "parking" },
];

export const ROOM_SERVICE_OPTIONS: FilterOption[] = [
  { id: "rsParking", label: "Free Parking", value: "parking" },
  { id: "rsTaxi", label: "Taxi Booking", value: "taxi" },
  { id: "rsGuide", label: "Guide Booking", value: "guide" },
  { id: "rsElevator", label: "Elevator", value: "elevator" },
  { id: "rsRec", label: "24-Hour Reception", value: "reception" },
];

export const HOTEL_BATH_OPTIONS: FilterOption[] = [
  { id: "hBath1", label: "1", value: "1" },
  { id: "hBath2", label: "2", value: "2" },
];

export const HOTEL_AMENITY_OPTIONS: FilterOption[] = [
  { id: "haLockers", label: "Personal Lockers", value: "lockers" },
  { id: "haCurtains", label: "Privacy Curtains on each bed", value: "curtains" },
  { id: "haSmoke", label: "Smoke Detectors", value: "smoke" },
  { id: "haLighting", label: "Ambient Lighting", value: "lighting" },
  { id: "haMattress", label: "Premium Mattress & Pillows", value: "mattress" },
  { id: "haClean", label: "Expert Clean", value: "clean" },
  { id: "haTv", label: "Television", value: "tv" },
  { id: "haService", label: "24 Hour Service", value: "service" },
  { id: "haWifi", label: "Free Wifi", value: "wifi" },
  { id: "haParking", label: "Valet Parking", value: "parking" },
  { id: "haAc", label: "Air Conditioning", value: "ac" },
  { id: "haIron", label: "Ironing Table", value: "iron" },
];

export const HOTEL_SERVICE_OPTIONS: FilterOption[] = [
  { id: "hsPool", label: "Swimming Pool", value: "pool" },
  { id: "hsFitness", label: "Fitness Center", value: "fitness" },
  { id: "hsParking", label: "Free Parking", value: "parking" },
  { id: "hsTaxi", label: "Taxi Booking", value: "taxi" },
  { id: "hsAc", label: "Air Conditioning", value: "ac" },
  { id: "hsGuide", label: "Guide Booking", value: "guide" },
  { id: "hsReading", label: "Reading Rooms", value: "reading" },
  { id: "hsElevator", label: "Elevator", value: "elevator" },
  { id: "hsWifi", label: "Free Wi-Fi", value: "wifi" },
  { id: "hsTv", label: "Television", value: "tv" },
  { id: "hsRest", label: "On-Site Restaurant", value: "restaurant" },
  { id: "hsRec", label: "24-Hour Reception", value: "reception" },
];
