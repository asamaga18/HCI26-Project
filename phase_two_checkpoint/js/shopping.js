var listArea = document.getElementById("list-area");
var summary = document.getElementById("summary");
var messageBox = document.getElementById("message");
var moveButton = document.getElementById("move-button");


// Makes text safe to put inside HTML 
function escapeText(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// ---------- Message box ----------
function showMessage(text, kind) {
  messageBox.textContent = text;
  messageBox.className = "message " + kind;   // kind is "" or "warning"
  messageBox.hidden = false;
}

function hideMessage() {
  messageBox.hidden = true;
}

function getGroupTitle(group) {
  if (group.recipeId) {
    var recipe = recipeCatalog.find(function (item) { return item.id === group.recipeId; });
    if (recipe) {
      return "For " + recipe.name;
    }
  }
  return group.group;
}

function reconcileRecipeShoppingGroups() {
  let shoppingListChanged = false;

  shoppingList.slice().forEach((group) => {
    let recipe = group.recipeId
      ? recipeCatalog.find((item) => item.id === group.recipeId)
      : null;

    if (!recipe) {
      const oldName = group.group.replace(/^For\s+/i, "").trim().toLowerCase();
      recipe = recipeCatalog.find((item) =>
        item.name.toLowerCase() === oldName ||
        (item.previousNames || []).some((name) => name.toLowerCase() === oldName)
      );
      if (!recipe) {
        const defaultRecipe = defaultRecipes.find((item) => item.name.toLowerCase() === oldName);
        if (defaultRecipe) {
          recipe = recipeCatalog.find((item) => item.id === defaultRecipe.id);
        }
      }
    }

    if (!recipe) return;

    const currentGroupName = `For ${recipe.name}`;
    const groupNeedsNameMigration = group.group !== currentGroupName;
    if (group.recipeId !== recipe.id || group.group !== currentGroupName) {
      group.recipeId = recipe.id;
      group.group = currentGroupName;
      shoppingListChanged = true;
    }

    if (groupNeedsNameMigration) {
      recipe.missing.forEach((item) => {
        addToShoppingList(currentGroupName, { name: item.name, qty: item.quantity }, recipe.id);
      });
    }
  });

  if (shoppingListChanged) {
    saveData("kk_shoppingList", shoppingList);
  }
}

// ---------- Counting ----------
function countItems(onlyChecked) {
  var count = 0;
  for (var g = 0; g < shoppingList.length; g++) {
    for (var i = 0; i < shoppingList[g].items.length; i++) {
      if (!onlyChecked || shoppingList[g].items[i].checked) {
        count = count + 1;
      }
    }
  }
  return count;
}

function updateSummary() {
  var total = countItems(false);
  var checked = countItems(true);
  var left = total - checked;

  if (total === 0) {
    summary.textContent = "Your list is empty";
  } else if (left === 0) {
    summary.textContent = "All done!";
  } else if (left === 1) {
    summary.textContent = "1 item to buy";
  } else {
    summary.textContent = left + " items to buy";
  }

  moveButton.textContent = "Move to inventory (" + checked + ")";

  // the count on the right of each group heading 
  for (var g = 0; g < shoppingList.length; g++) {
    var countText = document.getElementById("count" + g);
    if (countText === null) {
      continue;
    }
    var groupLeft = 0;
    for (var i = 0; i < shoppingList[g].items.length; i++) {
      if (!shoppingList[g].items[i].checked) {
        groupLeft = groupLeft + 1;
      }
    }
    if (groupLeft === 0) {
      countText.textContent = "Done";
    } else {
      countText.textContent = groupLeft + " to buy";
    }
  }
}

// ---------- Drawing the list ----------
function showList() {
  var html = "";

  for (var g = 0; g < shoppingList.length; g++) {
    var group = shoppingList[g];
    if (group.items.length === 0) {
      continue;   // skip groups with nothing in them
    }

    html += '<section class="shop-group">';
    html += '<div class="section-heading"><h2>' + escapeText(getGroupTitle(group)) + '</h2><span id="count' + g + '"></span></div>';
    html += '<ul class="shop-list">';

    for (var i = 0; i < group.items.length; i++) {
      var item = group.items[i];

      var checkedText = "";
      if (item.checked) {
        checkedText = " checked";
      }

      var qtyClass = "item-qty";
      if (item.qty.indexOf("needed") !== -1) {
        qtyClass = "item-qty short";   // shows in red
      }

      html += '<li class="shop-item">';
      html += '<input type="checkbox" id="item' + item.id + '" data-id="' + item.id + '"' + checkedText + '>';
      html += '<label for="item' + item.id + '">';
      html += '<span class="item-name">' + escapeText(item.name) + '</span>';
      if (item.note) {
        html += '<span class="item-note">' + escapeText(item.note) + '</span>';
      }
      html += '</label>';
      
      html += '<span class="' + qtyClass + '">' + escapeText(item.qty) + '</span>';

      html += '<div class="item-actions">';
      html += '<button type="button" class="edit-button" onclick="editItem(' + item.id + ')">Edit</button>';
      html += '<button type="button" class="delete-button" onclick="deleteItem(' + item.id + ')">Delete</button>';
      html += '</div>';

html += '</li>';
    }

    html += '</ul>';
    html += '</section>';
  }

  if (html === "") {
    html = '<p class="empty-text">Nothing on your list yet. Tap "+ Add item" to start.</p>';
  }

  listArea.innerHTML = html;

  // make every checkbox call boxChanged when it is tapped
  var boxes = listArea.querySelectorAll("input");
  for (var b = 0; b < boxes.length; b++) {
    boxes[b].addEventListener("change", boxChanged);
  }

  updateSummary();
}

// ---------- Checking things off ----------
function boxChanged(event) {
  var id = Number(event.target.getAttribute("data-id"));

  for (var g = 0; g < shoppingList.length; g++) {
    for (var i = 0; i < shoppingList[g].items.length; i++) {
      if (shoppingList[g].items[i].id === id) {
        shoppingList[g].items[i].checked = event.target.checked;
      }
    }
  }

  saveData("kk_shoppingList", shoppingList);   // remember it for next time
  hideMessage();
  updateSummary();
}

// ---------- Editing and deleting items ----------

function findShoppingItemById(id) {
  for (var g = 0; g < shoppingList.length; g++) {
    for (var i = 0; i < shoppingList[g].items.length; i++) {
      if (shoppingList[g].items[i].id === id) {
        return shoppingList[g].items[i];
      }
    }
  }
  return null;
}

function editItem(id) {
  window.location.href = "AddItem.html?edit=" + id;
}

function deleteItem(id) {
  var item = findShoppingItemById(id);

  if (!item) {
    return;
  }

  if (!confirm("Delete " + item.name + " from your shopping list?")) {
    return;
  }

  for (var g = shoppingList.length - 1; g >= 0; g--) {
    for (var i = shoppingList[g].items.length - 1; i >= 0; i--) {
      if (shoppingList[g].items[i].id === id) {
        shoppingList[g].items.splice(i, 1);
      }
    }

    // Remove groups that no longer contain any items
    if (shoppingList[g].items.length === 0) {
      shoppingList.splice(g, 1);
    }
  }

  saveData("kk_shoppingList", shoppingList);
  hideMessage();
  showList();
}

// ---------- Buttons ----------
function goToAddItem() {
  window.location.href = "AddItem.html";
}

function goToBought() {
  if (countItems(true) === 0) {
    showMessage("Check off the items you bought first, then tap Move to inventory.", "warning");
  } else {
    window.location.href = "bought.html";
  }
}

// ---------- Start ----------
reconcileRecipeShoppingGroups();
showList();

// show a message left by the previous page 
var savedMessage = takeMessage();
if (savedMessage !== "") {
  showMessage(savedMessage, "");
}

window.addEventListener("storage", function (event) {
  if (event.key === "kk_shoppingList") {
    var updatedShoppingList = loadData("kk_shoppingList", []);
    shoppingList.splice(0, shoppingList.length, ...updatedShoppingList);
  } else if (event.key === RECIPES_KEY) {
    recipeCatalog = loadData(RECIPES_KEY, defaultRecipes);
    refreshRecipeAvailability();
    reconcileRecipeShoppingGroups();
  } else {
    return;
  }
  showList();
});