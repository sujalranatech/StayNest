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
  city?: string;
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
  city?: string;
  image: string;
}

export function inferCityFromLocation(location = "", fallback = "Vadodara"): string {
  const primary = location.split("(")[0].toLowerCase();
  if (primary.includes("ekta nagar") || primary.includes("kevadia")) return "Ekta Nagar";
  if (primary.includes("jambughoda")) return "Jambughoda";
  if (primary.includes("godhra")) return "Godhra";
  if (primary.includes("vadodara")) return "Vadodara";
  return fallback;
}

export function inferAttractionCity(att: Pick<AttractionData, "name" | "city">): string {
  if (att.city) return att.city;
  const n = att.name.toLowerCase();
  if (n.includes("unity") || n.includes("shoolpaneshwar") || n.includes("sulpaneshvar")) return "Ekta Nagar";
  if (n.includes("jambughoda")) return "Jambughoda";
  if (n.includes("pavagadh") || n.includes("champaner") || n.includes("godhra")) return "Godhra";
  return "Vadodara";
}

export interface CityData {
  name: string;
  subtitle: string;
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

const MARRIOTT_EXTERIORS = {
  fernVadodara:
    "https://cache.marriott.com//is/image/marriotts7prod/se-bdqfv-exterior-night-27897:Wide-Hor?output-quality=90&interpolation=progressive-bilinear&downsize=1600px:*",
  fernResidencyVadodara:
    "https://cache.marriott.com//is/image/marriotts7prod/se-bdqrv-lobby-20426:Wide-Hor?output-quality=90&interpolation=progressive-bilinear&downsize=1600px:*",
  fairfieldVadodara:
    "https://cache.marriott.com//is/image/marriotts7prod/fi-bdqfi-facade-42344:Wide-Hor?output-quality=90&interpolation=progressive-bilinear&downsize=1600px:*",
  fourPointsVadodara:
    "https://cache.marriott.com//is/image/marriotts7prod/fp-bdqvf-facade-34015:Wide-Hor?output-quality=90&interpolation=progressive-bilinear&downsize=1600px:*",
  fernAlkapuri:
    "https://cache.marriott.com//is/image/marriotts7prod/se-bdqfa-exterior-22808:Wide-Hor?output-quality=90&interpolation=progressive-bilinear&downsize=1600px:*",
  courtyardVadodara:
    "https://cache.marriott.com//is/image/marriotts7prod/cy-bdqcc-exterior-view-30036:Wide-Hor?output-quality=90&interpolation=progressive-bilinear&downsize=1600px:*",
  bhanuFernJambughoda:
    "https://cache.marriott.com//is/image/marriotts7prod/se-bdqfb-exterior-22413:Wide-Hor?output-quality=90&interpolation=progressive-bilinear&downsize=1600px:*",
  fernSardarSarovar:
    "https://cache.marriott.com//is/image/marriotts7prod/se-bdqrs-exterior-24313:Wide-Hor?output-quality=90&interpolation=progressive-bilinear&downsize=1600px:*",
  fernGodhra:
    "https://cache.marriott.com//is/image/marriotts7prod/se-bdqrg-exterior-37182:Wide-Hor?output-quality=90&interpolation=progressive-bilinear&downsize=1600px:*",
};

const MARRIOTT_ROOMS = {
  fernVadodara:
    "https://cache.marriott.com//is/image/marriotts7prod/se-bdqfv-classic-bedroom-22508:Wide-Hor?output-quality=90&interpolation=progressive-bilinear&downsize=1600px:*",
  fernResidencyVadodara:
    "https://cache.marriott.com//is/image/marriotts7prod/se-bdqrv-green-king-bedroom-12682:Wide-Hor?output-quality=90&interpolation=progressive-bilinear&downsize=1600px:*",
  fairfieldVadodara:
    "https://cache.marriott.com//is/image/marriotts7prod/fi-bdqfi-king-city-view-39291:Wide-Hor?output-quality=90&interpolation=progressive-bilinear&downsize=1600px:*",
  fourPointsVadodara:
    "https://cache.marriott.com//content/dam/marriott-renditions/BDQVF/bdqvf-room-6818-hor-wide.jpg?output-quality=90&interpolation=progressive-bilinear&downsize=1600px:*",
  fernAlkapuri:
    "https://cache.marriott.com//is/image/marriotts7prod/se-bdqfa-king-bed-35923:Wide-Hor?output-quality=90&interpolation=progressive-bilinear&downsize=1600px:*",
  courtyardVadodara:
    "https://cache.marriott.com//is/image/marriotts7prod/cy-bdqcc-deluxe-king-room-35445:Wide-Hor?output-quality=90&interpolation=progressive-bilinear&downsize=1600px:*",
  bhanuFernJambughoda:
    "https://cache.marriott.com//is/image/marriotts7prod/se-bdqfb-king-bed-23252:Wide-Hor?output-quality=90&interpolation=progressive-bilinear&downsize=1600px:*",
  fernSardarSarovar:
    "https://cache.marriott.com//is/image/marriotts7prod/se-bdqrs-two-twin-32646:Wide-Hor?output-quality=90&interpolation=progressive-bilinear&downsize=1600px:*",
  fernGodhra:
    "https://cache.marriott.com//is/image/marriotts7prod/se-bdqrg-king-bed-19818:Wide-Hor?output-quality=90&interpolation=progressive-bilinear&downsize=1600px:*",
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 1,
    image: MARRIOTT_EXTERIORS.courtyardVadodara,
    alt: "Courtyard by Marriott Vadodara",
    subtitle: "Welcome to Nivasa",
    title: "Find your nest. Make it memorable.",
    ctaLabel: "EXPLORE HOTELS",
    ctaTo: "/hotels",
  },
  {
    id: 2,
    image: MARRIOTT_EXTERIORS.bhanuFernJambughoda,
    alt: "Bhanu The Fern Forest Resort & Spa Jambughoda",
    subtitle: "Curated Retreats",
    title: "Peaceful getaways. Meaningful experiences.",
    ctaLabel: "VIEW HOTELS",
    ctaTo: "/hotels",
  },
  {
    id: 3,
    image: MARRIOTT_EXTERIORS.fairfieldVadodara,
    alt: "Fairfield by Marriott Vadodara",
    subtitle: "Vadodara & Beyond",
    title: "Spaces crafted for unhurried rest.",
    ctaLabel: "BOOK NOW",
    ctaTo: "/hotels",
  },
];

export const STATS = [
  { number: "100%", desc: "Facilities and Hygiene Check" },
  { number: "9", desc: "Curated Hotels in Vadodara & Gujarat" },
  { number: "98%", desc: "Our clients are satisfied" },
];

export const HOTELS: HotelData[] = [
  {
    slug: "the-fern-vadodara",
    name: "The Fern Vadodara, Series by Marriott",
    city: "Vadodara",
    location: "Vadodara, Gujarat, India (3.4 km from center)",
    shortLocation: "Vadodara · 3.4 km",
    description:
      "Business meets eco-smart style in the beating heart of Vadodara's Gateway to the Golden Corridor. Enjoy contemporary rooms, signature dining, and effortless access to the city's commercial hubs.",
    cardImage: MARRIOTT_EXTERIORS.fernVadodara,
    gallery: [MARRIOTT_EXTERIORS.fernVadodara, MARRIOTT_ROOMS.fernVadodara],
    amenities: ["Free WiFi", "On-Site Dining", "Fitness Center", "Valet Parking", "24/7 Concierge"],
    mapEmbedUrl: "https://www.google.com/maps?q=The%20Fern%20Vadodara%20Gujarat&z=13&output=embed",
  },
  {
    slug: "the-fern-residency-vadodara",
    name: "The Fern Residency Vadodara, Series by Marriott",
    city: "Vadodara",
    location: "Vadodara, Gujarat, India (3.4 km from center)",
    shortLocation: "Vadodara · 3.4 km",
    description:
      "Explore Vadodara from our city-center base, steps from the railway station and bustling Alkapuri. Thoughtfully designed rooms with eco-friendly hospitality.",
    cardImage: MARRIOTT_EXTERIORS.fernResidencyVadodara,
    gallery: [MARRIOTT_EXTERIORS.fernResidencyVadodara, MARRIOTT_ROOMS.fernResidencyVadodara],
    amenities: ["Free WiFi", "Breakfast Available", "Air Conditioning", "24/7 Reception", "Room Service"],
    mapEmbedUrl: "https://www.google.com/maps?q=The%20Fern%20Residency%20Vadodara&z=13&output=embed",
  },
  {
    slug: "fairfield-by-marriott-vadodara",
    name: "Fairfield by Marriott Vadodara",
    city: "Vadodara",
    location: "RC Dutt Road, Alkapuri, Vadodara, Gujarat, India (4.0 km)",
    shortLocation: "Alkapuri, Vadodara · 4.0 km",
    description:
      "Stylish hotel in Vadodara city center with modern rooms, an on-site restaurant and a fitness center. Ideal for both corporate travelers and weekend getaways.",
    cardImage: MARRIOTT_EXTERIORS.fairfieldVadodara,
    gallery: [MARRIOTT_EXTERIORS.fairfieldVadodara, MARRIOTT_ROOMS.fairfieldVadodara],
    amenities: ["Free WiFi", "Fitness Center", "On-Site Restaurant", "Breakfast Included", "Meeting Rooms"],
    mapEmbedUrl: "https://www.google.com/maps?q=Fairfield%20by%20Marriott%20Vadodara&z=13&output=embed",
  },
  {
    slug: "four-points-by-sheraton-vadodara",
    name: "Four Points by Sheraton Vadodara",
    city: "Vadodara",
    location: "Vadodara, Gujarat, India (4.2 km from center)",
    shortLocation: "Vadodara · 4.2 km",
    description:
      "Unlock unforgettable stays in central Vadodara with spacious guest rooms, high-speed Wi-Fi, curated dining, and dedicated event spaces.",
    cardImage: MARRIOTT_EXTERIORS.fourPointsVadodara,
    gallery: [MARRIOTT_EXTERIORS.fourPointsVadodara, MARRIOTT_ROOMS.fourPointsVadodara],
    amenities: ["Free WiFi", "Fitness Center", "On-Site Restaurant", "Free Parking", "24/7 Room Service"],
    mapEmbedUrl: "https://www.google.com/maps?q=Four%20Points%20by%20Sheraton%20Vadodara&z=13&output=embed",
  },
  {
    slug: "the-fern-residency-alkapuri",
    name: "The Fern Residency Vadodara, Alkapuri, Series by Marriott",
    city: "Vadodara",
    location: "Alkapuri, Vadodara, Gujarat, India (4.2 km)",
    shortLocation: "Alkapuri, Vadodara · 4.2 km",
    description:
      "Perfectly placed in Alkapuri, explore everything Vadodara has to offer right from our doorstep with comfortable contemporary rooms and attentive service.",
    cardImage: MARRIOTT_EXTERIORS.fernAlkapuri,
    gallery: [MARRIOTT_EXTERIORS.fernAlkapuri, MARRIOTT_ROOMS.fernAlkapuri],
    amenities: ["Free WiFi", "Breakfast Available", "Air Conditioning", "Valet Parking", "24/7 Concierge"],
    mapEmbedUrl: "https://www.google.com/maps?q=Alkapuri%20Vadodara%20Gujarat&z=13&output=embed",
  },
  {
    slug: "courtyard-by-marriott-vadodara",
    name: "Courtyard by Marriott Vadodara",
    city: "Vadodara",
    location: "Sarabhai Campus, Alembic Road, Vadodara, Gujarat, India (4.7 km)",
    shortLocation: "Alembic Road, Vadodara · 4.7 km",
    description:
      "Upscale hospitality in Vadodara featuring refined rooms and suites, a serene pool, fitness center, and signature dining experiences.",
    cardImage: MARRIOTT_EXTERIORS.courtyardVadodara,
    gallery: [MARRIOTT_EXTERIORS.courtyardVadodara, MARRIOTT_ROOMS.courtyardVadodara],
    amenities: ["Swimming Pool", "Fitness Center", "Signature Dining", "Free WiFi", "Valet Parking", "Spa & Lounge"],
    mapEmbedUrl: "https://www.google.com/maps?q=Courtyard%20by%20Marriott%20Vadodara&z=13&output=embed",
  },
  {
    slug: "bhanu-the-fern-jambughoda",
    name: "Bhanu The Fern Forest Resort & Spa Jambughoda, Series by Marriott",
    city: "Jambughoda",
    location: "Jambughoda, Gujarat, India (53.4 km from Vadodara)",
    shortLocation: "Jambughoda · 53.4 km",
    description:
      "Escape to Bhanu The Fern, Jambughoda — amidst forests, lakes, and tranquil nature. Ideal for restorative retreats, family getaways, and wellness escapes.",
    cardImage: MARRIOTT_EXTERIORS.bhanuFernJambughoda,
    gallery: [MARRIOTT_EXTERIORS.bhanuFernJambughoda, MARRIOTT_ROOMS.bhanuFernJambughoda],
    amenities: ["Forest Spa", "Swimming Pool", "Nature Walks", "On-Site Dining", "Free Parking", "Free WiFi"],
    mapEmbedUrl: "https://www.google.com/maps?q=Bhanu%20The%20Fern%20Jambughoda&z=12&output=embed",
  },
  {
    slug: "the-fern-sardar-sarovar-ekta-nagar",
    name: "The Fern Sardar Sarovar Resort Ekta Nagar, Series by Marriott",
    city: "Ekta Nagar",
    location: "Ekta Nagar (Statue of Unity), Gujarat, India (67.3 km)",
    shortLocation: "Ekta Nagar · 67.3 km",
    description:
      "Centrally located resort in Ekta Nagar with 169 rooms, banquet halls, a swimming pool, spa, and a gym—minutes from the Statue of Unity.",
    cardImage: MARRIOTT_EXTERIORS.fernSardarSarovar,
    gallery: [MARRIOTT_EXTERIORS.fernSardarSarovar, MARRIOTT_ROOMS.fernSardarSarovar],
    amenities: ["Swimming Pool", "Spa & Wellness", "Fitness Center", "Banquet Halls", "Free WiFi", "Free Parking"],
    mapEmbedUrl: "https://www.google.com/maps?q=The%20Fern%20Sardar%20Sarovar%20Resort%20Ekta%20Nagar&z=12&output=embed",
  },
  {
    slug: "the-fern-residency-godhra",
    name: "The Fern Residency Godhra, Series by Marriott",
    city: "Godhra",
    location: "Godhra, Gujarat, India (69.8 km from Vadodara)",
    shortLocation: "Godhra · 69.8 km",
    description:
      "Stay near Godhra downtown with seamless Dahod Road access, perfect for business, leisure, and events with modern amenities and warm hospitality.",
    cardImage: MARRIOTT_EXTERIORS.fernGodhra,
    gallery: [MARRIOTT_EXTERIORS.fernGodhra, MARRIOTT_ROOMS.fernGodhra],
    amenities: ["Free WiFi", "On-Site Restaurant", "Event Spaces", "Free Parking", "24/7 Reception"],
    mapEmbedUrl: "https://www.google.com/maps?q=The%20Fern%20Residency%20Godhra&z=12&output=embed",
  },
];

export const ROOMS: RoomData[] = [
  {
    slug: "fern-vadodara-winter-green",
    name: "Winter Green King Room",
    hotelName: "The Fern Vadodara, Series by Marriott",
    location: "Vadodara, Gujarat, India",
    beds: "1 King Bed",
    baths: 1,
    bathsLabel: "1 Bath",
    price: 5700,
    priceFormatted: "₹ 5,700 /night",
    priceDisplay: "₹5,700 / night",
    shortDescription: "Eco-smart king room in the heart of Vadodara's Golden Corridor with modern workspace and dining access.",
    description: "Designed for business and leisure travelers, featuring eco-smart amenities, plush king bedding, high-speed Wi-Fi, and 24-hour room service.",
    cardImage: MARRIOTT_ROOMS.fernVadodara,
    gallery: [MARRIOTT_ROOMS.fernVadodara, MARRIOTT_EXTERIORS.fernVadodara],
    amenities: ["Free Wifi", "Air Conditioning", "Television", "24 Hour Service", "Expert Clean"],
    filterAmenities: ["wifi", "ac", "tv", "service", "clean"],
    filterServices: ["parking", "taxi", "reception"],
    mapEmbedUrl: "https://www.google.com/maps?q=The%20Fern%20Vadodara%20Gujarat&z=13&output=embed",
  },
  {
    slug: "fern-residency-vadodara-green-king",
    name: "Green King Room",
    hotelName: "The Fern Residency Vadodara, Series by Marriott",
    location: "Vadodara, Gujarat, India",
    beds: "1 King Bed",
    baths: 1,
    bathsLabel: "1 Bath",
    price: 4275,
    priceFormatted: "₹ 4,275 /night",
    priceDisplay: "₹4,275 / night",
    shortDescription: "City-center king room steps from the railway station and Alkapuri with warm modern interiors.",
    description: "Relax in a quiet city-center room offering crisp linens, a dedicated work desk, and complimentary high-speed Wi-Fi.",
    cardImage: MARRIOTT_ROOMS.fernResidencyVadodara,
    gallery: [MARRIOTT_ROOMS.fernResidencyVadodara, MARRIOTT_EXTERIORS.fernResidencyVadodara],
    amenities: ["Free Wifi", "Air Conditioning", "Television", "24 Hour Service", "Expert Clean"],
    filterAmenities: ["wifi", "ac", "tv", "service", "clean"],
    filterServices: ["parking", "reception", "elevator"],
    mapEmbedUrl: "https://www.google.com/maps?q=The%20Fern%20Residency%20Vadodara&z=13&output=embed",
  },
  {
    slug: "fairfield-vadodara-king-city-view",
    name: "King Room, City View",
    hotelName: "Fairfield by Marriott Vadodara",
    location: "Alkapuri, Vadodara, Gujarat, India",
    beds: "1 King Bed",
    baths: 1,
    bathsLabel: "1 Bath",
    price: 6650,
    priceFormatted: "₹ 6,650 /night",
    priceDisplay: "₹6,650 / night",
    shortDescription: "Modern city-view king room in central Alkapuri with fitness center and restaurant access.",
    description: "Enjoy elevated city views, signature Fairfield bedding, ergonomic workspace, and easy access to Vadodara's central business district.",
    cardImage: MARRIOTT_ROOMS.fairfieldVadodara,
    gallery: [MARRIOTT_ROOMS.fairfieldVadodara, MARRIOTT_EXTERIORS.fairfieldVadodara],
    amenities: ["Free Wifi", "Air Conditioning", "Television", "Fitness Center", "Expert Clean"],
    filterAmenities: ["wifi", "ac", "tv", "clean"],
    filterServices: ["parking", "fitness", "restaurant", "reception"],
    mapEmbedUrl: "https://www.google.com/maps?q=Fairfield%20by%20Marriott%20Vadodara&z=13&output=embed",
  },
  {
    slug: "four-points-vadodara-deluxe-room",
    name: "Deluxe Guest Room",
    hotelName: "Four Points by Sheraton Vadodara",
    location: "Vadodara, Gujarat, India",
    beds: "1 King Bed",
    baths: 1,
    bathsLabel: "1 Bath",
    price: 4750,
    priceFormatted: "₹ 4,750 /night",
    priceDisplay: "₹4,750 / night",
    shortDescription: "Contemporary deluxe room with Four Points Comfort Bed, smart TV, and 24-hour dining.",
    description: "Unwind in a sleek, spacious room designed for effortless comfort with fast Wi-Fi, plush bedding, and modern bath amenities.",
    cardImage: MARRIOTT_ROOMS.fourPointsVadodara,
    gallery: [MARRIOTT_ROOMS.fourPointsVadodara, MARRIOTT_EXTERIORS.fourPointsVadodara],
    amenities: ["Free Wifi", "Air Conditioning", "Television", "24 Hour Service", "Free Parking"],
    filterAmenities: ["wifi", "ac", "tv", "service", "parking"],
    filterServices: ["parking", "restaurant", "reception"],
    mapEmbedUrl: "https://www.google.com/maps?q=Four%20Points%20by%20Sheraton%20Vadodara&z=13&output=embed",
  },
  {
    slug: "fern-alkapuri-winter-green",
    name: "Alkapuri Winter Green Room",
    hotelName: "The Fern Residency Vadodara, Alkapuri, Series by Marriott",
    location: "Alkapuri, Vadodara, Gujarat, India",
    beds: "1 King Bed",
    baths: 1,
    bathsLabel: "1 Bath",
    price: 4750,
    priceFormatted: "₹ 4,750 /night",
    priceDisplay: "₹4,750 / night",
    shortDescription: "Well-appointed Alkapuri room steps from shopping, dining, and business landmarks.",
    description: "Perfectly placed in Alkapuri, this bright room blends eco-conscious design with restful bedding and attentive concierge support.",
    cardImage: MARRIOTT_ROOMS.fernAlkapuri,
    gallery: [MARRIOTT_ROOMS.fernAlkapuri, MARRIOTT_EXTERIORS.fernAlkapuri],
    amenities: ["Free Wifi", "Air Conditioning", "Television", "Valet Parking", "Expert Clean"],
    filterAmenities: ["wifi", "ac", "tv", "parking", "clean"],
    filterServices: ["parking", "taxi", "reception"],
    mapEmbedUrl: "https://www.google.com/maps?q=Alkapuri%20Vadodara%20Gujarat&z=13&output=embed",
  },
  {
    slug: "courtyard-vadodara-deluxe-suite",
    name: "Courtyard Deluxe King Suite",
    hotelName: "Courtyard by Marriott Vadodara",
    location: "Alembic Road, Vadodara, Gujarat, India",
    beds: "1 King Bed",
    baths: 1,
    bathsLabel: "1 Bath",
    price: 9024,
    priceFormatted: "₹ 9,024 /night",
    priceDisplay: "₹9,024 / night",
    shortDescription: "Upscale Courtyard room at Sarabhai Campus with pool, lounge, and signature dining access.",
    description: "Experience Courtyard by Marriott's flagship Vadodara hospitality with refined interiors, plush king bedding, and resort-style pool access.",
    cardImage: MARRIOTT_ROOMS.courtyardVadodara,
    gallery: [MARRIOTT_ROOMS.courtyardVadodara, MARRIOTT_EXTERIORS.courtyardVadodara],
    amenities: ["Swimming Pool", "Free Wifi", "Air Conditioning", "24 Hour Service", "Valet Parking"],
    filterAmenities: ["wifi", "ac", "tv", "service", "parking"],
    filterServices: ["pool", "fitness", "restaurant", "reception"],
    mapEmbedUrl: "https://www.google.com/maps?q=Courtyard%20by%20Marriott%20Vadodara&z=13&output=embed",
  },
  {
    slug: "bhanu-fern-jambughoda-forest-villa",
    name: "Forest Retreat Cottage & Spa",
    hotelName: "Bhanu The Fern Forest Resort & Spa Jambughoda, Series by Marriott",
    location: "Jambughoda, Gujarat, India",
    beds: "1 King Bed",
    baths: 1,
    bathsLabel: "1 Bath",
    price: 10924,
    priceFormatted: "₹ 10,924 /night",
    priceDisplay: "₹10,924 / night",
    shortDescription: "Tranquil forest resort stay in Jambughoda surrounded by lakes, greenery, and full spa access.",
    description: "Set amidst lush Jambughoda forests and lakes, unwind in a spacious resort cottage with private sit-out, spa, and pool access.",
    cardImage: MARRIOTT_ROOMS.bhanuFernJambughoda,
    gallery: [MARRIOTT_ROOMS.bhanuFernJambughoda, MARRIOTT_EXTERIORS.bhanuFernJambughoda],
    amenities: ["Forest Spa", "Swimming Pool", "Free Wifi", "Air Conditioning", "24 Hour Service"],
    filterAmenities: ["wifi", "ac", "tv", "service", "clean"],
    filterServices: ["pool", "parking", "guide", "restaurant"],
    mapEmbedUrl: "https://www.google.com/maps?q=Bhanu%20The%20Fern%20Jambughoda&z=12&output=embed",
  },
  {
    slug: "fern-sardar-sarovar-ekta-nagar-suite",
    name: "Ekta Nagar Resort Suite",
    hotelName: "The Fern Sardar Sarovar Resort Ekta Nagar, Series by Marriott",
    location: "Ekta Nagar, Gujarat, India",
    beds: "2 Twin Beds",
    baths: 1,
    bathsLabel: "1 Bath",
    price: 7124,
    priceFormatted: "₹ 7,124 /night",
    priceDisplay: "₹7,124 / night",
    shortDescription: "Spacious Ekta Nagar resort room with swimming pool, spa, and gym near the Statue of Unity.",
    description: "Stay minutes from Sardar Sarovar & Statue of Unity in a well-appointed resort suite with pool, spa, and banquet amenities.",
    cardImage: MARRIOTT_ROOMS.fernSardarSarovar,
    gallery: [MARRIOTT_ROOMS.fernSardarSarovar, MARRIOTT_EXTERIORS.fernSardarSarovar],
    amenities: ["Swimming Pool", "Spa & Wellness", "Free Wifi", "Air Conditioning", "Free Parking"],
    filterAmenities: ["wifi", "ac", "tv", "parking", "clean"],
    filterServices: ["pool", "fitness", "restaurant", "reception"],
    mapEmbedUrl: "https://www.google.com/maps?q=The%20Fern%20Sardar%20Sarovar%20Resort%20Ekta%20Nagar&z=12&output=embed",
  },
  {
    slug: "fern-godhra-winter-green",
    name: "Godhra Winter Green Room",
    hotelName: "The Fern Residency Godhra, Series by Marriott",
    location: "Godhra, Gujarat, India",
    beds: "1 King Bed",
    baths: 1,
    bathsLabel: "1 Bath",
    price: 5319,
    priceFormatted: "₹ 5,319 /night",
    priceDisplay: "₹5,319 / night",
    shortDescription: "Modern downtown Godhra stay with seamless Dahod Road access for business and leisure.",
    description: "Enjoy restful comfort near Godhra downtown with high-speed Wi-Fi, on-site restaurant, and 24-hour front desk service.",
    cardImage: MARRIOTT_ROOMS.fernGodhra,
    gallery: [MARRIOTT_ROOMS.fernGodhra, MARRIOTT_EXTERIORS.fernGodhra],
    amenities: ["Free Wifi", "Air Conditioning", "Television", "Free Parking", "24 Hour Service"],
    filterAmenities: ["wifi", "ac", "tv", "parking", "service"],
    filterServices: ["parking", "restaurant", "reception"],
    mapEmbedUrl: "https://www.google.com/maps?q=The%20Fern%20Residency%20Godhra&z=12&output=embed",
  },
];

export const FACILITIES: FacilityData[] = [
  { title: "Taxi Booking", icon: "hicon hicon-taxi-service" },
  { title: "Guide Booking", icon: "hicon hicon-mmb-account" },
  { title: "Free Wi-Fi", icon: "hicon hicon-wifi" },
  { title: "Air Conditioning", icon: "hicon hicon-air-conditioning" },
  { title: "Television", icon: "hicon hicon-satellite-television" },
  { title: "24-Hour Reception", icon: "hicon hicon-24hour-room-service" },
  { title: "On-Site Dining", icon: "hicon hicon-assembly-restaurant" },
  { title: "Fitness Center", icon: "hicon hicon-coffee-shop" },
  { title: "Free Parking", icon: "hicon hicon-valet-parking" },
  { title: "Expert Clean", icon: "hicon hicon-solid-cleanliness" },
  { title: "Swimming Pool", icon: "hicon hicon-elevator" },
  { title: "Instant Room Service", icon: "hicon hicon-room-service" },
];

export const ATTRACTIONS: AttractionData[] = [
  { name: "Lakshmi Vilas Palace", city: "Vadodara", image: "/assets/images/attractions/lakshmi-vilas-palace.webp" },
  { name: "Statue Of Unity", city: "Ekta Nagar", image: "/assets/images/attractions/statue-of-unity.webp" },
  { name: "Sayaji Baug", city: "Vadodara", image: "/assets/images/attractions/sayaji-baug.webp" },
  { name: "Sursagar Lake", city: "Vadodara", image: "/assets/images/attractions/sursagar-lake.webp" },
  { name: "Champaner-Pavagadh", city: "Godhra", image: "/assets/images/attractions/pavagadh.webp" },
  { name: "Jambughoda Sanctuary", city: "Jambughoda", image: "/assets/images/attractions/jambughoda.webp" },
  { name: "Baroda Museum", city: "Vadodara", image: "/assets/images/attractions/baroda-museum.webp" },
  { name: "EME Temple", city: "Vadodara", image: "/assets/images/attractions/eme-temple.webp" },
  { name: "Shoolpaneshwar Sanctuary", city: "Ekta Nagar", image: "/assets/images/attractions/sulpaneshvar.webp" },
];

export const ATTRACTION_LIST_GRID: AttractionData[] = ATTRACTIONS;

export const CITIES: CityData[] = [
  {
    name: "Vadodara",
    subtitle: "Heritage, Gardens & Urban Stays",
    image: "/assets/images/cities/vadodara.webp",
  },
  {
    name: "Ekta Nagar",
    subtitle: "Statue of Unity & Narmada Valley",
    image: "/assets/images/cities/ekta-nagar.webp",
  },
  {
    name: "Jambughoda",
    subtitle: "Forest Sanctuary & Spa Retreats",
    image: "/assets/images/cities/jambughoda.webp",
  },
  {
    name: "Godhra",
    subtitle: "Panchmahal Gateway & Heritage",
    image: "/assets/images/cities/godhra.webp",
  },
];

export const EXPLORE_STAY_CARDS = [
  {
    title: "Curated City & Resort Stays",
    desc: "Choose from 9 Marriott-affiliated hotels and resorts across Vadodara, Jambughoda, Ekta Nagar, and Godhra.",
  },
  {
    title: "Prime Location",
    desc: "Stay close to Alkapuri, railway station, business corridors, and the Statue of Unity.",
  },
  {
    title: "Facilities & Services",
    desc: "Access on-site dining, swimming pools, spas, fitness centers, and 24/7 concierge service.",
  },
];

export const ABOUT_STRENGTHS = [
  { title: "Great travel experiences", icon: "hicon hicon-150 hicon-confirmation-instant" },
  { title: "Competitive pricing offers", icon: "hicon hicon-150 hicon-menu-price-display" },
  { title: "Flexible itinerary options", icon: "hicon hicon-150 hicon-pay-on-checkin" },
  { title: "Leading industry reputation", icon: "hicon hicon-150 hicon-agoda-price-guarante" },
];

export const NOTABLE_LUXURIES: { label: string; to: string }[] = [
  { label: "Eco-Smart Luxury", to: "/hotels" },
  { label: "Alkapuri City Center", to: "/hotels" },
  { label: "Forest & Lake Resorts", to: "/hotels" },
  { label: "Statue of Unity Access", to: "/destinations" },
  { label: "Fitness & Wellness Spas", to: "/hotels" },
  { label: "24/7 Concierge Service", to: "/hotels" },
  { label: "Swimming Pools", to: "/hotels" },
  { label: "On-Site Signature Dining", to: "/hotels" },
  { label: "Valet & Free Parking", to: "/hotels" },
  { label: "Fast and Reliable Wi-Fi", to: "/hotels" },
];

export const ROOM_TYPE_OPTIONS: FilterOption[] = [
  { id: "rtWinter", label: "Winter Green Room", value: "winter-green" },
  { id: "rtDeluxe", label: "Deluxe Room", value: "deluxe" },
  { id: "rtSuite", label: "Resort Suite", value: "suite" },
];

export const ROOM_BATH_OPTIONS: FilterOption[] = [
  { id: "bath1", label: "1", value: "1" },
  { id: "bath2", label: "2", value: "2" },
];

export const ROOM_AMENITY_OPTIONS: FilterOption[] = [
  { id: "amWifi", label: "Free Wifi", value: "wifi" },
  { id: "amAc", label: "Air Conditioning", value: "ac" },
  { id: "amTv", label: "Television", value: "tv" },
  { id: "amParking", label: "Valet Parking", value: "parking" },
  { id: "amClean", label: "Expert Clean", value: "clean" },
];

export const ROOM_SERVICE_OPTIONS: FilterOption[] = [
  { id: "rsParking", label: "Free Parking", value: "parking" },
  { id: "rsTaxi", label: "Taxi Booking", value: "taxi" },
  { id: "rsGuide", label: "Guide Booking", value: "guide" },
  { id: "rsPool", label: "Swimming Pool", value: "pool" },
  { id: "rsRec", label: "24-Hour Reception", value: "reception" },
];

export const HOTEL_BATH_OPTIONS: FilterOption[] = [
  { id: "hBath1", label: "1", value: "1" },
  { id: "hBath2", label: "2", value: "2" },
];

export const HOTEL_AMENITY_OPTIONS: FilterOption[] = [
  { id: "haClean", label: "Expert Clean", value: "clean" },
  { id: "haTv", label: "Television", value: "tv" },
  { id: "haService", label: "24 Hour Service", value: "service" },
  { id: "haWifi", label: "Free Wifi", value: "wifi" },
  { id: "haParking", label: "Valet Parking", value: "parking" },
  { id: "haAc", label: "Air Conditioning", value: "ac" },
];

export const HOTEL_SERVICE_OPTIONS: FilterOption[] = [
  { id: "hsPool", label: "Swimming Pool", value: "pool" },
  { id: "hsFitness", label: "Fitness Center", value: "fitness" },
  { id: "hsParking", label: "Free Parking", value: "parking" },
  { id: "hsRest", label: "On-Site Restaurant", value: "restaurant" },
  { id: "hsRec", label: "24-Hour Reception", value: "reception" },
];
