/**
 * AKASIA - Base de Datos Central del Sitio
 * Toda la información de la web se configura directamente desde este archivo:
 *  - Teléfono de WhatsApp
 *  - Disponibilidad de cada collar (isSold: true / false)
 *  - Precios, medidas y fotos
 */

const DEFAULT_CONFIG = {
  brandName: "AKASIA",
  instagramHandle: "ak4sia_",
  instagramUrl: "https://www.instagram.com/ak4sia_/",
  // Número de WhatsApp receptor de pedidos (con código de país, sin espacios ni '+')
  whatsappNumber: "5491123992993",
  currency: "$",
  defaultPrice: "35.000",
  metaTitle: "AKASIA • Joyería de Autor & Piezas Únicas",
  metaDescription: "Piezas de joyería únicas hechas a mano. Estética 90s grunge-luxe, perlas barrocas, cadenas y dijes de autor. Catálogo exclusivo."
};

/**
 * ============================================================================
 * CONFIGURACIÓN DEL BANNER PRINCIPAL (PÁGINA PRINCIPAL)
 * ============================================================================
 * Puedes agregar o quitar rutas de fotos aquí libremente.
 * El banner superior se adapta AUTOMÁTICAMENTE a la cantidad de fotos que pongas
 * (sean 2, 5, 8 o cualquier cantidad), generando los slides y puntos de navegación.
 */
const MAIN_BANNER_IMAGES = [
  "assets/Banner Principal/banner-1.png",
  "assets/Banner Principal/banner-2.png",
  "assets/Banner Principal/banner-3.png",
  "assets/Banner Principal/banner-4.png",
  "assets/Banner Principal/banner-5.png"
];

/**
 * ============================================================================
 * CONFIGURACIÓN DE LOS BOTONES / TARJETAS DINÁMICAS DE DROPS (PÁGINA PRINCIPAL)
 * ============================================================================
 * Puedes agregar o quitar fotos libremente dentro de 'images' para cada Drop.
 * Cada botón se adapta AUTOMÁTICAMENTE a la cantidad de fotos que pongas
 * (sean más o menos de las actuales), calculando la rotación y los indicadores.
 */
const DROPS_PORTAL_CONFIG = [
  {
    id: "drop-1",
    title: "DROP 1",
    subtitle: "",
    badge: "DROP AGOTADO",
    badgeType: "sold", // 'available', 'sold' o 'coming-soon'
    buttonText: "EXPLORAR DROP 1",
    url: "drop-1.html",
    // Fotos dinámicas que rotan en la tarjeta del Drop 1 (dentro de assets/Botones Drops/Drop 1/):
    images: [
      "assets/Botones Drops/Drop 1/BotonDrop1-1.png",
      "assets/Botones Drops/Drop 1/BotonDrop1-2.png",
      "assets/Botones Drops/Drop 1/BotonDrop1-3.png",
      "assets/Botones Drops/Drop 1/BotonDrop1-4.png",
      "assets/Botones Drops/Drop 1/BotonDrop1-5.png"
    ]
  },
  {
    id: "drop-2",
    title: "DROP 2",
    subtitle: "",
    badge: "DROP DISPONIBLE",
    badgeType: "available",
    buttonText: "EXPLORAR DROP 2",
    url: "drop-2.html",
    // Fotos dinámicas que rotan en la tarjeta del Drop 2 (dentro de assets/Botones Drops/Drop 2/):
    images: [
      "assets/Botones Drops/Drop 2/BudaModelo.png",
      "assets/Botones Drops/Drop 2/CalaberaModelo.png",
      "assets/Botones Drops/Drop 2/CirceNaranjaModelo.png",
      "assets/Botones Drops/Drop 2/NebulaModelo.png",
      "assets/Botones Drops/Drop 2/OnyxModelo.png"
    ]
  },
  {
    id: "classics",
    title: "CLASSICS",
    subtitle: "",
    badge: "STOCK PERMANENTE",
    badgeType: "available",
    buttonText: "EXPLORAR CLASSICS",
    url: "clasicos.html",
    isCenteredRow: true,
    // Fotos dinámicas que rotan en la tarjeta de Classics (dentro de assets/Botones Drops/Classics/):
    images: [
      "assets/Botones Drops/Classics/CalipsoModelo.png",
      "assets/Botones Drops/Classics/ZetaModelo.png",
      "assets/Botones Drops/Classics/RosarioModelo.png",
      "assets/Botones Drops/Classics/SilonModelo.png"
    ]
  }
];

const NECKLACES_DATA = [
  {
    id: "artemisa",
    name: "ARTEMISA",
    length: "40 cm",
    diameter: "12,75 cm",
    price: "27.000",
    isSold: true,
    flatImage: "assets/collares/Drop 1/Artemisa/ArtemisaPrincipal.png",
    wornImage: "assets/collares/Drop 1/Artemisa/ArtemisaModelo.png"
  },
  {
    id: "ceres",
    name: "CERES",
    length: "70 cm",
    diameter: "22,28 cm",
    price: "20.000",
    isSold: true,
    flatImage: "assets/collares/Drop 1/Ceres/CeresPrincipal.png",
    wornImage: "assets/collares/Drop 1/Ceres/CeresModelo.png"
  },
  {
    id: "dione",
    name: "DIONE",
    length: "40 cm",
    diameter: "12,75 cm",
    price: "25.000",
    isSold: true,
    flatImage: "assets/collares/Drop 1/Dione/DionePrincipal.png",
    wornImage: "assets/collares/Drop 1/Dione/DioneModelo.png"
  },
  {
    id: "frida",
    name: "FRIDA",
    length: "40 cm",
    diameter: "12,75 cm",
    price: "35.000",
    isSold: true,
    flatImage: "assets/collares/Drop 1/Frida/FridaPrincipal.png",
    wornImage: "assets/collares/Drop 1/Frida/FridaModelo.png"
  },
  {
    id: "gaia",
    name: "GAIA",
    length: "70 cm",
    diameter: "22,28 cm",
    price: "23.500",
    isSold: true,
    flatImage: "assets/collares/Drop 1/Gaia/GaiaPrincipal.png",
    wornImage: "assets/collares/Drop 1/Gaia/GaiaModelo.png"
  },
  {
    id: "hestia",
    name: "HESTIA",
    length: "40 cm",
    diameter: "12,75 cm",
    price: "30.000",
    isSold: true,
    flatImage: "assets/collares/Drop 1/Hestia/HestiaPrincipal.png",
    wornImage: "assets/collares/Drop 1/Hestia/HestiaModelo.png"
  },
  {
    id: "isis",
    name: "ISIS",
    length: "35 cm",
    diameter: "11,15 cm",
    price: "35.000",
    isSold: true,
    flatImage: "assets/collares/Drop 1/Isis/IsisPrincipal.png",
    wornImage: "assets/collares/Drop 1/Isis/IsisModelo.png"
  },
  {
    id: "rhea",
    name: "RHEA",
    length: "40 cm",
    diameter: "12,75 cm",
    price: "35.000",
    isSold: true,
    flatImage: "assets/collares/Drop 1/Rhea/RheaPrincipal.png",
    wornImage: "assets/collares/Drop 1/Rhea/RheaModelo.png"
  },
  {
    id: "vesna",
    name: "VESNA",
    length: "40 cm",
    diameter: "12,75 cm",
    price: "35.000",
    isSold: true,
    flatImage: "assets/collares/Drop 1/Vesna/VesnaPrincipal.png",
    wornImage: "assets/collares/Drop 1/Vesna/VesnaModelo.png"
  },
  {
    id: "vesta",
    name: "VESTA",
    length: "40 cm",
    diameter: "12,75 cm",
    price: "35.000",
    isSold: true,
    flatImage: "assets/collares/Drop 1/Vesta/VestaPrincipal.png",
    wornImage: "assets/collares/Drop 1/Vesta/VestaModelo.png"
  }
];

/**
 * ============================================================================
 * DROP 2 - NUEVA COLECCIÓN DE EDICIÓN LIMITADA (HECHO A MANO)
 * ============================================================================
 * Nota: Las piezas de Drop 2 son de edición limitada (pueden hacerse 2 o 3
 * unidades según demanda, no son 1 of 1).
 * Cuando subas las fotos en modelo (<Nombre>Modelo.png), completá el campo
 * `wornImage` de cada collar y automáticamente se activará el efecto hover/tap
 * en las tarjetas y la pestaña "Puesto en Modelo" en el modal de detalle.
 * También podés completar `price`, `length` y `diameter` cuando los definas.
 */
const DROP_2_DATA = [
  {
    id: "astrea",
    name: "ASTREA",
    length: "47 cm",
    diameter: "14,96 cm",
    price: "35.000",
    isSold: true,
    flatImage: "assets/collares/Drop 2/Astrea/AstreaPrincipal.png",
    wornImage: "assets/collares/Drop 2/Astrea/AstreaModelo.png"
  },
  {
    id: "buda",
    name: "BUDA",
    length: "45 cm",
    diameter: "14,32 cm",
    price: "30.000",
    isSold: false,
    flatImage: "assets/collares/Drop 2/Buda/BudaPrincipal.png",
    wornImage: "assets/collares/Drop 2/Buda/BudaModelo.png"
  },
  {
    id: "calabera",
    name: "CALABERA",
    length: "40 cm",
    diameter: "12,73 cm",
    price: "35.000",
    isSold: false,
    flatImage: "assets/collares/Drop 2/Calabera/CalaberaPrincipal.png",
    wornImage: "assets/collares/Drop 2/Calabera/CalaberaModelo.png"
  },
  {
    id: "circe",
    name: "CIRCE",
    length: "38 cm",
    diameter: "12,10 cm",
    price: "25.000",
    isSold: false,
    flatImage: "assets/collares/Drop 2/Circecolores/CirceNaranjaPrincipal.png",
    wornImage: "assets/collares/Drop 2/Circecolores/CirceNaranjaModelo.png",
    colors: [
      {
        id: "turquesa",
        name: "Turquesa",
        hex: "#0fa99c",
        isSold: true,
        flatImage: "assets/collares/Drop 2/Circecolores/CirceTurquesaPrincipal.png",
        wornImage: "assets/collares/Drop 2/Circecolores/CirceTurquesaModelo.png"
      },
      {
        id: "blanco",
        name: "Blanco",
        hex: "#efe8d8",
        isSold: false,
        flatImage: "assets/collares/Drop 2/Circecolores/CirceBlancoPrincipal.png",
        wornImage: "assets/collares/Drop 2/Circecolores/CirceBlancoModelo.png"
      },
      {
        id: "crudo",
        name: "Crudo",
        hex: "#9c6b32",
        isSold: false,
        flatImage: "assets/collares/Drop 2/Circecolores/CirceCrudoPrincipal.png",
        wornImage: "assets/collares/Drop 2/Circecolores/CirceCrudoModelo.png"
      },
      {
        id: "fucsia",
        name: "Fucsia",
        hex: "#8e1f3a",
        isSold: true,
        flatImage: "assets/collares/Drop 2/Circecolores/CirceFucsiaPrincipal.png",
        wornImage: "assets/collares/Drop 2/Circecolores/CirceFucsiaModelo.png"
      },
      {
        id: "naranja",
        name: "Naranja",
        hex: "#e84c1e",
        isSold: false,
        flatImage: "assets/collares/Drop 2/Circecolores/CirceNaranjaPrincipal.png",
        wornImage: "assets/collares/Drop 2/Circecolores/CirceNaranjaModelo.png"
      },
      {
        id: "rosa",
        name: "Rosa",
        hex: "#e39a8e",
        isSold: false,
        flatImage: "assets/collares/Drop 2/Circecolores/CirceRosaPrincipal.png",
        wornImage: "assets/collares/Drop 2/Circecolores/CirceRosaModelo.png"
      }
    ]
  },
  {
    id: "dahlia",
    name: "DAHLIA",
    length: "37 cm",
    diameter: "11,78 cm",
    price: "30.000",
    isSold: false,
    flatImage: "assets/collares/Drop 2/Dahlia/DahliaPrincipal.png",
    wornImage: "assets/collares/Drop 2/Dahlia/DahliaModelo.png"
  },
  {
    id: "luma",
    name: "LUMA",
    length: "47 cm",
    diameter: "14,96 cm",
    price: "35.000",
    isSold: true,
    flatImage: "assets/collares/Drop 2/Luma/LumaPrincipal.png",
    wornImage: "assets/collares/Drop 2/Luma/LumaModelo.png"
  },
  {
    id: "nebula",
    name: "NEBULA",
    length: "40 cm",
    diameter: "12,73 cm",
    price: "35.000",
    isSold: true,
    flatImage: "assets/collares/Drop 2/Nebula/NebulaPrincipal.png",
    wornImage: "assets/collares/Drop 2/Nebula/NebulaModelo.png"
  },
  {
    id: "nexo",
    name: "NEXO",
    length: "40 cm",
    diameter: "12,73 cm",
    price: "35.000",
    isSold: true,
    flatImage: "assets/collares/Drop 2/Nexo/NexoPrincipal.png",
    wornImage: "assets/collares/Drop 2/Nexo/NexoModelo.png"
  },
  {
    id: "nyra",
    name: "NYRA",
    length: "40 cm",
    diameter: "12,73 cm",
    price: "30.000",
    isSold: false,
    flatImage: "assets/collares/Drop 2/Nyra/NyraPrincipal.png",
    wornImage: "assets/collares/Drop 2/Nyra/NyraModelo.png"
  },
  {
    id: "onyx",
    name: "ONYX",
    length: "38 cm",
    diameter: "12,10 cm",
    price: "30.000",
    isSold: false,
    flatImage: "assets/collares/Drop 2/Onyx/OnyxPrincipal.png",
    wornImage: "assets/collares/Drop 2/Onyx/OnyxModelo.png"
  },
  {
    id: "perlitas",
    name: "PERLITAS",
    length: "48 cm",
    diameter: "15,28 cm",
    price: "8.500",
    isSold: false,
    flatImage: "assets/collares/Drop 2/Perlitas/PerlitasPrincipal.png",
    wornImage: "assets/collares/Drop 2/Perlitas/PerlitasModelo.png"
  },
  {
    id: "rhea-verano",
    name: "RHEA VERANO",
    length: "40 cm",
    diameter: "12,73 cm",
    price: "35.000",
    isSold: false,
    flatImage: "assets/collares/Drop 2/RheaVerano/RheaVeranoPrincipal.png",
    wornImage: "assets/collares/Drop 2/RheaVerano/RheaVeranoModelo.png"
  },
  {
    id: "siena",
    name: "SIENA",
    length: "40 cm",
    diameter: "12,73 cm",
    price: "22.000",
    isSold: false,
    flatImage: "assets/collares/Drop 2/Siena/SienaPrincipal.png",
    wornImage: "assets/collares/Drop 2/Siena/SienaModelo.png"
  },
  {
    id: "sira",
    name: "SIRA",
    length: "40 cm",
    diameter: "12,73 cm",
    price: "35.000",
    isSold: false,
    flatImage: "assets/collares/Drop 2/Sira/SiraPrincipal.png",
    wornImage: "assets/collares/Drop 2/Sira/SiraModelo.png"
  },
  {
    id: "ziva",
    name: "ZIVA",
    length: "40 cm",
    diameter: "12,73 cm",
    price: "35.000",
    isSold: false,
    flatImage: "assets/collares/Drop 2/Ziva/ZivaPrincipal.png",
    wornImage: "assets/collares/Drop 2/Ziva/ZivaModelo.png"
  },
  {
    id: "zora",
    name: "ZORA",
    length: "38 cm",
    diameter: "12,10 cm",
    price: "35.000",
    isSold: false,
    flatImage: "assets/collares/Drop 2/Zora/ZoraPrincipal.png",
    wornImage: "assets/collares/Drop 2/Zora/ZoraModelo.png"
  }
];

/**
 * ============================================================================
 * CLÁSICOS - LÍNEA COMPLEMENTARIA Y PERMANENTE
 * ============================================================================
 * Collares complementarios diseñados para superponer con las piezas principales.
 * A diferencia de los Drops exclusivos (1 of 1), estas piezas tienen stock
 * permanente y se pueden encargar en cualquier momento vía WhatsApp.
 */
const CLASICOS_DATA = [
  {
    id: "alpha",
    name: "ALPHA",
    length: "40 cm",
    diameter: "12,73 cm",
    price: "10.000",
    isSold: false,
    isClassic: true,
    flatImage: "assets/collares/Clasicos/c.ALPHA/AlphaPrincipal.png",
    wornImage: "assets/collares/Clasicos/c.ALPHA/AlphaModelo.png"
  },
  {
    id: "beta",
    name: "BETA",
    length: "35 cm",
    diameter: "11,14 cm",
    price: "10.000",
    isSold: false,
    isClassic: true,
    flatImage: "assets/collares/Clasicos/c.BETA/BetaPrincipal.png",
    wornImage: "assets/collares/Clasicos/c.BETA/BetaModelo.png"
  },
  {
    id: "delta",
    name: "DELTA",
    length: "35 cm",
    diameter: "11,14 cm",
    price: "10.000",
    isSold: false,
    isClassic: true,
    flatImage: "assets/collares/Clasicos/c.DELTA/DeltaPrincipal.png",
    wornImage: "assets/collares/Clasicos/c.DELTA/DeltaModelo.png"
  },
  {
    id: "eta",
    name: "ETA",
    length: "35 cm",
    diameter: "11,14 cm",
    price: "10.000",
    isSold: false,
    isClassic: true,
    flatImage: "assets/collares/Clasicos/c.ETA/EtaPrincipal.png",
    wornImage: "assets/collares/Clasicos/c.ETA/EtaModelo.png"
  },
  {
    id: "gamma",
    name: "GAMMA",
    length: "30 cm",
    diameter: "9,55 cm",
    price: "10.000",
    isSold: false,
    isClassic: true,
    flatImage: "assets/collares/Clasicos/c.GAMMA/GammaPrincipal.png",
    wornImage: "assets/collares/Clasicos/c.GAMMA/GammaModelo.png"
  },
  {
    id: "kappa",
    name: "KAPPA",
    length: "35 cm",
    diameter: "11,14 cm",
    price: "10.000",
    isSold: false,
    isClassic: true,
    flatImage: "assets/collares/Clasicos/c.KAPPA/KappaPrincipal.png",
    wornImage: "assets/collares/Clasicos/c.KAPPA/KappaModelo.png"
  },
  {
    id: "rho",
    name: "RHO",
    length: "35 cm",
    diameter: "11,14 cm",
    price: "10.000",
    isSold: false,
    isClassic: true,
    flatImage: "assets/collares/Clasicos/c.RHO/RhoPrincipal.png",
    wornImage: "assets/collares/Clasicos/c.RHO/RhoModelo.png"
  },
  {
    id: "sigma",
    name: "SIGMA",
    length: "35 cm",
    diameter: "11,14 cm",
    price: "10.000",
    isSold: false,
    isClassic: true,
    flatImage: "assets/collares/Clasicos/c.SIGMA/SigmaPrincipal.png",
    wornImage: "assets/collares/Clasicos/c.SIGMA/SigmaModelo.png"
  },
  {
    id: "silon",
    name: "SILON",
    length: "36 cm",
    diameter: "11,46 cm",
    price: "10.000",
    isSold: false,
    isClassic: true,
    flatImage: "assets/collares/Clasicos/c.SILON/SilonPrincipal.png",
    wornImage: "assets/collares/Clasicos/c.SILON/SilonModelo.png"
  },
  {
    id: "zeta",
    name: "ZETA",
    length: "35 cm",
    diameter: "11,14 cm",
    price: "10.000",
    isSold: false,
    isClassic: true,
    flatImage: "assets/collares/Clasicos/c.ZETA/ZetaPrincipal.png",
    wornImage: "assets/collares/Clasicos/c.ZETA/ZetaModelo.png"
  },
  {
    id: "calaberita",
    name: "CALABERITA",
    length: "50 cm",
    diameter: "15,92 cm",
    price: "15.500",
    isSold: false,
    isClassic: true,
    flatImage: "assets/collares/Clasicos/Calaberita/CalaberitaPrincipal.png",
    wornImage: "assets/collares/Clasicos/Calaberita/CalaberitaModelo.png"
  },
  {
    id: "calipso",
    name: "CALIPSO",
    length: "50 cm",
    diameter: "15,92 cm",
    price: "15.500",
    isSold: false,
    isClassic: true,
    flatImage: "assets/collares/Clasicos/Calipso/CalipsoPrincipal.png",
    wornImage: "assets/collares/Clasicos/Calipso/CalipsoModelo.png"
  },
  {
    id: "daga-01",
    name: "DAGA 01",
    length: "50 cm",
    diameter: "15,92 cm",
    price: "15.500",
    isSold: false,
    isClassic: true,
    flatImage: "assets/collares/Clasicos/Daga.01/Daga.01Principal.png",
    wornImage: "assets/collares/Clasicos/Daga.01/Daga.01Modelo.png"
  },
  {
    id: "daga-02",
    name: "DAGA 02",
    length: "50 cm",
    diameter: "15,92 cm",
    price: "15.500",
    isSold: false,
    isClassic: true,
    flatImage: "assets/collares/Clasicos/Daga.02/Daga.02Principal.png",
    wornImage: "assets/collares/Clasicos/Daga.02/Dag.02Modelo.png"
  },
  {
    id: "marija",
    name: "MARIJA",
    length: "60 cm",
    diameter: "19,10 cm",
    price: "15.500",
    isSold: false,
    isClassic: true,
    flatImage: "assets/collares/Clasicos/Marija/MarijaPrincipal.png",
    wornImage: "assets/collares/Clasicos/Marija/MarijaModelo.png"
  },
  {
    id: "clasico-rosario",
    name: "ROSARIO",
    length: "70 cm",
    diameter: "22,28 cm",
    price: "8.500",
    isSold: false,
    isClassic: true,
    flatImage: "assets/collares/Clasicos/Rosario/RosarioPrincipal.png",
    wornImage: "assets/collares/Clasicos/Rosario/RosarioModelo.png"
  }
];

const LOOKBOOK_GALLERY = [];

// Exponer en el objeto global (compatible con file:// y servidores web)
window.DEFAULT_CONFIG = DEFAULT_CONFIG;
window.MAIN_BANNER_IMAGES = MAIN_BANNER_IMAGES;
window.DROPS_PORTAL_CONFIG = DROPS_PORTAL_CONFIG;
window.NECKLACES_DATA = NECKLACES_DATA;
window.DROP_2_DATA = DROP_2_DATA;
window.CLASICOS_DATA = CLASICOS_DATA;
window.LOOKBOOK_GALLERY = LOOKBOOK_GALLERY;
