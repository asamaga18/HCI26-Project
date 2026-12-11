const FAVORITES_KEY = "kitchenKompanionFavorites";
const DINERS_KEY = "kitchenKompanionDiners";
const RECIPES_KEY = "kk_recipes";
const DINER_PROFILES_KEY = "kk_dinerProfiles";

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
        missing: [{ id: "eggs", name: "Eggs", quantity: "2 needed" }],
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
        missing: [],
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
        missing: [],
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
        missing: [{ id: "coconut-milk", name: "Coconut milk", quantity: "1 can" }],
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
        missing: [],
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
        missing: [
            { id: "soy-sauce", name: "Soy sauce", quantity: "1 bottle" },
            { id: "frozen-peas", name: "Frozen peas", quantity: "1 lb" }
        ],
        ingredients: ["2 cups cooked rice", "1 chicken breast", "2 eggs", "1 cup frozen peas", "2 tbsp soy sauce"],
        instructions: ["Cook the chicken in a skillet until fully cooked, then dice it.", "Scramble the eggs, then add rice, chicken, and peas.", "Stir-fry until hot, add soy sauce, and serve."]
    }
];

const defaultDiners = [
    { id: "bob", name: "Bob", vegan: true, allergies: ["peanuts"] },
    { id: "alex", name: "Alex", vegan: false, allergies: [] }
];

let recipeCatalog = loadData(RECIPES_KEY, defaultRecipes);
let diners = loadData(DINER_PROFILES_KEY, defaultDiners);
let selectedDiners = loadData(DINERS_KEY, ["bob"]);
let favoriteIds = loadData(FAVORITES_KEY, []);
const activeFilters = new Set();
let recipeToEdit = null;
let dinerToEdit = null;

const recipeList = document.querySelector("#recipe-list");
const recipeHeading = document.querySelector("#recipe-heading");
const recipeCount = document.querySelector("#recipe-count");
const recipeEmpty = document.querySelector("#recipe-empty");
const readyOnlyInput = document.querySelector("#ready-only");
const dinerOptions = document.querySelector("#diner-options");
const householdList = document.querySelector("#household-list");
const recipeDialog = document.querySelector("#recipe-dialog");
const detailsDialog = document.querySelector("#details-dialog");
const dinersDialog = document.querySelector("#diners-dialog");

function saveRecipes() {
    saveData(RECIPES_KEY, recipeCatalog);
}

function saveDiners() {
    saveData(DINER_PROFILES_KEY, diners);
}

function isSuitableForDiners(recipe) {
    return selectedDiners.every((id) => {
        const diner = diners.find((person) => person.id === id);
        if (!diner) return true;
        if (diner.vegan && !recipe.vegan) return false;
        return diner.allergies.every((allergen) => !recipe.allergens.includes(allergen));
    });
}

function renderDiners() {
    dinerOptions.replaceChildren();
    diners.forEach((diner) => {
        const label = document.createElement("label");
        label.className = "diner-option";
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.name = "diner";
        checkbox.value = diner.id;
        checkbox.checked = selectedDiners.includes(diner.id);
        const description = document.createElement("span");
        const name = document.createElement("strong");
        name.textContent = diner.name;
        const restrictions = document.createElement("small");
        restrictions.textContent = [
            diner.vegan ? "Vegan" : "",
            diner.allergies.length ? `Allergies: ${diner.allergies.join(", ")}` : ""
        ].filter(Boolean).join(" · ") || "No dietary restrictions";
        description.append(name, restrictions);
        label.append(checkbox, description);
        dinerOptions.append(label);
    });
}

function makeRecipeRow(recipe) {
    const row = document.createElement("li");
    row.className = "recipe-row";

    const details = document.createElement("div");
    details.className = "recipe-details";
    const open = document.createElement("button");
    open.className = "recipe-open";
    open.type = "button";
    open.dataset.openRecipe = recipe.id;
    open.textContent = recipe.name;
    const metadata = document.createElement("p");
    metadata.textContent = `${recipe.minutes} min · ${recipe.skill} · Serves ${recipe.serves}`;
    details.append(open, metadata);

    if (recipe.expiring) {
        const expiring = document.createElement("p");
        expiring.className = "recipe-expiring";
        expiring.textContent = "Uses food that expires soon";
        details.append(expiring);
    }

    if (recipe.missing.length) {
        const missing = document.createElement("p");
        missing.className = "recipe-missing";
        missing.textContent = `To shop: ${recipe.missing.map((item) => item.name).join(", ")}`;
        details.append(missing);
    }

    const actions = document.createElement("div");
    actions.className = "recipe-actions";
    const favorite = document.createElement("button");
    const isFavorite = favoriteIds.includes(recipe.id);
    favorite.className = `favorite${isFavorite ? " active" : ""}`;
    favorite.type = "button";
    favorite.dataset.favorite = recipe.id;
    favorite.setAttribute("aria-pressed", String(isFavorite));
    favorite.setAttribute("aria-label", `${isFavorite ? "Remove" : "Add"} ${recipe.name} ${isFavorite ? "from" : "to"} favorites`);
    favorite.textContent = isFavorite ? "♥" : "♡";
    actions.append(favorite);

    if (recipe.missing.length) {
        const addButton = document.createElement("button");
        const allAdded = recipe.missing.every((item) => findShoppingItem(item.name) !== null);
        addButton.className = "add-ingredients";
        addButton.type = "button";
        addButton.dataset.addRecipe = recipe.id;
        addButton.disabled = allAdded;
        addButton.textContent = allAdded ? "Already on list" : "Add missing to list";
        actions.append(addButton);
    } else {
        const status = document.createElement("span");
        status.className = "recipe-status ready";
        status.textContent = "Ready";
        actions.append(status);
    }

    row.append(details, actions);
    return row;
}

function renderRecipes() {
    const visibleRecipes = recipeCatalog.filter((recipe) => {
        const needsShopping = recipe.missing.length > 0;
        if (readyOnlyInput.checked && needsShopping) return false;
        if (!isSuitableForDiners(recipe)) return false;
        if (activeFilters.has("expiring") && !recipe.expiring) return false;
        if (activeFilters.has("quick") && recipe.minutes >= 30) return false;
        if (activeFilters.has("beginner") && recipe.skill !== "Beginner") return false;
        if (activeFilters.has("favorites") && !favoriteIds.includes(recipe.id)) return false;
        return true;
    });

    recipeHeading.textContent = readyOnlyInput.checked ? "Ready to cook" : "All recipes";
    recipeCount.textContent = `${visibleRecipes.length} ${visibleRecipes.length === 1 ? "recipe" : "recipes"}`;
    recipeEmpty.hidden = visibleRecipes.length > 0;
    recipeList.replaceChildren(...visibleRecipes.map(makeRecipeRow));
}

function openRecipeDetails(recipe) {
    document.querySelector("#details-title").textContent = recipe.name;
    const content = document.querySelector("#recipe-detail-content");
    content.replaceChildren();

    const summary = document.createElement("p");
    summary.className = "detail-summary";
    summary.textContent = `${recipe.minutes} min · ${recipe.skill} · Serves ${recipe.serves}${recipe.vegan ? " · Vegan" : ""}`;
    content.append(summary);

    const ingredientsHeading = document.createElement("h3");
    ingredientsHeading.textContent = "Ingredients";
    const ingredients = document.createElement("ul");
    ingredients.className = "detail-list";
    recipe.ingredients.forEach((ingredient) => {
        const item = document.createElement("li");
        item.textContent = ingredient;
        ingredients.append(item);
    });
    content.append(ingredientsHeading, ingredients);

    if (recipe.missing.length) {
        const missing = document.createElement("p");
        missing.className = "recipe-missing";
        missing.textContent = `Need to shop for: ${recipe.missing.map((item) => `${item.name}${item.quantity ? ` (${item.quantity})` : ""}`).join(", ")}`;
        content.append(missing);
    }

    const instructionsHeading = document.createElement("h3");
    instructionsHeading.textContent = "Instructions";
    const instructions = document.createElement("ol");
    instructions.className = "detail-list";
    recipe.instructions.forEach((instruction) => {
        const item = document.createElement("li");
        item.textContent = instruction;
        instructions.append(item);
    });
    content.append(instructionsHeading, instructions);
    document.querySelector("#edit-recipe").dataset.editRecipe = recipe.id;
    detailsDialog.showModal();
}

function openRecipeForm(recipe = null) {
    recipeToEdit = recipe ? recipe.id : null;
    document.querySelector("#recipe-dialog-title").textContent = recipe ? "Edit recipe" : "Add a recipe";
    document.querySelector("#recipe-id").value = recipe ? recipe.id : "";
    document.querySelector("#recipe-name").value = recipe ? recipe.name : "";
    document.querySelector("#recipe-minutes").value = recipe ? recipe.minutes : "";
    document.querySelector("#recipe-serves").value = recipe ? recipe.serves : "";
    document.querySelector("#recipe-skill").value = recipe ? recipe.skill : "Beginner";
    document.querySelector("#recipe-vegan").checked = recipe ? recipe.vegan : false;
    document.querySelector("#recipe-expiring").checked = recipe ? recipe.expiring : false;
    document.querySelector("#recipe-allergens").value = recipe ? recipe.allergens.join(", ") : "";
    document.querySelector("#recipe-ingredients").value = recipe ? recipe.ingredients.join("\n") : "";
    document.querySelector("#recipe-missing").value = recipe
        ? recipe.missing.map((item) => `${item.name}${item.quantity ? ` | ${item.quantity}` : ""}`).join("\n")
        : "";
    document.querySelector("#recipe-instructions").value = recipe ? recipe.instructions.join("\n") : "";
    document.querySelector("#recipe-form-error").textContent = "";
    detailsDialog.close();
    recipeDialog.showModal();
}

function splitLines(value) {
    return value.split("\n").map((line) => line.trim()).filter(Boolean);
}

function renderHousehold() {
    householdList.replaceChildren();
    diners.forEach((diner) => {
        const item = document.createElement("li");
        item.className = "household-row";
        const details = document.createElement("div");
        const name = document.createElement("strong");
        name.textContent = diner.name;
        const restrictions = document.createElement("p");
        restrictions.textContent = [
            diner.vegan ? "Vegan" : "",
            diner.allergies.length ? `Allergies: ${diner.allergies.join(", ")}` : ""
        ].filter(Boolean).join(" · ") || "No dietary restrictions";
        details.append(name, restrictions);
        const actions = document.createElement("div");
        actions.className = "household-actions";
        const edit = document.createElement("button");
        edit.className = "text-button";
        edit.type = "button";
        edit.dataset.editDiner = diner.id;
        edit.textContent = "Edit";
        const remove = document.createElement("button");
        remove.className = "text-button delete-button";
        remove.type = "button";
        remove.dataset.removeDiner = diner.id;
        remove.textContent = "Remove";
        actions.append(edit, remove);
        item.append(details, actions);
        householdList.append(item);
    });
}

function showDinerForm(diner = null) {
    dinerToEdit = diner ? diner.id : null;
    document.querySelector("#diner-form-title").textContent = diner ? "Edit person" : "Add a person";
    document.querySelector("#diner-name").value = diner ? diner.name : "";
    document.querySelector("#diner-vegan").checked = diner ? diner.vegan : false;
    document.querySelector("#diner-allergies").value = diner ? diner.allergies.join(", ") : "";
    document.querySelector("#diner-form-error").textContent = "";
    document.querySelector("#diner-form").hidden = false;
    document.querySelector("#diner-name").focus();
}

readyOnlyInput.addEventListener("change", renderRecipes);

document.querySelectorAll(".recipe-filter").forEach((button) => {
    button.addEventListener("click", () => {
        const filter = button.dataset.filter;
        if (activeFilters.has(filter)) activeFilters.delete(filter);
        else activeFilters.add(filter);
        button.classList.toggle("active", activeFilters.has(filter));
        button.setAttribute("aria-pressed", String(activeFilters.has(filter)));
        renderRecipes();
    });
});

dinerOptions.addEventListener("change", (event) => {
    if (!event.target.matches('input[name="diner"]')) return;
    selectedDiners = Array.from(dinerOptions.querySelectorAll('input[name="diner"]:checked')).map((input) => input.value);
    saveData(DINERS_KEY, selectedDiners);
    renderRecipes();
});

recipeList.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    if (button.dataset.openRecipe) {
        const recipe = recipeCatalog.find((item) => item.id === button.dataset.openRecipe);
        if (recipe) openRecipeDetails(recipe);
        return;
    }

    if (button.dataset.favorite) {
        const recipeId = button.dataset.favorite;
        favoriteIds = favoriteIds.includes(recipeId)
            ? favoriteIds.filter((id) => id !== recipeId)
            : [...favoriteIds, recipeId];
        saveData(FAVORITES_KEY, favoriteIds);
        renderRecipes();
        return;
    }

    const recipe = recipeCatalog.find((item) => item.id === button.dataset.addRecipe);
    if (!recipe) return;
    recipe.missing.forEach((item) => {
        addToShoppingList(`For ${recipe.name}`, { name: item.name, qty: item.quantity });
    });
    renderRecipes();
});

document.querySelector("#add-recipe").addEventListener("click", () => openRecipeForm());

document.querySelector("#recipe-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const missing = splitLines(document.querySelector("#recipe-missing").value).map((line) => {
        const [name, quantity = ""] = line.split("|").map((part) => part.trim());
        return { id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, quantity };
    }).filter((item) => item.name);
    const recipe = {
        id: recipeToEdit || `recipe-${Date.now()}`,
        name: document.querySelector("#recipe-name").value.trim(),
        minutes: Number(document.querySelector("#recipe-minutes").value),
        serves: Number(document.querySelector("#recipe-serves").value),
        skill: document.querySelector("#recipe-skill").value,
        vegan: document.querySelector("#recipe-vegan").checked,
        expiring: document.querySelector("#recipe-expiring").checked,
        allergens: document.querySelector("#recipe-allergens").value.split(",").map((item) => item.trim().toLowerCase()).filter(Boolean),
        missing,
        ingredients: splitLines(document.querySelector("#recipe-ingredients").value),
        instructions: splitLines(document.querySelector("#recipe-instructions").value)
    };

    if (!recipe.name || !recipe.ingredients.length || !recipe.instructions.length) {
        document.querySelector("#recipe-form-error").textContent = "Add a name, at least one ingredient, and at least one instruction.";
        return;
    }

    if (recipeToEdit) {
        recipeCatalog = recipeCatalog.map((item) => item.id === recipeToEdit ? recipe : item);
    } else {
        recipeCatalog = [recipe, ...recipeCatalog];
    }
    saveRecipes();
    recipeDialog.close();
    renderRecipes();
});

document.querySelector("#edit-recipe").addEventListener("click", (event) => {
    const recipe = recipeCatalog.find((item) => item.id === event.currentTarget.dataset.editRecipe);
    if (recipe) openRecipeForm(recipe);
});

document.querySelector("#manage-diners").addEventListener("click", () => {
    renderHousehold();
    document.querySelector("#diner-form").hidden = true;
    dinersDialog.showModal();
});

document.querySelector("#add-diner").addEventListener("click", () => showDinerForm());
document.querySelector("#cancel-diner").addEventListener("click", () => {
    document.querySelector("#diner-form").hidden = true;
});

householdList.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.editDiner) {
        const diner = diners.find((person) => person.id === button.dataset.editDiner);
        if (diner) showDinerForm(diner);
        return;
    }
    if (button.dataset.removeDiner) {
        diners = diners.filter((person) => person.id !== button.dataset.removeDiner);
        selectedDiners = selectedDiners.filter((id) => id !== button.dataset.removeDiner);
        saveDiners();
        saveData(DINERS_KEY, selectedDiners);
        renderHousehold();
        renderDiners();
        renderRecipes();
    }
});

document.querySelector("#save-diner").addEventListener("click", () => {
    const name = document.querySelector("#diner-name").value.trim();
    if (!name) {
        document.querySelector("#diner-form-error").textContent = "Enter a name for this person.";
        return;
    }
    const diner = {
        id: dinerToEdit || `diner-${Date.now()}`,
        name,
        vegan: document.querySelector("#diner-vegan").checked,
        allergies: document.querySelector("#diner-allergies").value.split(",").map((item) => item.trim().toLowerCase()).filter(Boolean)
    };
    if (dinerToEdit) diners = diners.map((person) => person.id === dinerToEdit ? diner : person);
    else diners.push(diner);
    saveDiners();
    renderHousehold();
    renderDiners();
    renderRecipes();
    document.querySelector("#diner-form").hidden = true;
});

document.querySelectorAll("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", () => button.closest("dialog").close());
});

document.querySelectorAll(".app-dialog").forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
    });
});

renderDiners();
renderRecipes();
