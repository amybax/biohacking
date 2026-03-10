
export const HEALTH_GOALS = [
  "Sleep Better",
  "Emotional Regulation",
  "Reduce Stress",
  "Improve Focus",
  "Perimenopause / Menopause symptom management",
  "Be more in control of my health",
  "Get pregnant",
  "Weight Management",
];

export const DATA_TRACKING_OPTIONS = [
  "Hormonal Data",
  "Emotional Data",
  "Physiological Data",
  "Metabolic Data (Continuous Glucose Monitor)",
  "Nutritional Data",
];

export const DATA_COLLECTION_PRODUCTS: {
  [key: string]: {
    name: string;
    url: string;
    description?: string;
    imageUrl: string;
    imageHint: string;
    price?: string;
    monthlyCost?: string;
    tags?: string[];
    notes?: string;
  }[];
} = {
  "Hormonal Data": [
    {
      name: "Mira",
      url: "https://shop.miracare.com/products/mira-hormone-monitor-ultra4-kit-mu",
      price: "Starting at $179",
      notes: "Testing Wands $85/20 pack (~4-7 wands used per week)",
      imageUrl: "/images/mira.png?v=2",
      imageHint: "hormone monitor",
    },
    {
      name: "Oova",
      url: "https://shop.oova.life/en-US/shop/perimenopause",
      price: "$159",
      notes: "Test Strips ~$129 per cycle",
      imageUrl: "/images/oova.png?v=2",
      imageHint: "fertility test",
    },
    {
      name: "Inito",
      url: "https://www.inito.com/",
      price: "$119",
      notes: "Test Strips ~$49/15 pack",
      imageUrl: "/images/inito.png?v=2",
      imageHint: "fertility monitor",
    },
  ],
  "Emotional Data": [
    {
      name: "Daily Bean",
      url: "https://apps.apple.com/us/app/dailybean-simplest-journal/id1553223828",
      description: "App Store & Google Play",
      monthlyCost: "$3.99/month or $19.99/year",
      imageUrl: "/images/daily-bean.png?v=2",
      imageHint: "journal app",
    },
    {
      name: "Journal It!",
      url: "https://home.journalit.app/",
      description: "Desktop & App Store",
      monthlyCost: "$5.99/month or $35-40/year",
      imageUrl: "/images/journal-it.png?v=2",
      imageHint: "journaling app",
    },
    {
      name: "Daylio",
      url: "https://daylio.net/",
      description: "App Store & Google Play",
      monthlyCost: "$4.99/month or $35.99/year",
      imageUrl: "/images/daylio.png?v=2",
      imageHint: "mood tracker",
    },
  ],
  "Physiological Data": [
    {
      name: "Google Pixel Watch",
      url: "https://store.google.com/product/pixel_watch_2",
      price: "Starting at $169.99",
      monthlyCost: "$9.99/month for Fitbit Premium",
      tags: ["Google Employee Discount"],
      imageUrl: "/images/google-pixel-watch.png?v=2",
      imageHint: "smart watch",
    },
    {
      name: "Apple Watch",
      url: "https://www.apple.com/watch/",
      price: "Starting at $249",
      imageUrl: "/images/apple-watch.png?v=2",
      imageHint: "apple smart watch",
    },
    {
      name: "Fitbit",
      url: "https://www.fitbit.com/global/us/home",
      price: "Starting at $159.95",
      monthlyCost: "$9.99/month for Fitbit Premium",
      imageUrl: "/images/fitbit.png?v=2",
      imageHint: "fitness tracker",
    },
    {
      name: "Oura Ring",
      url: "https://ouraring.com/",
      price: "Starting at $299",
      monthlyCost: "$5.99/month for Oura Membership",
      imageUrl: "/images/oura-ring.png?v=2",
      imageHint: "smart ring",
    },
  ],
  "Metabolic Data (Continuous Glucose Monitor)": [
    {
      name: "Levels",
      url: "https://www.levelshealth.com/",
      price: "$199 annual fee",
      monthlyCost: "$199/mo for sensors",
      imageUrl: "/images/levels.png?v=2",
      imageHint: "glucose monitor",
    },
    {
      name: "Nutrisense",
      url: "https://www.nutrisense.io/",
      price: "$215 - $399",
      notes: "Varies by commitment; no annual fee",
      imageUrl: "/images/nutrisense.png?v=2",
      imageHint: "cgm",
    },
  ],
  "Nutritional Data": [
    {
      name: "Cronometer",
      url: "https://cronometer.com/",
      monthlyCost: "$10.99/mo or $59.88/yr",
      imageUrl: "/images/cronometer.png?v=2",
      imageHint: "calorie counter",
    },
    {
      name: "MyFitnessPal",
      url: "https://www.myfitnesspal.com/",
      monthlyCost: "$19.99/mo or $79.99 - $99.99/yr (Premium or Premium+)",
      imageUrl: "/images/myfitnesspal.png?v=2",
      imageHint: "nutrition app",
    },
  ],
};
