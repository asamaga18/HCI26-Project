// data.js - sample data shared by every screen, plus helpers for saving it.
// Load this file BEFORE any other script on a page:
//   <script src="data.js"></script>

// ---------- Saving and loading (uses the browser's localStorage) ----------

// If you ever change the sample data below, change this number too.
// That makes every browser throw away its old saved copy and start fresh.
var DATA_VERSION = "1";

try {
  if (localStorage.getItem("kk_version") !== DATA_VERSION) {
    localStorage.removeItem("kk_inventory");
    localStorage.removeItem("kk_shoppingList");
    localStorage.removeItem("kk_mealPlan");
    localStorage.removeItem("kk_message");
    localStorage.setItem("kk_version", DATA_VERSION);
  }
} catch (error) {
  // if the browser blocks saving, the app still works, it just won't remember changes
}

// Get saved data. If nothing is saved yet, use defaultValue instead.
function loadData(key, defaultValue) {
  try {
    var saved = localStorage.getItem(key);
    if (saved !== null) {
      return JSON.parse(saved);
    }
  } catch (error) {
  }
  return defaultValue;
}

// Save data so it is still there on the next page.
function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
  }
}

// A short message to show on the NEXT page 
function saveMessage(text) {
  saveData("kk_message", text);
}

function takeMessage() {
  var text = loadData("kk_message", "");
  try {
    localStorage.removeItem("kk_message");
  } catch (error) {
  }
  return text;
}

// Puts the sample data back the way it started, then reloads the page.
function resetSampleData() {
  try {
    localStorage.removeItem("kk_inventory");
    localStorage.removeItem("kk_shoppingList");
    localStorage.removeItem("kk_message");
    localStorage.removeItem("kitchenKompanionFavorites");   // Dhruv's saved hearts
    localStorage.removeItem("kitchenKompanionDiners");      // Dhruv's "Who's eating" choice
  } catch (error) {
  }
  window.location.reload();
}


// For buttons that are not built yet.
function underDevelopment() {
  alert("Under development");
}


// ---------- The data ----------
const inventory = loadData("kk_inventory", [
  { id: 1, name: "Greek yogurt", storage: "Fridge", qty: "0 items", status: "no-stock", expiresAt: "2026-12-12" },
  { id: 2, name: "Baby spinach", storage: "Fridge", qty: "1 bag", status: "expiring", expiresAt: "2026-12-12" },
  { id: 3, name: "Whole milk", storage: "Fridge", qty: "1 gallon", status: "ok", expiresAt: "2026-12-18" },
  { id: 4, name: "Eggs", storage: "Fridge", qty: "1 item", status: "ok", expiresAt: "2026-12-28" },
  { id: 5, name: "Cheese", storage: "Fridge", qty: "8 oz", status: "expiring", expiresAt: "2026-12-13" },
  { id: 6, name: "Salsa", storage: "Fridge", qty: "1 bottle", status: "expired", expiresAt: "2026-12-07" },
  { id: 7, name: "Butter", storage: "Fridge", qty: "1 box", status: "ok", expiresAt: "2027-01-20" },
  { id: 8, name: "Chicken tenders", storage: "Freezer", qty: "1 bag", status: "ok", expiresAt: "2027-03-10" },
  { id: 9, name: "Popsicles", storage: "Freezer", qty: "1 box", status: "ok", expiresAt: "2027-04-15" },
  { id: 10, name: "Peas", storage: "Freezer", qty: "2 bags", status: "ok", expiresAt: "2027-02-28" },
  { id: 11, name: "Pork dumplings", storage: "Freezer", qty: "0 bags", status: "no-stock", expiresAt: "2027-01-30" },
  { id: 12, name: "Frozen berries", storage: "Freezer", qty: "1 bag", status: "expiring", expiresAt: "2026-12-13" },
  { id: 13, name: "Jasmine rice", storage: "Pantry", qty: "2 lb", status: "ok", expiresAt: "2027-08-01" },
  { id: 14, name: "Pasta", storage: "Pantry", qty: "2 boxes", status: "ok", expiresAt: "2027-06-15" },
  { id: 15, name: "Olive oil", storage: "Pantry", qty: "1 bottle", status: "ok", expiresAt: "2027-05-10" },
  { id: 16, name: "Black beans", storage: "Pantry", qty: "3 cans", status: "ok", expiresAt: "2027-09-20" },
  { id: 17, name: "Granola", storage: "Pantry", qty: "1 box", status: "no-stock", expiresAt: "2027-04-01" },
  { id: 18, name: "Peanut butter", storage: "Pantry", qty: "16 oz", status: "ok", expiresAt: "2027-03-25" },
  { id: 19, name: "Tomatoes", storage: "Pantry", qty: "1 can", status: "expired", expiresAt: "2026-12-01" },
]);

const defaultRecipes = [
  {
    id: "spinach-omelet",
    name: "Spinach Omelet",
    minutes: 15,
    skill: "Beginner",
    serves: 2,
    vegan: false,
    allergens: ["eggs"],
    expiring: true,
    ingredients: ["2 eggs", "1 cup spinach", "1 tbsp olive oil", "Salt and pepper"],
    instructions: ["Whisk the eggs with a pinch of salt and pepper.", "Wilt the spinach in olive oil over medium heat.", "Pour in the eggs and cook until set, folding the omelet before serving."]
  },
  {
    id: "pasta-primavera",
    name: "Pasta Primavera",
    minutes: 30,
    skill: "Beginner",
    serves: 4,
    vegan: true,
    allergens: ["wheat"],
    expiring: true,
    ingredients: ["12 oz pasta", "1 cup spinach", "1 bell pepper", "1 tbsp olive oil"],
    instructions: ["Cook the pasta according to its package directions.", "Saute the bell pepper in olive oil until tender.", "Add spinach and cooked pasta, toss together, and serve."]
  },
  {
    id: "veggie-stir-fry",
    name: "Veggie Stir Fry",
    minutes: 25,
    skill: "Beginner",
    serves: 3,
    vegan: true,
    allergens: ["soy"],
    expiring: false,
    ingredients: ["2 cups mixed vegetables", "2 tbsp soy sauce", "1 cup rice"],
    instructions: ["Cook the rice according to its package directions.", "Stir-fry the vegetables over high heat until tender-crisp.", "Add soy sauce, toss to coat, and serve over rice."]
  },
  {
    id: "lentil-soup",
    name: "Lentil Soup",
    minutes: 40,
    skill: "Beginner",
    serves: 4,
    vegan: true,
    allergens: [],
    expiring: false,
    ingredients: ["1 cup lentils", "1 onion", "4 cups vegetable broth", "1 can coconut milk"],
    instructions: ["Rinse the lentils and chop the onion.", "Simmer lentils, onion, and broth until the lentils are tender.", "Stir in coconut milk, warm through, and season to taste."]
  },
  {
    id: "peanut-noodles",
    name: "Peanut Noodles",
    minutes: 20,
    skill: "Beginner",
    serves: 2,
    vegan: true,
    allergens: ["peanuts", "wheat"],
    expiring: false,
    ingredients: ["8 oz noodles", "2 tbsp peanut butter", "1 tbsp soy sauce", "1 lime"],
    instructions: ["Cook the noodles according to their package directions.", "Whisk peanut butter, soy sauce, lime juice, and a splash of hot water.", "Toss the noodles with the sauce and serve."]
  },
  {
    id: "chicken-fried-rice",
    name: "Chicken Fried Rice",
    minutes: 35,
    skill: "Beginner",
    serves: 4,
    vegan: false,
    allergens: ["soy", "eggs"],
    expiring: false,
    ingredients: ["2 cups cooked rice", "1 chicken breast", "2 eggs", "1 cup frozen peas", "2 tbsp soy sauce"],
    instructions: ["Cook the chicken in a skillet until fully cooked, then dice it.", "Scramble the eggs, then add rice, chicken, and peas.", "Stir-fry until hot, add soy sauce, and serve."]
  }
];

const RECIPES_KEY = "kk_recipes";
let recipeCatalog = loadData(RECIPES_KEY, defaultRecipes);

let mealPlan = loadData("kk_mealPlan", [
  { day: "MON", date: 5, meal: "Veggie Stir Fry", recipeId: "veggie-stir-fry", time: "25 min", difficulty: "Beginner", status: "ready" },
  { day: "TUE", date: 6, meal: "Tacos", time: "30 min", difficulty: "Beginner", status: "buy", buyCount: 3 },
  { day: "WED", date: 7, meal: "Pasta Primavera", recipeId: "pasta-primavera", note: "Uses spinach, expires in 2 days", status: "ready" },
  { day: "THU", date: 8, meal: null, status: "empty" },
  { day: "FRI", date: 9, meal: "Lentil Soup", recipeId: "lentil-soup", time: "40 min", difficulty: "Beginner", status: "buy", buyCount: 2 },
  { day: "SAT", date: 10, meal: "Veggie Chili", time: "45 min", difficulty: "Intermediate", status: "buy", buyCount: 1 },
  { day: "SUN", date: 11, meal: null, status: "empty" },
]);


// The shopping list is split into groups 
const shoppingList = loadData("kk_shoppingList", [
  {
    group: "For Veggie Omelet",
    items: [
      { id: 1, name: "Eggs", note: "You have 1 item; need 2 more", qty: "2 items", checked: false },
      { id: 2, name: "Baby spinach", qty: "1 bag", checked: false },
    ],
  },
  {
    group: "For Chicken Fried Rice",
    items: [
      { id: 3, name: "Soy sauce", qty: "1 bottle", checked: false },
      { id: 4, name: "Peas", qty: "1 lb", checked: false },
    ],
  },
  {
    group: "Added by me",
    items: [
      { id: 5, name: "Olive oil", note: "Extra virgin", qty: "1 bottle", checked: false },
    ],
  },
]);



// ---------- Helper functions for the shopping list ----------
function normalizeIngredientName(name) {
  const ignoredWords = new Set(["chopped", "cooked", "diced", "fresh", "frozen", "large", "mixed", "raw", "small"]);
  const irregularPlurals = { veggies: "vegetable", vegetables: "vegetable", tomatoes: "tomato", potatoes: "potato" };

  return String(name)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word && !ignoredWords.has(word))
    .map((word) => irregularPlurals[word] || (word.length > 3 && word.endsWith("s") && !word.endsWith("ss") && !word.endsWith("us") && !word.endsWith("is") ? word.slice(0, -1) : word))
    .join(" ");
}

function parseRecipeIngredient(ingredient) {
  const amountMatch = String(ingredient).trim().match(/^(\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)?)\s+(.+)$/);
  let amount = "";
  let name = String(ingredient).trim();

  if (amountMatch) {
    amount = amountMatch[1];
    name = amountMatch[2];
  }

  const unitMatch = name.match(/^(cups?|tbsp|tablespoons?|tsp|teaspoons?|oz|ounces?|lbs?|pounds?|grams?|kg|ml|liters?|cans?|bags?|boxes?|bottles?|cloves?|slices?|pieces?)\s+(.+)$/i);
  if (unitMatch) {
    amount = `${amount} ${unitMatch[1]}`.trim();
    name = unitMatch[2];
  }

  return {
    name: name.replace(/^(?:of\s+)+/i, "").trim(),
    quantity: amount ? `${amount} needed` : "Needed"
  };
}

function getMissingRecipeIngredients(recipe) {
  const missing = [];
  const seen = new Set();

  (recipe.ingredients || []).forEach((ingredient) => {
    const parsed = parseRecipeIngredient(ingredient);
    const normalizedName = normalizeIngredientName(parsed.name);
    if (!normalizedName || seen.has(normalizedName)) return;
    seen.add(normalizedName);

    const inStock = inventory.some((item) =>
      normalizeIngredientName(item.name) === normalizedName && item.status !== "no-stock"
    );
    if (!inStock) {
      const displayName = parsed.name
        .replace(/\b(chopped|cooked|diced|fresh|frozen|large|mixed|raw|small)\b/gi, "")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
      missing.push({
        id: normalizedName.replace(/\s+/g, "-"),
        name: displayName,
        quantity: parsed.quantity
      });
    }
  });

  return missing;
}

function refreshRecipeAvailability() {
  recipeCatalog.forEach((recipe) => {
    recipe.missing = getMissingRecipeIngredients(recipe);
  });
}

function syncRecipeShoppingList(recipe, previousName) {
  const newGroupName = `For ${recipe.name}`;
  const previousGroupNames = new Set(
    [previousName, ...(recipe.previousNames || [])]
      .filter(Boolean)
      .map((name) => `For ${name}`)
  );
  let groupsUpdated = false;
  shoppingList.forEach((group) => {
    if (group.recipeId === recipe.id || previousGroupNames.has(group.group) || group.group === newGroupName) {
      group.recipeId = recipe.id;
      group.group = newGroupName;
      groupsUpdated = true;
    }
  });
  if (groupsUpdated) {
    saveData("kk_shoppingList", shoppingList);
  }

  recipe.missing = getMissingRecipeIngredients(recipe);
  recipe.missing.forEach((item) => {
    addToShoppingList(newGroupName, { name: item.name, qty: item.quantity }, recipe.id);
  });
}

// Looks for an item anywhere on the list by name. Gives back the item, or null.
function findShoppingItem(name) {
  var wanted = normalizeIngredientName(name);
  for (var g = 0; g < shoppingList.length; g++) {
    for (var i = 0; i < shoppingList[g].items.length; i++) {
      if (normalizeIngredientName(shoppingList[g].items[i].name) === wanted) {
        return shoppingList[g].items[i];
      }
    }
  }
  return null;
}

// Gives a new id number that no other shopping item is using.
function getNextShoppingId() {
  var biggest = 0;
  for (var g = 0; g < shoppingList.length; g++) {
    for (var i = 0; i < shoppingList[g].items.length; i++) {
      if (shoppingList[g].items[i].id > biggest) {
        biggest = shoppingList[g].items[i].id;
      }
    }
  }
  return biggest + 1;
}

// Adds an item to a group (the group is created if it doesn't exist yet).
// Returns false and does nothing if the item is already on the list.
function addToShoppingList(groupName, item, recipeId) {
  if (findShoppingItem(item.name) !== null) {
    return false;
  }

  var group = null;
  for (var g = 0; g < shoppingList.length; g++) {
    if (shoppingList[g].group === groupName) {
      group = shoppingList[g];
    }
  }
  if (group === null) {
    group = { group: groupName, items: [], ...(recipeId ? { recipeId } : {}) };
    shoppingList.push(group);
  } else if (recipeId) {
    group.recipeId = recipeId;
  }

  item.id = getNextShoppingId();
  item.checked = false;
  group.items.push(item);

  saveData("kk_shoppingList", shoppingList);
  return true;
}


// ---------- Helper function for the inventory ----------

// Adds an item to the inventory. If something with the same name is already
// there, it is updated instead of added twice.
function addToInventory(newItem) {
  var wanted = newItem.name.trim().toLowerCase();

  for (var i = 0; i < inventory.length; i++) {
    if (inventory[i].name.toLowerCase() === wanted) {
      inventory[i].storage = newItem.storage;
      inventory[i].qty = newItem.qty;
      inventory[i].status = newItem.status;
      inventory[i].note = newItem.note;
      saveData("kk_inventory", inventory);
      return;
    }
  }

  var biggest = 0;
  for (var j = 0; j < inventory.length; j++) {
    if (inventory[j].id > biggest) {
      biggest = inventory[j].id;
    }
  }
  newItem.id = biggest + 1;
  inventory.push(newItem);
  saveData("kk_inventory", inventory);
}

refreshRecipeAvailability();