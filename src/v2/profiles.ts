export type Dish = {
  id: string;
  name: string;
  description: string;
  image: string;
  imageAlt: string;
  price: number;
  serving: string;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  ingredients: string[];
  allergens: string[];
  tags: string[];
};
export const calories = (dish: Pick<Dish, "protein" | "carbs" | "fat">) =>
  dish.protein * 4 + dish.carbs * 4 + dish.fat * 9;
export const foods = [
  {
    id: "intervale-market",
    name: "Intervale Table",
    category: "Farm market",
    place: "Burlington",
    delivery: "Pickup",
    diet: "Produce & pantry",
    summary:
      "A small farm kitchen turning the week’s harvest into generous salads, grain bowls, and good things for your pantry.",
    image: "menu-salad",
    imageAlt: "A colorful salad of fresh vegetables and greens",
    founder: "Leah & Sam Porter",
    founded: "2018",
    tagline: "Grown nearby. Made with care.",
    neighborhood: "The Intervale · Burlington, Vermont",
    story: [
      "Intervale Table began with a folding table, a borrowed cooler, and more late-summer tomatoes than Leah and Sam Porter could sell at the Saturday market. Leah started making lunch for the neighboring growers. Before long, the people buying vegetables were asking whether they could buy lunch, too.",
      "Their little harvest kitchen still works that way: see what is growing, make something worth sitting down for, and keep the ingredient list close to the food. Sam looks after the growing relationships; Leah writes the weekly menu. Most recipes start with a vegetable rather than a protein or a trend.",
    ],
    philosophy:
      "Seasonal produce does most of the talking. Dressings, grains and legumes are prepared in the kitchen, and the menu follows the harvest rather than a fixed calendar.",
    specialties: [
      "Harvest bowls & generous salads",
      "House-made dressings",
      "Seasonal produce boxes",
      "Small-batch pantry staples",
    ],
    hours: "Wednesday–Saturday, 10 am–4 pm",
    ordering:
      "Weekly menu opens Monday. Reserve pickup by Thursday at noon; collect Friday or Saturday.",
    serviceArea: "Pickup in Burlington’s Intervale neighborhood",
    deliveryFee: "Pickup included",
    minimum: "No minimum for prepared food; produce boxes start at $24",
    storage:
      "Refrigerate prepared food promptly. Bowls are best enjoyed within two days; dressings are packed separately.",
    allergens:
      "The kitchen handles sesame, milk, eggs, wheat, soy, peanuts and tree nuts. Ingredients are listed by dish; ask about substitutions and cross-contact before choosing.",
    faq: [
      {
        q: "Does the menu change?",
        a: "Yes. Core grain bowls stay in rotation, while vegetables, fruit and herbs change with the growing season.",
      },
      {
        q: "Can I leave an ingredient out?",
        a: "Many bowls can be packed without a topping or dressing. The kitchen cannot promise that a modified dish is free from cross-contact.",
      },
    ],
    menu: [
      {
        id: "harvest-bowl",
        name: "The Harvest Bowl",
        description:
          "Roasted sweet potato, chickpeas, crisp greens and brown rice, finished with a lemon-tahini dressing.",
        image: "menu-salad",
        imageAlt: "A generous bowl of colorful vegetables and leafy greens",
        price: 14,
        serving: "One 420 g bowl, including dressing",
        protein: 19,
        carbs: 72,
        fat: 18,
        fiber: 13,
        ingredients: [
          "Brown rice",
          "Chickpeas",
          "Sweet potato",
          "Spinach",
          "Red cabbage",
          "Carrot",
          "Cucumber",
          "Tahini (sesame)",
          "Lemon juice",
          "Extra-virgin olive oil",
          "Garlic",
          "Sea salt",
        ],
        allergens: ["Sesame"],
        tags: ["Plant-based", "Fiber-rich"],
      },
      {
        id: "market-greens",
        name: "Market Greens & White Beans",
        description:
          "A bright, crunchy salad with white beans, cucumber, carrots and an herby lemon dressing.",
        image: "menu-beans",
        imageAlt: "Fresh greens, vegetables and a colorful salad presentation",
        price: 12,
        serving: "One 350 g salad, including dressing",
        protein: 16,
        carbs: 42,
        fat: 15,
        fiber: 11,
        ingredients: [
          "Mixed lettuce",
          "Cannellini beans",
          "Cucumber",
          "Carrot",
          "Radish",
          "Parsley",
          "Dill",
          "Lemon juice",
          "Extra-virgin olive oil",
          "Dijon mustard (mustard seed, vinegar, salt)",
          "Black pepper",
          "Sea salt",
        ],
        allergens: ["Mustard"],
        tags: ["Plant-based", "Dressing on the side"],
      },
      {
        id: "tomato-lentil-soup",
        name: "Tomato & Red Lentil Soup",
        description:
          "Slow-simmered tomatoes and red lentils with warming spices. A kitchen favorite on cooler market days.",
        image: "menu-soup",
        imageAlt: "A warm bowl of vegetable soup with herbs",
        price: 9,
        serving: "One 400 g portion; bread not included",
        protein: 17,
        carbs: 45,
        fat: 10,
        fiber: 12,
        ingredients: [
          "Tomatoes",
          "Red lentils",
          "Carrot",
          "Onion",
          "Vegetable stock (water, carrot, celery, onion, salt)",
          "Extra-virgin olive oil",
          "Garlic",
          "Smoked paprika",
          "Cumin",
          "Parsley",
          "Sea salt",
        ],
        allergens: ["Celery"],
        tags: ["Plant-based", "Freezer-friendly"],
      },
    ] satisfies Dish[],
  },
  {
    id: "everyday-kitchen",
    name: "Everyday Kitchen",
    category: "Prepared meals",
    place: "Burlington",
    delivery: "Delivery",
    diet: "Vegetarian options",
    summary:
      "Thoughtful ready-to-heat meals for full weeks, made from scratch and delivered with the little details taken care of.",
    image: "menu-salmon-bowl",
    imageAlt: "Roasted salmon served with colorful vegetables",
    founder: "Nora Ellis",
    founded: "2021",
    tagline: "A good dinner, even on the busy days.",
    neighborhood: "South End · Burlington, Vermont",
    story: [
      "Nora Ellis started Everyday Kitchen while helping her parents settle into a new rhythm after retirement. They loved a proper dinner, but the shopping, chopping and cleanup had begun to feel like three separate jobs. Nora cooked a few extra portions each Sunday. Their neighbors started asking for extras.",
      "What began as twelve meals in a home kitchen became a small South End team of cooks and delivery drivers. The aim has stayed the same: food that feels cooked for you, with clear ingredients, sensible portions, and enough variety to make the next week appealing.",
    ],
    philosophy:
      "Cook from scratch, season well, and make reheating easy. Each meal is packed as a complete portion, with sauces separated when that keeps the food at its best.",
    specialties: [
      "Ready-to-heat dinners",
      "Vegetarian weekly rotation",
      "Individual portions",
      "Breakfast add-ons",
    ],
    hours: "Kitchen office: Monday–Friday, 9 am–3 pm",
    ordering:
      "Choose meals by Thursday at 6 pm for Monday delivery. Mix dinners and breakfast items; no recurring plan is required.",
    serviceArea: "Burlington, South Burlington and Winooski",
    deliveryFee: "$6 delivery; included on orders of $75 or more",
    minimum: "Four dinners per delivery",
    storage:
      "Meals arrive chilled. Refrigerate on arrival and use within three days, or freeze suitable dishes. Reheating guidance is included with each meal.",
    allergens:
      "The shared kitchen handles fish, shellfish, milk, eggs, wheat, soy, sesame, peanuts and tree nuts. Menu labels identify recipe ingredients and do not guarantee freedom from cross-contact.",
    faq: [
      {
        q: "Do I need a subscription?",
        a: "No. Choose a week when you need a hand, or keep a regular standing order that you can pause before the weekly cutoff.",
      },
      {
        q: "Are these frozen meals?",
        a: "They arrive chilled. Some dishes freeze well; each menu card includes the kitchen’s storage and reheating notes.",
      },
      {
        q: "Can two people share an order?",
        a: "Yes. Mix portions across the menu to suit different preferences, as long as the order includes at least four dinners.",
      },
    ],
    menu: [
      {
        id: "salmon-dinner",
        name: "Herb Salmon & Garden Vegetables",
        description:
          "Roasted salmon, cauliflower rice, green beans and cherry tomatoes with a basil-pesto finish.",
        image: "menu-salmon-bowl",
        imageAlt: "A salmon fillet served with vegetables and herbs",
        price: 18,
        serving: "One 410 g dinner, including sauce",
        protein: 39,
        carbs: 18,
        fat: 30,
        fiber: 8,
        ingredients: [
          "Atlantic salmon",
          "Cauliflower",
          "Green beans",
          "Cherry tomatoes",
          "Basil",
          "Pine nuts",
          "Parmesan cheese (milk, cultures, salt, enzymes)",
          "Lemon",
          "Extra-virgin olive oil",
          "Garlic",
          "Black pepper",
          "Sea salt",
        ],
        allergens: ["Fish", "Milk", "Pine nuts"],
        tags: ["Ready to heat", "Sauce on the side"],
      },
      {
        id: "lentil-dinner",
        name: "Roasted Vegetable & Lentil Bowl",
        description:
          "A filling bowl of lentils, seasonal roasted vegetables and greens with a lemon-tahini dressing.",
        image: "menu-salad",
        imageAlt: "A colorful vegetable bowl with fresh greens",
        price: 15,
        serving: "One 430 g dinner, including dressing",
        protein: 23,
        carbs: 66,
        fat: 18,
        fiber: 16,
        ingredients: [
          "Green lentils",
          "Sweet potato",
          "Broccoli",
          "Carrot",
          "Spinach",
          "Tahini (sesame)",
          "Lemon juice",
          "Extra-virgin olive oil",
          "Garlic",
          "Cumin",
          "Sea salt",
        ],
        allergens: ["Sesame"],
        tags: ["Plant-based", "Ready to heat"],
      },
      {
        id: "berry-oats",
        name: "Berry Overnight Oats",
        description:
          "Rolled oats softened overnight with yogurt, milk and chia, topped with berries in the morning.",
        image: "menu-oats",
        imageAlt: "A bowl of oats topped with berries and fruit",
        price: 7,
        serving: "One 300 g breakfast pot",
        protein: 21,
        carbs: 48,
        fat: 12,
        fiber: 9,
        ingredients: [
          "Rolled oats",
          "Plain Greek yogurt (milk, live cultures)",
          "Milk",
          "Blueberries",
          "Strawberries",
          "Blackberries",
          "Raspberries",
          "Kiwi",
          "Chia seeds",
          "Maple syrup",
          "Vanilla extract",
        ],
        allergens: ["Milk", "Kiwi", "Oats; possible wheat cross-contact"],
        tags: ["Vegetarian", "Ready to eat"],
      },
    ] satisfies Dish[],
  },
  {
    id: "orchard-pantry",
    name: "Orchard & Pantry",
    category: "Grocer",
    place: "South Burlington",
    delivery: "Pickup & delivery",
    diet: "Produce & pantry",
    summary:
      "A neighborhood grocer and lunch counter for fresh produce, dependable staples, and something good to take home.",
    image: "menu-oats",
    imageAlt: "Oats and fresh fruit served in a breakfast bowl",
    founder: "Maya & Daniel Brooks",
    founded: "2015",
    tagline: "The good things, close to home.",
    neighborhood: "Neighborhood market · South Burlington, Vermont",
    story: [
      "Maya and Daniel Brooks opened Orchard & Pantry after years of making two stops for a simple dinner: one for good produce and another for everything else. They wanted a neighborhood shop where fresh ingredients, a few useful shortcuts and a friendly conversation could all happen in one place.",
      "The lunch counter came a year later, when Maya started using the shop’s vegetables in soups and grain salads. Today, regulars pick up a pantry refill, a bowl for lunch and a breakfast pot for tomorrow. Daniel still writes the produce board by hand each morning.",
    ],
    philosophy:
      "Stock the staples people actually use, buy produce with the season, and offer prepared food that makes the ingredients on the shelves feel approachable.",
    specialties: [
      "Produce & everyday groceries",
      "Seasonal soup counter",
      "Grain salads to take home",
      "Build-your-own pantry boxes",
    ],
    hours: "Monday–Saturday, 8 am–7 pm; Sunday, 9 am–4 pm",
    ordering:
      "Prepared food is available at the lunch counter. Grocery pickup orders can be reserved the day before; local delivery runs Tuesday and Friday.",
    serviceArea:
      "South Burlington; selected Burlington neighborhoods for delivery",
    deliveryFee: "Pickup included; local delivery $5",
    minimum: "No pickup minimum; $35 for grocery delivery",
    storage:
      "Prepared items are sold chilled or from the lunch counter. Keep chilled items refrigerated and follow the date on the package.",
    allergens:
      "The prepared-food counter handles milk, eggs, wheat, soy, sesame, peanuts and tree nuts. Packaged groceries have their own labels; counter utensils and preparation areas are shared.",
    faq: [
      {
        q: "Can I combine lunch and groceries?",
        a: "Yes. Add a ready-to-eat bowl or soup to a grocery pickup order and collect everything together.",
      },
      {
        q: "Do you carry local produce year-round?",
        a: "Local availability changes through the year. The shop combines nearby seasonal produce with other sources so everyday staples stay available.",
      },
    ],
    menu: [
      {
        id: "white-bean-lunch",
        name: "White Bean Lunch Bowl",
        description:
          "Creamy white beans, brown rice, crunchy vegetables and fresh herbs, with lemon dressing.",
        image: "menu-beans",
        imageAlt: "A fresh vegetable and greens bowl",
        price: 13,
        serving: "One 390 g bowl, including dressing",
        protein: 20,
        carbs: 64,
        fat: 16,
        fiber: 14,
        ingredients: [
          "Cannellini beans",
          "Brown rice",
          "Mixed greens",
          "Carrot",
          "Cucumber",
          "Tomatoes",
          "Parsley",
          "Lemon juice",
          "Extra-virgin olive oil",
          "Sea salt",
          "Black pepper",
        ],
        allergens: [],
        tags: ["Plant-based", "Ready to eat"],
      },
      {
        id: "soup-counter",
        name: "The Soup Counter: Vegetable & Lentil",
        description:
          "A rotating pot of vegetables, lentils and herbs. Pick up a single portion or a family-size tub.",
        image: "menu-soup",
        imageAlt: "Vegetable soup finished with fresh herbs",
        price: 8,
        serving: "One 380 g portion; bread not included",
        protein: 15,
        carbs: 40,
        fat: 9,
        fiber: 10,
        ingredients: [
          "Green lentils",
          "Tomatoes",
          "Carrot",
          "Onion",
          "Celery",
          "Vegetable stock (water, carrot, celery, onion, salt)",
          "Extra-virgin olive oil",
          "Thyme",
          "Garlic",
          "Sea salt",
        ],
        allergens: ["Celery"],
        tags: ["Plant-based", "Freezer-friendly"],
      },
      {
        id: "breakfast-pot",
        name: "The Morning Oat Pot",
        description:
          "Creamy oats with yogurt, berries and a little maple. Made the night before for an easy start.",
        image: "menu-oats",
        imageAlt: "A breakfast bowl of oats, berries and fruit",
        price: 6.5,
        serving: "One 280 g breakfast pot",
        protein: 18,
        carbs: 44,
        fat: 10,
        fiber: 8,
        ingredients: [
          "Rolled oats",
          "Plain Greek yogurt (milk, live cultures)",
          "Milk",
          "Blueberries",
          "Strawberries",
          "Blackberries",
          "Raspberries",
          "Kiwi",
          "Maple syrup",
          "Chia seeds",
          "Cinnamon",
        ],
        allergens: ["Milk", "Kiwi", "Oats; possible wheat cross-contact"],
        tags: ["Vegetarian", "Ready to eat"],
      },
    ] satisfies Dish[],
  },
];
export const providerRecords = [
  {
    id: "lake-primary",
    name: "Lake House Primary Care",
    role: "Primary care practice",
    type: "Primary care",
    place: "Burlington",
    format: "In person & video",
    patients: "Accepting inquiries",
    network: "Unknown",
    languages: "English",
    initials: "LH",
    services:
      "Preventive visits, ongoing primary care, and thoughtful review of outside test results.",
    description:
      "A small primary care team built around continuity: enough time to understand the person, a clear plan after each visit, and a familiar place to return with the next question.",
    founder: "Founded by a team of family medicine clinicians",
    since: "2017",
    practice: "Lake House Primary Care",
    neighborhood: "Waterfront neighborhood · Burlington, Vermont",
    hours: "Monday–Thursday, 8 am–5 pm; Friday, 8 am–1 pm",
    story:
      "Lake House began when a group of colleagues realized that their most useful work often happened in the few minutes after an appointment should have ended. They built a smaller practice around those conversations, with longer first visits and a team that gets to know patients over time.",
    approach:
      "Start with what matters to the person, then connect symptoms, medical history, everyday routines and test results. Visits finish with a written summary and a clear owner for follow-up.",
    specialties: [
      "Preventive care & screening conversations",
      "Blood pressure & metabolic health",
      "Review of laboratory and outside assessment results",
      "Care across changing stages of adult life",
    ],
    visit:
      "First visits are planned for 50 minutes; follow-ups are usually 25 minutes. Bring a medicine list, previous reports and one or two questions you most want answered.",
    team: [
      "Family medicine clinicians",
      "A nurse care coordinator",
      "A small patient-support team",
    ],
    faq: [
      {
        q: "Can I bring results from another provider?",
        a: "Yes. Bring the complete report, including the collection date, units and reporting laboratory. The first step is understanding why the test was done.",
      },
      {
        q: "Are video visits available?",
        a: "Some follow-up conversations can take place by video. An examination or a new symptom may need an in-person visit.",
      },
    ],
  },
  {
    id: "green-mountain-pt",
    name: "Green Mountain Movement",
    role: "Physical therapy practice",
    type: "Physical therapy",
    place: "Burlington",
    format: "In person",
    patients: "Not accepting new patients",
    network: "Unknown",
    languages: "English",
    initials: "GM",
    services:
      "Movement assessment, rehabilitation, and strength and balance support for everyday life.",
    description:
      "A light-filled movement studio for people who want to return to the trail, the garden, the stairs, or the small daily tasks that have become harder than they used to be.",
    founder: "Started by two physical therapists who met on a trail crew",
    since: "2019",
    practice: "Green Mountain Movement",
    neighborhood: "South End · Burlington, Vermont",
    hours: "Monday–Friday, 7:30 am–6 pm",
    story:
      "The founders first worked together repairing a section of local hiking trail. They kept noticing the same thing in their clinic work: people did not talk about wanting a better test score. They wanted to walk their dog, lift a grandchild or get back outside. The practice grew around making those goals specific and workable.",
    approach:
      "Combine a careful movement assessment with a small, realistic home program. Progress is discussed in terms of the activities that matter to you, with exercises adjusted as your capacity and confidence change.",
    specialties: [
      "Strength & balance",
      "Walking confidence",
      "Return to hiking and recreation",
      "Recovery after orthopedic care",
    ],
    visit:
      "An initial assessment is planned for 60 minutes. Wear clothes you can move in and bring any relevant referral or surgery information. Follow-ups usually include one-to-one exercise and a short plan to take home.",
    team: [
      "Physical therapists",
      "A rehabilitation exercise specialist",
      "A practice coordinator",
    ],
    faq: [
      {
        q: "Do I need a referral?",
        a: "Referral and coverage requirements depend on the situation and the insurance plan. Confirm both before arranging a first visit.",
      },
      {
        q: "What equipment do I need at home?",
        a: "The home program starts with what you already have. If a band or small weight would help, the therapist explains the reason and alternatives.",
      },
    ],
  },
  {
    id: "mira-chen",
    name: "Mira Chen, MD",
    role: "Family medicine physician",
    type: "Primary care",
    place: "South Burlington",
    format: "In person & video",
    patients: "Accepting inquiries",
    network: "Not verified",
    languages: "English, Mandarin",
    initials: "MC",
    services:
      "Adult preventive care, longitudinal primary care, and conversations about cardiovascular and metabolic health.",
    description:
      "Mira likes to begin a visit with a simple question: “What would make this time useful for you?” Her work centers on helping people make sense of health information and choose a manageable next step.",
    founder: "Family medicine physician at Birch Family Practice",
    since: "Joined the practice in 2020",
    practice: "Birch Family Practice",
    neighborhood: "South Burlington, Vermont",
    hours: "Tuesday–Friday; morning and afternoon visits",
    story:
      "Before joining Birch, Mira spent years in community primary care, where she saw how easily a useful recommendation could get lost in a complicated week. That experience shaped her interest in continuity, clear explanations and plans that fit a person’s actual life.",
    approach:
      "Listen first, explain the reasoning, and make room for questions. When discussing a result, Mira looks at the full report and the wider medical picture rather than treating one number as the whole story.",
    specialties: [
      "Adult preventive medicine",
      "Cardiovascular risk conversations",
      "Metabolic health",
      "Coordination with other clinicians",
    ],
    visit:
      "A first visit includes your main concerns, medical and family history, medicines, and any previous reports you would like to discuss. You leave with a summary of decisions and follow-up questions.",
    team: [
      "Works with a nurse care coordinator",
      "Coordinates with the wider Birch practice team",
    ],
    faq: [
      {
        q: "Can we discuss more than one concern?",
        a: "Bring a short list and identify what matters most. Together you can decide what to cover today and what deserves a separate conversation.",
      },
      {
        q: "Can family join a visit?",
        a: "A support person can be part of the conversation when that is your preference. Make it clear what you would like help remembering or discussing.",
      },
    ],
  },
  {
    id: "elena-rivera",
    name: "Elena Rivera, PT, DPT",
    role: "Physical therapist",
    type: "Physical therapy",
    place: "South Burlington",
    format: "In person",
    patients: "Unknown",
    network: "Unknown",
    languages: "English, Spanish",
    initials: "ER",
    services:
      "Individual rehabilitation, strength and balance work, and return to everyday movement.",
    description:
      "Elena works with people rebuilding confidence in movement, whether that means a steadier walk, a return to strength training, or simply making an ordinary day feel more comfortable.",
    founder: "Physical therapist at Everyday Motion",
    since: "Joined the practice in 2018",
    practice: "Everyday Motion",
    neighborhood: "South Burlington, Vermont",
    hours: "Monday–Thursday, with early appointments on Tuesday and Thursday",
    story:
      "Elena’s interest in rehabilitation began while helping a family member return to the activities they loved after an injury. She was drawn to the combination of practical problem-solving and patient progress: listening carefully, finding a starting point, and building from there.",
    approach:
      "Make the plan understandable and repeatable. Sessions connect exercises to real activities, and home practice is kept short enough to fit around work, family and rest.",
    specialties: [
      "Balance & walking confidence",
      "Progressive strengthening",
      "Recovery after injury",
      "Returning to daily and recreational activities",
    ],
    visit:
      "Expect a conversation about your goals, an assessment of relevant movement, and a few exercises to try together. Comfortable clothes and shoes you normally walk in are helpful.",
    team: [
      "One-to-one sessions",
      "Coordinates with referring clinicians when needed",
    ],
    faq: [
      {
        q: "What if I have never exercised much?",
        a: "That is useful context, not a reason to wait. The assessment helps establish a starting point and a pace that fits your current capacity.",
      },
      {
        q: "How long is a course of care?",
        a: "It depends on the reason for care, your goals and your response. The plan is reviewed along the way rather than fixed by a standard package.",
      },
    ],
  },
];
