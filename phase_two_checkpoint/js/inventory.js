
const INVENTORY_FILTERS_KEY = "kitchenKompanionInventoryFilters";
const STORAGE_LOCATIONS = ["fridge", "freezer", "pantry"];
const STOCK_FILTERS = ["in-stock", "out-of-stock"];
const DEFAULT_STORAGE = "fridge";
const DEFAULT_STOCK_FILTER = "in-stock";
const EXPIRING_SOON_DAYS = 3;

const UNIT_PLURALS = {
    item: "items",
    bottle: "bottles",
    bag: "bags",
    box: "boxes",
    can: "cans",
    lb: "lbs",
    oz: "oz",
    gallon: "gallons",
    dozen: "dozen",
    cup: "cups"
};

const UNIT_SINGULARS = {
    items: "item",
    bottles: "bottle",
    bags: "bag",
    boxes: "box",
    cans: "can",
    lbs: "lb",
    oz: "oz",
    gallons: "gallon",
    dozen: "dozen",
    cups: "cup"
};

const STATUS_LABELS = {
    expiring: "Expiring soon",
    expired: "Expired",
    "no-stock": "No stock"
};

const searchInput = document.querySelector("#inventory-search");
const filterButtons = document.querySelectorAll(".inventory-filter");
const inventoryList = document.querySelector("#inventory-list");

const editModal = document.querySelector("#edit-item-modal");
const editForm = document.querySelector("#edit-item-form");
const editIdInput = document.querySelector("#edit-item-id");
const editNameInput = document.querySelector("#edit-item-name");
const editStorageInput = document.querySelector("#edit-item-storage");
const editAmountInput = document.querySelector("#edit-item-amount");
const editUnitInput = document.querySelector("#edit-item-unit");
const editExpiryInput = document.querySelector("#edit-item-expiry");
const cancelEditBtn = document.querySelector("#cancel-edit-btn");
const deleteItemBtn = document.querySelector("#delete-item-btn");
const addItemBtn = document.querySelector("#add-item-btn");
const editModalTitle = document.querySelector("#edit-modal-title");
const duplicateItemWarning = document.querySelector("#duplicate-item-warning");

function loadInitialFilters() {
    const saved = JSON.parse(localStorage.getItem(INVENTORY_FILTERS_KEY) || "[]");
    const filters = new Set(Array.isArray(saved) ? saved : []);

    const savedStorage = STORAGE_LOCATIONS.filter((loc) => filters.has(loc));
    STORAGE_LOCATIONS.forEach((loc) => filters.delete(loc));
    filters.add(savedStorage[0] || DEFAULT_STORAGE);

    const savedStock = STOCK_FILTERS.filter((st) => filters.has(st));
    STOCK_FILTERS.forEach((st) => filters.delete(st));
    filters.add(savedStock[0] || DEFAULT_STOCK_FILTER);

    return filters;
}

const activeFilters = loadInitialFilters();

function normalizeUnit(unit = "") {
    const clean = unit.trim().toLowerCase();
    if (!clean) return "";
    if (UNIT_SINGULARS[clean]) return UNIT_SINGULARS[clean];
    if (UNIT_PLURALS[clean]) return clean;

    if (clean.endsWith("s")) {
        const withoutS = clean.slice(0, -1);
        if (UNIT_PLURALS[withoutS]) return withoutS;
    }

    return "";
}

function parseQty(rawQty) {
    const str = String(rawQty ?? "").trim();
    const match = str.match(/^(-?\d+(?:\.\d+)?)\s*(.*)$/);

    if (!match) {
        return { amount: 0, unit: normalizeUnit(str) };
    }

    const amount = parseFloat(match[1]);

    return {
        amount: Number.isNaN(amount) ? 0 : amount,
        unit: normalizeUnit(match[2])
    };
}

function formatQty(amount, unit = "") {
    const num = Number(amount);
    const singular = normalizeUnit(unit);

    if (!singular) return String(num);

    if (num === 1) {
        return `${num} ${singular}`;
    }

    const plural = UNIT_PLURALS[singular] || `${singular}s`;
    return `${num} ${plural}`;
}

function parseLocalDate(dateStr) {
    if (!dateStr || typeof dateStr !== "string") return null;

    const parts = dateStr.split("-").map(Number);

    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;

    return new Date(parts[0], parts[1] - 1, parts[2]);
}

function getDaysUntilExpiry(dateStr) {
    const target = parseLocalDate(dateStr);
    if (!target) return null;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffMs = target.getTime() - today.getTime();

    return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

function getExpiryStatus(dateStr) {
    const days = getDaysUntilExpiry(dateStr);

    if (days === null) return null;
    if (days < 0) return "expired";
    if (days <= EXPIRING_SOON_DAYS) return "expiring";

    return "ok";
}

// Automatically determines status from quantity and expiration date.
function resolveStatus(amount, expiresAt) {
    if (amount <= 0) return "no-stock";

    const expiryState = getExpiryStatus(expiresAt);

    if (expiryState === "expired") return "expired";
    if (expiryState === "expiring") return "expiring";

    return "ok";
}

function isOutOfStock(item, amount) {
    return amount <= 0;
}

function persistInventory() {
    saveData("kk_inventory", inventory);
}

function removeInventoryItem(itemId) {
    const index = inventory.findIndex((invItem) => invItem.id === itemId);

    if (index !== -1) {
        inventory.splice(index, 1);
        persistInventory();
        renderInventory();
    }
}

function checkDuplicateItemName() {
    if (!duplicateItemWarning || !editNameInput) return;

    const name = editNameInput.value.trim().toLowerCase();

    const duplicate = name !== "" && inventory.some(
        (item) => item.name.trim().toLowerCase() === name
    );

    duplicateItemWarning.hidden = !duplicate;
}

function openAddModal() {
    const searchValue = searchInput ? searchInput.value.trim() : "";

    editForm.reset();

    editIdInput.value = "";
    editModalTitle.textContent = "Add Item";

    editNameInput.value = searchValue;
    editStorageInput.value = "fridge";
    editAmountInput.value = "1";
    editUnitInput.value = "item";
    editExpiryInput.value = "";

    deleteItemBtn.hidden = true;

    checkDuplicateItemName();

    editModal.showModal();
    editNameInput.focus();
}

function openEditModal(item) {
    if (!editModal || !item) return;

    editModalTitle.textContent = "Edit Item";

    deleteItemBtn.hidden = false;

    if (duplicateItemWarning) {
        duplicateItemWarning.hidden = true;
    }

    const { amount, unit } = parseQty(item.qty);

    const storageNormalized = item.storage
        ? item.storage.charAt(0).toUpperCase() +
          item.storage.slice(1).toLowerCase()
        : "Fridge";

    editIdInput.value = item.id;
    editNameInput.value = item.name;

    editStorageInput.value = ["Fridge", "Freezer", "Pantry"].includes(storageNormalized)
        ? storageNormalized
        : "Fridge";

    editAmountInput.value = amount;
    editUnitInput.value = unit || "item";
    editExpiryInput.value = item.expiresAt || "";

    editModal.showModal();
}

function closeEditModal() {
    if (editModal && editModal.open) {
        editModal.close();
    }
}

function renderList(items) {
    if (!inventoryList) return;

    inventoryList.replaceChildren();

    if (items.length === 0) {
        const emptyRow = document.createElement("li");
        emptyRow.className = "inventory-empty";
        emptyRow.textContent = "No matching items found.";

        inventoryList.append(emptyRow);
        return;
    }

    items.forEach((item) => {
        const card = document.createElement("li");

        card.className = "inventory-card";
        card.dataset.id = item.id;
        card.tabIndex = 0;
        card.setAttribute("role", "button");
        card.setAttribute("aria-label", `Edit ${item.name}`);

        const info = document.createElement("div");
        info.className = "inventory-card-info";

        const title = document.createElement("h3");
        title.className = "inventory-card-title";
        title.textContent = item.name;

        info.append(title);

        const { amount, unit } = parseQty(item.qty);
        const statusKey = resolveStatus(amount, item.expiresAt);

        if (
            statusKey === "expiring" ||
            statusKey === "expired" ||
            statusKey === "no-stock"
        ) {
            const badges = document.createElement("div");
            badges.className = "inventory-card-badges";

            const statusBadge = document.createElement("span");
            statusBadge.className = `inventory-badge status-${statusKey}`;
            statusBadge.textContent = STATUS_LABELS[statusKey];

            badges.append(statusBadge);
            info.append(badges);
        }

        const actions = document.createElement("div");
        actions.className = "inventory-card-actions";

        const qtySpan = document.createElement("span");
        qtySpan.className = "inventory-qty-text";
        qtySpan.textContent = formatQty(amount, unit);

        const minusButton = document.createElement("button");
        minusButton.className = "qty-btn qty-btn-minus";
        minusButton.type = "button";
        minusButton.dataset.action = "decrement";
        minusButton.dataset.id = item.id;
        minusButton.setAttribute("aria-label", `Decrease ${item.name} quantity`);
        minusButton.textContent = "−";

        const plusButton = document.createElement("button");
        plusButton.className = "qty-btn qty-btn-plus";
        plusButton.type = "button";
        plusButton.dataset.action = "increment";
        plusButton.dataset.id = item.id;
        plusButton.setAttribute("aria-label", `Increase ${item.name} quantity`);
        plusButton.textContent = "+";

        actions.append(qtySpan, minusButton, plusButton);
        card.append(info, actions);

        inventoryList.append(card);
    });
}

function renderInventory() {
    const searchQuery = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    filterButtons.forEach((button) => {
        const filter = button.dataset.filter;
        const isActive = activeFilters.has(filter);

        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
    });

    const activeStorage =
        STORAGE_LOCATIONS.find((loc) => activeFilters.has(loc)) ||
        DEFAULT_STORAGE;

    const activeStock =
        STOCK_FILTERS.find((st) => activeFilters.has(st)) ||
        DEFAULT_STOCK_FILTER;

    const filteredItems = inventory.filter((item) => {
        const nameMatch = item.name.toLowerCase().includes(searchQuery);

        if (!nameMatch) return false;

        const itemLoc = item.storage
            ? item.storage.toLowerCase()
            : "fridge";

        if (itemLoc !== activeStorage) return false;

        const { amount } = parseQty(item.qty);
        const outOfStock = isOutOfStock(item, amount);

        if (activeStock === "out-of-stock" && !outOfStock) {
            return false;
        }

        if (activeStock === "in-stock" && outOfStock) {
            return false;
        }

        if (activeFilters.has("expiring")) {
            const effectiveStatus = resolveStatus(
                amount,
                item.expiresAt
            );

            if (
                effectiveStatus !== "expiring" &&
                effectiveStatus !== "expired"
            ) {
                return false;
            }
        }

        return true;
    });

    renderList(filteredItems);
}

if (addItemBtn) {
    addItemBtn.addEventListener("click", openAddModal);
}

if (editNameInput) {
    editNameInput.addEventListener("input", checkDuplicateItemName);
}

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const filter = button.dataset.filter;

        if (STORAGE_LOCATIONS.includes(filter)) {
            STORAGE_LOCATIONS.forEach((loc) => activeFilters.delete(loc));
            activeFilters.add(filter);
        } else if (STOCK_FILTERS.includes(filter)) {
            STOCK_FILTERS.forEach((st) => activeFilters.delete(st));
            activeFilters.add(filter);
        } else if (activeFilters.has(filter)) {
            activeFilters.delete(filter);
        } else {
            activeFilters.add(filter);
        }

        localStorage.setItem(
            INVENTORY_FILTERS_KEY,
            JSON.stringify(Array.from(activeFilters))
        );

        renderInventory();
    });
});

if (searchInput) {
    searchInput.addEventListener("input", renderInventory);
}

function handleListClick(event) {
    const actionButton = event.target.closest("button[data-action]");

    if (actionButton) {
        const itemId = Number(actionButton.dataset.id);
        const action = actionButton.dataset.action;

        const item = inventory.find(
            (invItem) => invItem.id === itemId
        );

        if (!item) return;

        const { amount, unit } = parseQty(item.qty);
        let currentQty = amount;

        if (action === "increment") {
            currentQty += 1;
        } else if (action === "decrement") {
            currentQty = Math.max(0, currentQty - 1);
        }

        item.qty = formatQty(currentQty, unit);
        item.status = resolveStatus(currentQty, item.expiresAt);

        persistInventory();
        renderInventory();

        return;
    }

    const card = event.target.closest(".inventory-card");

    if (card) {
        const itemId = Number(card.dataset.id);

        const item = inventory.find(
            (invItem) => invItem.id === itemId
        );

        if (item) {
            openEditModal(item);
        }
    }
}

if (inventoryList) {
    inventoryList.addEventListener("click", handleListClick);

    inventoryList.addEventListener("keydown", (event) => {
        if (
            (event.key === "Enter" || event.key === " ") &&
            event.target.classList.contains("inventory-card")
        ) {
            event.preventDefault();

            const itemId = Number(event.target.dataset.id);

            const item = inventory.find(
                (invItem) => invItem.id === itemId
            );

            if (item) openEditModal(item);
        }
    });
}

if (editForm) {
    editForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const isEditing = editIdInput.value !== "";
        const itemId = Number(editIdInput.value);

        const updatedName = editNameInput.value.trim();

        if (!updatedName) return;

        const updatedAmount = Math.max(
            0,
            parseFloat(editAmountInput.value) || 0
        );

        const updatedUnit = editUnitInput.value;
        const updatedExpiry = editExpiryInput
            ? editExpiryInput.value.trim()
            : "";

        const updatedStatus = resolveStatus(
            updatedAmount,
            updatedExpiry
        );

        const updatedItem = {
            name: updatedName,
            storage: editStorageInput.value.toLowerCase(),
            qty: formatQty(updatedAmount, updatedUnit),
            expiresAt: updatedExpiry,
            status: updatedStatus
        };

        if (isEditing) {
            const item = inventory.find(
                (invItem) => invItem.id === itemId
            );

            if (!item) return;

            Object.assign(item, updatedItem);
        } else {
            const existingItem = inventory.find(
                (item) => item.name.trim().toLowerCase() === updatedName.toLowerCase()
            );

            if (existingItem) {
                Object.assign(existingItem, updatedItem);
            } else {
                const newId = inventory.length > 0
                    ? Math.max(
                        ...inventory.map(
                            (item) => Number(item.id) || 0
                        )
                    ) + 1
                    : 1;

                inventory.push({
                    id: newId,
                    ...updatedItem
                });
            }
        }

        persistInventory();
        closeEditModal();
        renderInventory();
    });
}

if (deleteItemBtn) {
    deleteItemBtn.addEventListener("click", () => {
        const itemId = Number(editIdInput.value);

        closeEditModal();
        removeInventoryItem(itemId);
    });
}

if (cancelEditBtn) {
    cancelEditBtn.addEventListener("click", closeEditModal);
}

if (editModal) {
    editModal.addEventListener("click", (event) => {
        if (event.target === editModal) {
            closeEditModal();
        }
    });
}

renderInventory();
