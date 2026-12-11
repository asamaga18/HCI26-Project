(() => {
    const app = document.querySelector(".app");
    const editableSelector = [
        "textarea:not([disabled]):not([readonly])",
        "input:not([type]):not([disabled]):not([readonly])",
        "input[type='text']:not([disabled]):not([readonly])",
        "input[type='search']:not([disabled]):not([readonly])",
        "input[type='email']:not([disabled]):not([readonly])",
        "input[type='number']:not([disabled]):not([readonly])",
        "input[type='tel']:not([disabled]):not([readonly])",
        "input[type='url']:not([disabled]):not([readonly])"
    ].join(",");
    let activeField = null;
    let keyboard = null;
    let numberLayout = false;
    let symbolLayout = false;
    let shifted = false;

    function isEditable(element) {
        return element instanceof HTMLElement && element.matches(editableSelector);
    }

    function createKey(label, action, value, className = "") {
        const button = document.createElement("button");
        button.className = `keyboard-key${className ? ` ${className}` : ""}`;
        button.type = "button";
        button.textContent = label;
        if (action) button.dataset.action = action;
        if (value !== undefined) button.dataset.value = value;
        button.setAttribute("aria-label", action || label);
        button.addEventListener("pointerdown", (event) => event.preventDefault());
        return button;
    }

    function addRow(rows, keys) {
        const row = document.createElement("div");
        row.className = "keyboard-row";
        keys.forEach((key) => row.append(key));
        rows.append(row);
    }

    function renderKeyboard() {
        if (!keyboard) return;
        keyboard.replaceChildren();

        const top = document.createElement("div");
        top.className = "keyboard-top";
        const language = document.createElement("span");
        language.textContent = numberLayout ? "123" : "English (US)";
        const done = createKey("Done", "done", undefined, "done");
        top.append(language, done);
        keyboard.append(top);

        if (numberLayout || symbolLayout) {
            const rows = document.createElement("div");
            rows.className = "keyboard-rows";
            addRow(rows, ["1", "2", "3"].map((key) => createKey(key, null, key)));
            addRow(rows, ["4", "5", "6"].map((key) => createKey(key, null, key)));
            addRow(rows, ["7", "8", "9"].map((key) => createKey(key, null, key)));
            addRow(rows, [
                createKey(symbolLayout && !numberLayout ? "ABC" : "−", symbolLayout && !numberLayout ? "letters" : null, symbolLayout && !numberLayout ? undefined : "-"),
                createKey("0", null, "0"),
                createKey(".", null, "."),
                createKey("⌫", "backspace", undefined, "utility")
            ]);
            keyboard.append(rows);
            if (keyboard.parentElement?.classList.contains("app-dialog")) {
                const dialog = keyboard.parentElement;
                requestAnimationFrame(() => {
                    if (keyboard?.parentElement === dialog) {
                        dialog.style.setProperty("--keyboard-height", `${keyboard.getBoundingClientRect().height}px`);
                    }
                });
            }
            return;
        }

        const rows = document.createElement("div");
        rows.className = "keyboard-rows";
        addRow(rows, Array.from("qwertyuiop").map((key) => createKey(shifted ? key.toUpperCase() : key, null, shifted ? key.toUpperCase() : key)));
        addRow(rows, Array.from("asdfghjkl").map((key) => createKey(shifted ? key.toUpperCase() : key, null, shifted ? key.toUpperCase() : key)));
        addRow(rows, [
            createKey("⇧", "shift", undefined, "utility"),
            ...Array.from("zxcvbnm").map((key) => createKey(shifted ? key.toUpperCase() : key, null, shifted ? key.toUpperCase() : key)),
            createKey("⌫", "backspace", undefined, "utility")
        ]);
        addRow(rows, [
            createKey("?123", "symbols", undefined, "utility"),
            createKey(",", null, ",", "utility"),
            createKey("space", null, " ", "space"),
            createKey(".", null, "."),
            createKey("↵", "enter", undefined, "utility")
        ]);
        keyboard.append(rows);
        if (keyboard.parentElement?.classList.contains("app-dialog")) {
            const dialog = keyboard.parentElement;
            requestAnimationFrame(() => {
                if (keyboard?.parentElement === dialog) {
                    dialog.style.setProperty("--keyboard-height", `${keyboard.getBoundingClientRect().height}px`);
                }
            });
        }
    }

    function openKeyboard(field) {
        if (!app) return;
        const host = field.closest(".app-dialog") || document.body;
        if (!keyboard || keyboard.parentElement !== host) {
            removeKeyboard();
            keyboard = document.createElement("section");
            keyboard.className = "onscreen-keyboard";
            keyboard.setAttribute("aria-label", "On-screen keyboard");
            keyboard.addEventListener("click", handleKeyClick);
            host.append(keyboard);
        }

        activeField = field;
        numberLayout = field instanceof HTMLInputElement && field.type === "number";
        symbolLayout = false;
        shifted = false;
        app.classList.add("keyboard-open");
        renderKeyboard();

        requestAnimationFrame(() => {
            if (!keyboard || !activeField) return;
            const keyboardTop = keyboard.getBoundingClientRect().top;
            if (activeField.getBoundingClientRect().bottom > keyboardTop - 12) {
                activeField.scrollIntoView({ block: "center", behavior: "smooth" });
            }
        });
    }

    function removeKeyboard() {
        if (!keyboard) return;
        const host = keyboard.parentElement;
        if (host?.classList.contains("app-dialog")) {
            host.style.removeProperty("--keyboard-height");
        }
        keyboard.remove();
        keyboard = null;
    }

    function closeKeyboard() {
        removeKeyboard();
        activeField = null;
        app?.classList.remove("keyboard-open");
    }

    function insertText(value) {
        if (!activeField) return;
        const field = activeField;

        if (field instanceof HTMLInputElement && field.type === "number") {
            field.value += value;
        } else {
            const start = field.selectionStart ?? field.value.length;
            const end = field.selectionEnd ?? start;
            field.setRangeText(value, start, end, "end");
        }
        field.dispatchEvent(new Event("input", { bubbles: true }));
    }

    function deleteText() {
        if (!activeField) return;
        const field = activeField;
        if (field instanceof HTMLInputElement && field.type === "number") {
            field.value = field.value.slice(0, -1);
        } else {
            const start = field.selectionStart ?? field.value.length;
            const end = field.selectionEnd ?? start;
            if (start === end && start > 0) {
                field.setRangeText("", start - 1, end, "end");
            } else {
                field.setRangeText("", start, end, "end");
            }
        }
        field.dispatchEvent(new Event("input", { bubbles: true }));
    }

    function handleKeyClick(event) {
        const key = event.target.closest("button");
        if (!key || !keyboard?.contains(key)) return;

        switch (key.dataset.action) {
            case "done":
                activeField?.blur();
                closeKeyboard();
                return;
            case "shift":
                shifted = !shifted;
                renderKeyboard();
                return;
            case "symbols":
                symbolLayout = true;
                renderKeyboard();
                return;
            case "letters":
                symbolLayout = false;
                renderKeyboard();
                return;
            case "backspace":
                deleteText();
                return;
            case "enter":
                if (activeField instanceof HTMLTextAreaElement) {
                    insertText("\n");
                } else {
                    activeField?.blur();
                    closeKeyboard();
                }
                return;
            default:
                insertText(key.dataset.value || "");
                if (shifted) {
                    shifted = false;
                    renderKeyboard();
                }
        }
    }

    document.addEventListener("focusin", (event) => {
        if (isEditable(event.target)) openKeyboard(event.target);
    });

    document.addEventListener("focusout", () => {
        window.setTimeout(() => {
            if (isEditable(document.activeElement)) {
                openKeyboard(document.activeElement);
            } else {
                closeKeyboard();
            }
        }, 0);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && keyboard) closeKeyboard();
    });
})();
