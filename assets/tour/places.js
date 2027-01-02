/* The stops on each tour. Every stop is one real 360° photo.
   name  : the button's wording
   photo : the file name in assets/tour/photos (without -4k.webp / -8k.webp)
   look  : which way you face first. 0 = left edge of the photo, 0.5 = middle, 1 = right edge.
           An optional second number tilts the view up (+) or down (-) in degrees.
   Photos: Poly Haven (polyhaven.com), free to use (CC0). They show similar places, not ORIS homes. */
window.OrisPlaces = {
  garden: [
    { name: "Living room", photo: "reading_room", look: [0.58, -5] },
    { name: "Bedroom", photo: "relax_inn_seaview_suite", look: [0.68, -6] },
    { name: "Covered terrace", photo: "veranda", look: [0.54, -4] },
    { name: "Shared garden", photo: "residential_garden", look: [0.58, 2] },
  ],
  townhouse: [
    { name: "Courtyard patio", photo: "qwantani_patio", look: [0.43, -2] },
    { name: "Dining room", photo: "cayley_interior", look: [0.24, -5] },
    { name: "Bedroom", photo: "hotel_room", look: [0.77, -7] },
    { name: "Bathroom", photo: "modern_bathroom", look: [0.47, -10] },
  ],
  villa: [
    { name: "Terrace", photo: "lythwood_terrace", look: [0.6, 1] },
    { name: "Living room", photo: "lythwood_lounge", look: [0.64, -3] },
    { name: "Bedroom", photo: "lythwood_room", look: [0.1, -6] },
    { name: "En suite", photo: "en_suite", look: [0.9, -5] },
  ],
  pooldeck: [
    { name: "Outdoor pool", photo: "pool", look: [0.26, -2] },
    { name: "Indoor pool", photo: "indoor_pool", look: [0.53, -8] },
    { name: "Rose garden", photo: "symmetrical_garden_02", look: [0.48, -2] },
    { name: "Planted walk", photo: "roof_garden", look: [0.51, 0] },
  ],
  arcade: [
    { name: "White arches", photo: "solitude_interior", look: [0.6, 0] },
    { name: "Garden cloister", photo: "bellapais_abbey_cloister", look: [0.66, 0] },
    { name: "Long gallery", photo: "historic_cloister_passage", look: [0.45, 0] },
    { name: "Stone columns", photo: "pillars", look: [0.45, 0] },
  ],
  lobby: [
    { name: "Entrance hall", photo: "entrance_hall", look: [0.61, 0] },
    { name: "Reception room", photo: "ballroom", look: [0.5, 0] },
    { name: "Residents' café", photo: "comfy_cafe", look: [0.6, -2] },
  ],
};
