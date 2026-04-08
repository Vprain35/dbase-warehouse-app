async function loadInventory() {
    try {
        const response = await fetch('/inventory');
        const data = await response.json();

        const tbody = document.getElementById('inventory-body');
        tbody.innerHTML = '';

        data.forEach(item => {
            const row = document.createElement('tr');

            row.innerHTML = `
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.category}</td>
                <td>${item.quantity}</td>
                <td>$${item.price.toFixed(2)}</td>
                <td>${item.supplier || ''}</td>
                <td>${item.last_restocked || ''}</td>
                <td>${item.location || ''}</td>
                <td>
                    <button class="edit-btn" data-id="${item.id}">Edit</button>
                    <button class="delete-btn" data-id="${item.id}">Delete</button>
                </td>
            `;

            tbody.appendChild(row);
        });

        // Attach delete button listeners
        document.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', async (e) => {
                const id = e.target.dataset.id;
                if (confirm(`Are you sure you want to delete item ${id}?`)) {
                    try {
                        const res = await fetch(`/inventory/${id}`, { method: 'DELETE' });
                        const result = await res.json();
                        if (res.ok) {
                            alert(result.message);
                            loadInventory();
                        } else {
                            alert(result.detail || 'Error deleting item');
                        }
                    } catch (err) {
                        console.error('Delete failed', err);
                        alert('Delete failed');
                    }
                }
            });
        });

        // Attach edit button listeners
        document.querySelectorAll('.edit-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                const item = data.find(i => i.id == id);
                populateFormForEdit(item);
            });
        });

    } catch (error) {
        console.error('Failed to load inventory:', error);
    }
}

// Populate form for editing
function populateFormForEdit(item) {
    document.getElementById('form-heading').textContent = `Edit Item ${item.id}`;
    document.getElementById('form-submit-btn').textContent = 'Save Changes';
    document.getElementById('form-cancel-btn').style.display = 'inline';

    document.getElementById('edit-id').value = item.id;
    document.querySelector('input[name="name"]').value = item.name;
    document.querySelector('input[name="category"]').value = item.category;
    document.querySelector('input[name="quantity"]').value = item.quantity;
    document.querySelector('input[name="price"]').value = item.price;
    document.querySelector('input[name="supplier"]').value = item.supplier || '';
    document.querySelector('input[name="last_restocked"]').value = item.last_restocked || '';
    document.querySelector('input[name="location"]').value = item.location || '';
}

// Reset form to "Add" mode
function resetForm() {
    document.getElementById('form-heading').textContent = 'Add New Item';
    document.getElementById('form-submit-btn').textContent = 'Add Item';
    document.getElementById('form-cancel-btn').style.display = 'none';
    document.getElementById('edit-id').value = '';
    document.getElementById('add-item-form').reset();
}

// Handle form submission
const form = document.getElementById('add-item-form');
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const item = Object.fromEntries(formData.entries());
    item.quantity = parseInt(item.quantity) || 0;
    item.price = parseFloat(item.price) || 0.0;
    if (!item.last_restocked) delete item.last_restocked;

    const editId = document.getElementById('edit-id').value;
    try {
        let res;
        if (editId) {
            // PUT request to update existing item
            res = await fetch(`/inventory/${editId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(item)
            });
        } else {
            // POST request to add new item
            res = await fetch('/inventory', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(item)
            });
        }

        const result = await res.json();
        if (!res.ok) {
            alert(result.detail || 'Operation failed');
            return;
        }

        alert(editId ? `Item ${editId} updated` : `Item ${result.id} added`);
        resetForm();
        loadInventory();

    } catch (err) {
        console.error('Form submission failed', err);
        alert('Operation failed');
    }
});

// Cancel edit button
document.getElementById('form-cancel-btn').addEventListener('click', resetForm);

// Load inventory on page load
window.addEventListener('DOMContentLoaded', loadInventory);