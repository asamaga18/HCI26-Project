
var boughtArea = document.getElementById("bought-area");
var summary = document.getElementById("summary");
var confirmButton = document.getElementById("confirm-button");

var storageChoices = ["Fridge", "Pantry", "Freezer"];

// Expiration choices now store the amount of time until expiration.
var expiryChoices = [
  { label: "3 days", days: 3 },
  { label: "1 week", days: 7 },
  { label: "2 weeks", days: 14 },
  { label: "1 month", months: 1 },
  { label: "6 months", months: 6 },
  { label: "No date", days: null }
];

// ---------- Helpers ----------

// All the items that were checked off on the shopping list
function getCheckedItems() {
  var found = [];
  for (var g = 0; g < shoppingList.length; g++) {
    for (var i = 0; i < shoppingList[g].items.length; i++) {
      if (shoppingList[g].items[i].checked) {
        found.push(shoppingList[g].items[i]);
      }
    }
  }
  return found;
}

function escapeText(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// A starting guess for where an item is stored
function guessStorage(name) {
  var lower = name.toLowerCase();
  if (lower.indexOf("frozen") !== -1 || lower.indexOf("ice cream") !== -1) {
    return "Freezer";
  }
  var pantryWords = ["oil", "sauce", "rice", "pasta", "flour", "sugar", "beans", "cereal"];
  for (var i = 0; i < pantryWords.length; i++) {
    if (lower.indexOf(pantryWords[i]) !== -1) {
      return "Pantry";
    }
  }
  return "Fridge";
}

// A starting guess for how long it lasts, based on where it is stored
function guessExpiry(storage) {
  if (storage === "Freezer") {
    return 4;   // 6 months
  }
  if (storage === "Pantry") {
    return 3;   // 1 month
  }
  return 1;     // 1 week
}

// Convert the selected expiration period into a YYYY-MM-DD date
function getExpiryDate(expiry) {
  if (expiry.days === null) {
    return "";
  }

  var date = new Date();

  if (expiry.months) {
    date.setMonth(date.getMonth() + expiry.months);
  } else {
    date.setDate(date.getDate() + expiry.days);
  }

  var year = date.getFullYear();
  var month = String(date.getMonth() + 1).padStart(2, "0");
  var day = String(date.getDate()).padStart(2, "0");

  return year + "-" + month + "-" + day;
}

// Preserve the quantity and unit from the shopping list
function inventoryQty(qty) {
  var text = String(qty || "").replace(" needed", "").trim();

  if (!text) {
    return "1 item";
  }

  if (!isNaN(Number(text))) {
    var amount = Number(text);
    return amount + (amount === 1 ? " item" : " items");
  }

  return text;
}

// Builds the <option> tags for a drop-down
function makeOptions(labels, selectedIndex) {
  var html = "";
  for (var i = 0; i < labels.length; i++) {
    var selectedText = "";
    if (i === selectedIndex) {
      selectedText = " selected";
    }
    html += '<option value="' + i + '"' + selectedText + '>' + labels[i] + '</option>';
  }
  return html;
}

// ---------- Drawing the screen ----------
function showItems() {
  var items = getCheckedItems();

  if (items.length === 0) {
    summary.textContent = "Nothing to add";
    boughtArea.innerHTML = '<p class="empty-text">No items are checked off yet. Go back to your list and check off what you bought.</p>';
    confirmButton.style.display = "none";
    return;
  }

  if (items.length === 1) {
    summary.textContent = "1 item to add";
  } else {
    summary.textContent = items.length + " items to add";
  }

  var expiryLabels = [];
  for (var e = 0; e < expiryChoices.length; e++) {
    expiryLabels.push(expiryChoices[e].label);
  }

  var html = "";
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var guess = guessStorage(item.name);

    html += '<div class="bought-item">';
    html += '<div class="bought-title"><span>' + escapeText(item.name) + '</span><span>' + escapeText(item.qty) + '</span></div>';
    html += '<div class="bought-choices">';

    html += '<div class="field">';
    html += '<label for="storage' + item.id + '">Store in</label>';
    html += '<select id="storage' + item.id + '">' + makeOptions(storageChoices, storageChoices.indexOf(guess)) + '</select>';
    html += '</div>';

    html += '<div class="field">';
    html += '<label for="expires' + item.id + '">Expires in</label>';
    html += '<select id="expires' + item.id + '">' + makeOptions(expiryLabels, guessExpiry(guess)) + '</select>';
    html += '</div>';

    html += '</div>';
    html += '</div>';
  }

  boughtArea.innerHTML = html;
}

// ---------- Confirming ----------

function confirmAdd() {
  var items = getCheckedItems();

  // Put each item in the inventory
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var storage = document.getElementById("storage" + item.id).value;
    var expiry = expiryChoices[document.getElementById("expires" + item.id).value];
    var newQty = inventoryQty(item.qty);

    // Use the shared inventory array from data.js
    var existingItem = inventory.find(function (entry) {
      return entry.name.trim().toLowerCase() === item.name.trim().toLowerCase();
    });

    if (existingItem) {
      var currentMatch = existingItem.qty.match(/^([\d.]+)\s*(.*)$/);
      var purchasedMatch = newQty.match(/^([\d.]+)\s*(.*)$/);

      if (currentMatch && purchasedMatch) {
        var currentAmount = Number(currentMatch[1]);
        var purchasedAmount = Number(purchasedMatch[1]);

        var currentUnit = currentMatch[2].trim().toLowerCase();
        var purchasedUnit = purchasedMatch[2].trim().toLowerCase();

        existingItem.qty = (currentAmount + purchasedAmount) + " " + currentUnit;
      }

      // Restore the item to in-stock if it previously had no stock
      if (existingItem.status === "no-stock") {
        existingItem.status = "ok";
      }

    } else {
      addToInventory({
        name: item.name,
        storage: storageChoices[storage].toLowerCase(),
        qty: newQty,
        expiresAt: getExpiryDate(expiry),
        status: "ok"
      });
    }
  }

  // Save the shared inventory array
  saveData("kk_inventory", inventory);

  // Take the checked items off the shopping list
  for (var g = shoppingList.length - 1; g >= 0; g--) {
    for (var j = shoppingList[g].items.length - 1; j >= 0; j--) {
      if (shoppingList[g].items[j].checked) {
        shoppingList[g].items.splice(j, 1);
      }
    }
    if (shoppingList[g].items.length === 0) {
      shoppingList.splice(g, 1);
    }
  }

  saveData("kk_shoppingList", shoppingList);

  // Go back to the list with a confirmation message
  if (items.length === 1) {
    saveMessage("1 item was added to your inventory.");
  } else {
    saveMessage(items.length + " items were added to your inventory.");
  }

  window.location.href = "shopping.html";
}


function goBack() {
  window.location.href = "shopping.html";
}

// ---------- Start ----------
showItems();
