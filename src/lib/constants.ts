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
  "Physiological Data (sleep, heart rate, and nervous system)",
  "Metabolic Data (Continuous Glucose Monitor)",
  "Nutritional Data",
];

export const DATA_COLLECTION_PRODUCTS: { [key: string]: { name: string; url: string; description?: string }[] } = {
  "Hormonal Data": [
    { name: "Mira", url: "https://shop.miracare.com/products/mira-hormone-monitor-ultra4-kit-mu" },
    { name: "Oova", url: "https://shop.oova.life/en-US/shop/perimenopause" },
    { name: "Inito", url: "https://www.inito.com/" },
  ],
  "Emotional Data": [
    { name: "Daily Bean", url: "https://apps.apple.com/us/app/dailybean-simplest-journal/id1553223828", description: "App Store & Google Play" },
    { name: "Journal It!", url: "https://home.journalit.app/", description: "Desktop & App Store" },
    { name: "Daylio", url: "https://daylio.net/", description: "App Store & Google Play" },
  ],
  "Physiological Data (sleep, heart rate, and nervous system)": [
    { name: "Google Pixel Watch", url: "https://store.google.com/product/pixel_watch_2" },
    { name: "Apple Watch", url: "https://www.apple.com/watch/" },
    { name: "Fitbit", url: "https://www.fitbit.com/global/us/home" },
    { name: "Oura Ring", url: "https://ouraring.com/" },
  ],
  "Metabolic Data (Continuous Glucose Monitor)": [
    { name: "Levels", url: "https://www.levelshealth.com/" },
    { name: "Nutrisense", url: "https://www.nutrisense.io/" },
  ],
  "Nutritional Data": [
    { name: "Cronometer", url: "https://cronometer.com/" },
    { name: "MyFitnessPal", url: "https://www.myfitnesspal.com/" },
  ],
};
