// script.js

document.addEventListener("DOMContentLoaded", () => {
    const inventoryTable = document.getElementById("inventory-table");
    const form = document.getElementById("add-item-form");

    // Function to fetch and display inventory
    async function loadInventory() {
        inventoryTable.innerHTML = ""; // Clear existing rows
        try {
            const res = await fetch("/inventory");
            const items = await res.json();

            if (items.length === 0) {
                inventoryTable.innerHTML = "<tr><td colspan='8'>No items found</td></tr>";
                return;
            }

            items.forEach(item => {
                const row = document.createElement("tr");

                row.innerHTML = `
                    <td>${item.id}</td>
                    <td>${item.name}</td>
                    <td>${item.category}</td>
                    <td>${item.quantity}</td>
                    <td>${item.price.toFixed(2)}</td>
                    <td>${item.supplier || ""}</td>
                    <td>${item.last_restocked || ""}</td>
                    <td>${item.location || ""}</td>
                    <td><button class="delete-btn" data-id="${item.id}">Delete</button></td>
                `;

                inventoryTable.appendChild(row);
            });

            // Attach delete button handlers
            document.querySelectorAll(".delete-btn").forEach(btn => {
                btn.addEventListener("click", async () => {
                    const id = btn.dataset.id;
                    if (confirm(`Delete item ${id}?`)) {
                        await deleteItem(id);
                        loadInventory(); // Reload table
                    }
                });
            });

        } catch (err) {
            console.error("Error loading inventory:", err);
        }
    }

    // Function to delete an item
    async function deleteItem(id) {
        try {
            const res = await fetch(`/inventory/${id}`, { method: "DELETE" });
            const data = await res.json();
            alert(data.message);
        } catch (err) {
            console.error("Error deleting item:", err);
        }
    }

    // Function to add a new item
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const formData = new FormData(form);
        const item = Object.fromEntries(formData.entries());

        // Convert quantity and price to numbers
        item.quantity = parseInt(item.quantity) || 0;
        item.price = parseFloat(item.price) || 0.0;
        if (!item.last_restocked) delete item.last_restocked; // optional field

        try {
            const res = await fetch("/inventory", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(item)
            });

            if (!res.ok) {
                const err = await res.json();
                alert(`Error: ${err.detail || "Failed to add item"}`);
                return;
            }

            const newItem = await res.json();
            alert(`Added item with ID ${newItem.id}`);
            form.reset();
            loadInventory();
        } catch (err) {
            console.error("Error adding item:", err);
        }
    });

    // Initial load
    loadInventory();
});