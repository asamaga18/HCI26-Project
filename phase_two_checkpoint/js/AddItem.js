var nameInput = document.getElementById("name-input");
var quantityInput = document.getElementById("quantity-input");
var unitSelect = document.getElementById("unit-select");
var noteInput = document.getElementById("note-input");
var nameError = document.getElementById("name-error");
var quantityError = document.getElementById("quantity-error");

var editId = new URLSearchParams(window.location.search).get("edit");
var editingItem = null;

if (editId !== null) {
  editId = Number(editId);

  for (var g = 0; g < shoppingList.length; g++) {
    for (var i = 0; i < shoppingList[g].items.length; i++) {
      if (shoppingList[g].items[i].id === editId) {
        editingItem = shoppingList[g].items[i];
      }
    }
  }

  if (editingItem) {
    document.getElementById("form-title").textContent = "Edit Item";
    document.getElementById("form-description").textContent =
      "Update your shopping list item";

    nameInput.value = editingItem.name;
    noteInput.value = editingItem.note || "";

    // Separate the quantity from its unit
    var match = editingItem.qty.match(/^(\d+(?:\.\d+)?)\s+(.+)$/);

    if (match) {
      quantityInput.value = match[1];

      var unit = match[2];

      // Convert plural units back to their dropdown values
      if (unit === "bottles") unit = "bottle";
      if (unit === "bags") unit = "bag";
      if (unit === "boxes") unit = "box";
      if (unit === "cans") unit = "can";
      if (unit === "gallons") unit = "gallon";

      unitSelect.value = unit;
    }
  }
}

// ---------- Error messages ----------
function clearErrors() {
  nameError.textContent = "";
  quantityError.textContent = "";
  nameInput.className = "";
  quantityInput.className = "";
}

function showError(box, errorText, message) {
  errorText.textContent = message;
  box.className = "has-error";
}

// ---------- Turning 2 + "bottle" into "2 bottles" ----------
function makeQtyText(quantity, unit) {
  var needsS = true;
  if (quantity === 1 || unit === "lb" || unit === "oz" || unit === "dozen") {
    needsS = false;
  }
  if (needsS) {
    if (unit === "box") {
      unit = "boxes";      // box -> boxes
    } else {
      unit = unit + "s";   // bottle -> bottles
    }
  }
  return quantity + " " + unit;
}

// ---------- Saving ----------
function saveItem() {
  var name = nameInput.value.trim();
  var quantity = Number(quantityInput.value);
  var allGood = true;

  clearErrors();

  if (name === "") {
    showError(nameInput, nameError, 'Please enter an item name, like "Butter".');
    allGood = false;
  } else if (findShoppingItem(name) !== null &&
  (!editingItem || editingItem.name.toLowerCase() !== name.toLowerCase())) {
    showError(nameInput, nameError, name + " is already on your list.");
    allGood = false;
  }

  if (!(quantity > 0)) {
    showError(quantityInput, quantityError, "Enter a quantity above 0.");
    allGood = false;
  }

  if (!allGood) {
    return;   // stay on this screen so the mistake can be fixed
  }

  // make the first letter a capital
  name = name.charAt(0).toUpperCase() + name.slice(1);

  if (editingItem) {
    editingItem.name = name;
  
    if (unitSelect.value === "needed") {
      editingItem.qty = quantity + " needed";
    } else {
      editingItem.qty = makeQtyText(quantity, unitSelect.value);
    }
  
    editingItem.note = noteInput.value.trim();
  
    saveData("kk_shoppingList", shoppingList);
    saveMessage(name + " was updated.");
  } else {
    addToShoppingList("Added by me", {
      name: name,
      qty: unitSelect.value === "needed"
        ? quantity + " needed"
        : makeQtyText(quantity, unitSelect.value),
      note: noteInput.value.trim()
    });
  
    saveMessage(name + " was added to your list.");
  }
  
  window.location.href = "shopping.html";

  saveMessage(name + " was added to your list.");
  window.location.href = "shopping.html";
}

function goBack() {
  window.location.href = "shopping.html";
}