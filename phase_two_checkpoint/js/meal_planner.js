
function saveMealPlan() {
  saveData("kk_mealPlan", mealPlan);
}

function getPlannedRecipe(day) {
  var recipe = day.recipeId
    ? recipeCatalog.find(function (item) { return item.id === day.recipeId; })
    : null;

  if (!recipe && day.meal) {
    recipe = recipeCatalog.find(function (item) {
      return item.name.toLowerCase() === day.meal.toLowerCase();
    });
  }

  if (recipe && (day.recipeId !== recipe.id || day.meal !== recipe.name)) {
    day.recipeId = recipe.id;
    day.meal = recipe.name;
    saveMealPlan();
  }

  return recipe;
}

function renderMealPlan() {
  var list = document.getElementById("mealList");

  list.innerHTML = "";

  for (var i = 0; i < mealPlan.length; i++) {
    var day = mealPlan[i];
    var recipe = getPlannedRecipe(day);
    var mealName = recipe ? recipe.name : day.meal;
    var row = document.createElement("div");


    if (day.meal === null) {
      row.className = "meal-row empty";

      row.setAttribute("onclick", "addMeal(" + i + ")");

      row.innerHTML =
        '<div class="date"><p>' + day.day + '</p><p class="day-num">' + day.date + '</p></div>' +
        '<div class="empty-meal"><span class="plus">+</span><span>Add a meal</span></div>';

    } else {
      row.className = "meal-row";

      row.setAttribute("onclick", "removeMeal(" + i + ")");

      var detailsLine = "";

      if (day.note && !recipe) {
        detailsLine = '<p class="expiring">' + day.note + "</p>";

      } else {
        detailsLine = "<p>" + (recipe ? recipe.minutes + " min - " + recipe.skill : day.time + " - " + day.difficulty) + "</p>";
      }

      var statusHtml = "";

      if (recipe ? recipe.missing.length === 0 : day.status === "ready") {
        statusHtml = '<span class="status ready">Ready</span>';

      } else {
        statusHtml = '<span class="status to-buy">Buy ' + (recipe ? recipe.missing.length : day.buyCount || 0) + '</span>';
      }

      row.innerHTML =
        '<div class="date"><p>' + day.day + '</p><p class="day-num">' + day.date + '</p></div>' +
        '<div class="meal-details"><h3>' + mealName + "</h3>" + detailsLine + "</div>" +
        statusHtml;

    }

    list.appendChild(row);

  }
}


function removeMeal(index) {
  var sure = confirm("Remove " + mealPlan[index].meal + " from the plan?");

  if (!sure) {
    return;
  }


  mealPlan[index].meal = null;
  delete mealPlan[index].recipeId;
  mealPlan[index].status = "empty";

  delete mealPlan[index].time;
  delete mealPlan[index].difficulty;
  delete mealPlan[index].note;
  delete mealPlan[index].buyCount;

  saveMealPlan();
  renderMealPlan();
}


function addMeal(index) {
  var typed = prompt("Type a recipe to add:\n" + recipeCatalog.map(function (recipe) {
    return recipe.name;
  }).join(", "));

  if (!typed) {
    return;
  }


  var match = recipeCatalog.find(function (recipe) {
    return recipe.name.toLowerCase() === typed.trim().toLowerCase();
  });


  if (!match) {
    alert("Couldn't find a recipe called \"" + typed + "\".");
    return;
  }


  mealPlan[index].meal = match.name;
  mealPlan[index].recipeId = match.id;
  mealPlan[index].time = match.minutes + " min";
  mealPlan[index].difficulty = match.skill;
  mealPlan[index].status = match.missing.length ? "buy" : "ready";
  mealPlan[index].buyCount = match.missing.length;

  saveMealPlan();
  renderMealPlan();
}



function generateShoppingList() {
  var needed = [];
  var added = [];
  for (var i = 0; i < mealPlan.length; i++) {
    var recipe = getPlannedRecipe(mealPlan[i]);
    if (!recipe) continue;

    getMissingRecipeIngredients(recipe).forEach(function (item) {
      var alreadyIncluded = needed.some(function (neededItem) {
        return normalizeIngredientName(neededItem.name) === normalizeIngredientName(item.name);
      });
      if (alreadyIncluded) return;

      needed.push(item);
      if (addToShoppingList("For " + recipe.name, { name: item.name, qty: item.quantity }, recipe.id)) {
        added.push(item.name);
      }
    });
  }

  if (needed.length === 0) {
    alert("You already have everything you need this week!");
  } else if (added.length === 0) {
    alert("All missing ingredients are already on your shopping list.");
  } else {
    alert("Added to your shopping list:\n\n" + added.join("\n"));
  }
}

renderMealPlan();
