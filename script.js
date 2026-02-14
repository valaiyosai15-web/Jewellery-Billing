// Jewelry Billing System - Valai Yosai
class JewelryBillingSystem {
    constructor() {
        this.stock = [];
        this.cart = [];
        this.sales = [];
        this.orderIdCounter = 1;
        this.init();
    }

    init() {
        this.loadFromLocalStorage();
        this.setupEventListeners();
        this.renderCatalogue();
        this.renderCart();
        this.renderStockTable();
        this.setDefaultDates();
    }

    // Local Storage Management
    loadFromLocalStorage() {
        this.stock = JSON.parse(localStorage.getItem('jewelryStock') || '[]');
        this.cart = JSON.parse(localStorage.getItem('jewelryCart') || '[]');
        this.sales = JSON.parse(localStorage.getItem('jewelrySales') || '[]');
        this.orderIdCounter = parseInt(localStorage.getItem('orderIdCounter') || '1');
    }

    saveToLocalStorage() {
        localStorage.setItem('jewelryStock', JSON.stringify(this.stock));
        localStorage.setItem('jewelryCart', JSON.stringify(this.cart));
        localStorage.setItem('jewelrySales', JSON.stringify(this.sales));
        localStorage.setItem('orderIdCounter', this.orderIdCounter.toString());
    }

    // Event Listeners
    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('[data-bs-toggle="tab"]').forEach(tab => {
            tab.addEventListener('click', (e) => {
                document.querySelectorAll('.tab-content').forEach(content => {
                    content.classList.remove('show', 'active');
                });
                document.querySelectorAll('.nav-link').forEach(link => {
                    link.classList.remove('active');
                });
                
                const targetId = e.target.getAttribute('data-bs-target');
                const targetContent = document.querySelector(targetId);
                const targetTab = e.target;
                
                if (targetContent && targetTab) {
                    targetContent.classList.add('show', 'active');
                    targetTab.classList.add('active');
                }
            });
        });

        // Catalogue filters
        document.getElementById('catalogueSearch').addEventListener('input', () => this.renderCatalogue());
        document.getElementById('categoryFilter').addEventListener('change', () => this.renderCatalogue());
        document.getElementById('sizeFilter').addEventListener('input', () => this.renderCatalogue());
        document.getElementById('sortBy').addEventListener('change', () => this.renderCatalogue());

        // Cart
        document.getElementById('proceedToPayment').addEventListener('click', () => this.showPaymentModal());

        // Stock Register
        document.getElementById('addItemBtn').addEventListener('click', () => this.addInlineItem());
        document.getElementById('downloadExcelBtn').addEventListener('click', () => this.downloadStockExcel());
        document.getElementById('uploadExcelBtn').addEventListener('click', () => {
            document.getElementById('excelFileInput').click();
        });
        document.getElementById('excelFileInput').addEventListener('change', (e) => this.uploadExcel(e));
        document.getElementById('saveItemBtn').addEventListener('click', () => this.saveItem());
        document.getElementById('selectAllCheckbox').addEventListener('change', (e) => this.toggleSelectAll(e.target.checked));
        document.getElementById('deleteSelectedBtn').addEventListener('click', () => this.deleteSelectedItems());

        // Sales Reports
        document.getElementById('dailyRadio').addEventListener('change', (e) => {
            document.getElementById('dailyDateContainer').style.display = e.target.checked ? 'block' : 'none';
            document.getElementById('monthlyDateContainer').style.display = e.target.checked ? 'none' : 'block';
        });
        document.getElementById('monthlyRadio').addEventListener('change', (e) => {
            document.getElementById('dailyDateContainer').style.display = e.target.checked ? 'none' : 'block';
            document.getElementById('monthlyDateContainer').style.display = e.target.checked ? 'block' : 'none';
        });
        document.getElementById('viewReportBtn').addEventListener('click', () => this.viewReport());
        document.getElementById('downloadReportBtn').addEventListener('click', () => this.downloadSalesReport());
        document.getElementById('resetReportBtn').addEventListener('click', () => this.resetSalesReports());
        document.getElementById('printReportBtn').addEventListener('click', () => this.printReport());

        // Payment
        document.getElementById('cashRadio').addEventListener('change', (e) => {
            document.getElementById('cashPaymentContainer').style.display = e.target.checked ? 'block' : 'none';
            document.getElementById('balanceContainer').style.display = e.target.checked ? 'block' : 'none';
        });
        document.getElementById('upiRadio').addEventListener('change', (e) => {
            document.getElementById('cashPaymentContainer').style.display = e.target.checked ? 'none' : 'block';
            document.getElementById('balanceContainer').style.display = e.target.checked ? 'none' : 'block';
        });
        document.getElementById('amountReceived').addEventListener('input', (e) => this.calculateBalance());
        document.getElementById('confirmPaymentBtn').addEventListener('click', () => this.confirmPayment());
    }

    // Catalogue Functions
    renderCatalogue() {
        const catalogueList = document.getElementById('catalogueList');
        const searchTerm = document.getElementById('catalogueSearch').value.toLowerCase();
        const categoryFilter = document.getElementById('categoryFilter').value;
        const sizeFilter = document.getElementById('sizeFilter').value.toLowerCase();
        const sortBy = document.getElementById('sortBy').value;

        let filteredItems = this.stock.filter(item => {
            const matchesSearch = item.category.toLowerCase().includes(searchTerm) || 
                               item.class.toLowerCase().includes(searchTerm) ||
                               item.size.toLowerCase().includes(searchTerm) ||
                               item.id.toLowerCase().includes(searchTerm);
            const matchesCategory = !categoryFilter || item.category === categoryFilter;
            const matchesSize = !sizeFilter || item.size.toLowerCase().includes(sizeFilter);
            return matchesSearch && matchesCategory && matchesSize;
        });

        // Sort items
        filteredItems.sort((a, b) => {
            switch(sortBy) {
                case 'price-low':
                    return a.price - b.price;
                case 'price-high':
                    return b.price - a.price;
                case 'name':
                default:
                    return a.category.localeCompare(b.category);
            }
        });

        // Create table HTML
        let html = '<table class="table table-striped table-hover"><thead><tr>';
        html += '<th>ID</th><th>Category</th><th>Size</th><th>Class</th><th>Qty (Nos.)</th><th>Price (Rs.)</th><th>Actions</th>';
        html += '</tr></thead><tbody>';

        filteredItems.forEach(item => {
            const stockClass = item.quantity > 0 ? 'item-stock' : 'stock-low';
            const stockText = item.quantity > 0 ? `${item.quantity} Nos.` : 'Out of Stock';
            
            html += `<tr class="catalogue-item">`;
            html += `<td class="item-id">${item.id}</td>`;
            html += `<td>${item.category}</td>`;
            html += `<td>${item.size}</td>`;
            html += `<td>${item.class}</td>`;
            html += `<td class="${stockClass}">${stockText}</td>`;
            html += `<td class="item-price">₹${item.price.toLocaleString('en-IN')}</td>`;
            html += `<td><div class="quantity-controls">`;
            html += `<button class="quantity-btn" onclick="billingSystem.updateQuantity('${item.id}', -1)" ${item.quantity === 0 ? 'disabled' : ''}>-</button>`;
            html += `<span class="quantity-display" id="qty-${item.id}">0</span>`;
            html += `<button class="quantity-btn" onclick="billingSystem.updateQuantity('${item.id}', 1)" ${item.quantity === 0 ? 'disabled' : ''}>+</button>`;
            html += `</div><button class="btn btn-pink btn-sm" onclick="billingSystem.addToCart('${item.id}')" ${item.quantity === 0 ? 'disabled' : ''}>Add to Cart</button></td>`;
            html += '</tr>';
        });

        html += '</tbody></table>';
        catalogueList.innerHTML = html;
    }

    updateQuantity(itemId, change) {
        const display = document.getElementById(`qty-${itemId}`);
        if (display) {
            const currentQty = parseInt(display.textContent);
            const newQty = Math.max(0, currentQty + change);
            display.textContent = newQty;
        }
    }

    addToCart(itemId) {
        const item = this.stock.find(i => i.id === itemId);
        if (!item || item.quantity === 0) return;

        const qtyDisplay = document.getElementById(`qty-${itemId}`);
        const quantity = parseInt(qtyDisplay.textContent);
        
        if (quantity > 0 && quantity <= item.quantity) {
            const cartItem = {
                ...item,
                cartQuantity: quantity,
                totalPrice: item.price * quantity
            };
            
            this.cart.push(cartItem);
            this.saveToLocalStorage();
            this.renderCart();
            this.showMessage(`${item.category} added to cart!`, 'success');
            
            // Update stock
            item.quantity -= quantity;
            this.saveToLocalStorage();
            this.renderCatalogue();
            this.renderStockTable();
            
            // Reset quantity display
            qtyDisplay.textContent = '0';
        } else {
            this.showMessage('Insufficient stock or invalid quantity', 'error');
        }
    }

    // Cart Functions
    renderCart() {
        const cartItems = document.getElementById('cartItems');
        const cartTotal = document.getElementById('cartTotal');
        
        if (this.cart.length === 0) {
            cartItems.innerHTML = '<p class="text-center text-muted">Your cart is empty</p>';
            cartTotal.textContent = '0';
            return;
        }

        let html = '';
        let total = 0;
        
        this.cart.forEach((item, index) => {
            html += `<div class="cart-item">`;
            html += `<div class="d-flex justify-content-between align-items-center">`;
            html += `<div>`;
            html += `<strong>${item.category} - ${item.class}</strong><br>`;
            html += `<small>Size: ${item.size} | Qty: ${item.cartQuantity}</small>`;
            html += `</div>`;
            html += `<div class="text-end">`;
            html += `<strong>₹${item.totalPrice.toLocaleString('en-IN')}</strong><br>`;
            html += `<button class="btn btn-sm btn-outline-danger" onclick="billingSystem.removeFromCart(${index})">Remove</button>`;
            html += `</div>`;
            html += `</div>`;
            total += item.totalPrice;
        });

        cartItems.innerHTML = html;
        cartTotal.textContent = total.toLocaleString('en-IN');
    }

    removeFromCart(index) {
        const cartItem = this.cart[index];
        if (cartItem) {
            // Restore stock quantity
            const stockItem = this.stock.find(item => item.id === cartItem.id);
            if (stockItem) {
                stockItem.quantity += cartItem.cartQuantity;
            }
            
            this.cart.splice(index, 1);
            this.saveToLocalStorage();
            this.renderCart();
            this.renderCatalogue();
            this.renderStockTable();
            this.showMessage('Item removed from cart and stock restored!', 'success');
        }
    }

    showPaymentModal() {
        if (this.cart.length === 0) {
            this.showMessage('Your cart is empty', 'error');
            return;
        }

        const total = this.cart.reduce((sum, item) => sum + item.totalPrice, 0);
        document.getElementById('paymentTotal').textContent = total.toLocaleString('en-IN');
        document.getElementById('amountReceived').value = '';
        document.getElementById('balanceToReturn').textContent = '0';
        
        const modal = new bootstrap.Modal(document.getElementById('paymentModal'));
        modal.show();
    }

    calculateBalance() {
        const total = parseFloat(document.getElementById('paymentTotal').textContent.replace(/,/g, ''));
        const received = parseFloat(document.getElementById('amountReceived').value) || 0;
        const balance = received - total;
        document.getElementById('balanceToReturn').textContent = balance >= 0 ? balance.toLocaleString('en-IN') : '0';
    }

    confirmPayment() {
        const total = this.cart.reduce((sum, item) => sum + item.totalPrice, 0);
        const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
        const amountReceived = paymentMethod === 'cash' ? 
            parseFloat(document.getElementById('amountReceived').value) || 0 : total;
        
        if (paymentMethod === 'cash' && amountReceived < total) {
            this.showMessage('Insufficient amount received!', 'error');
            return;
        }
        
        const sale = {
            orderId: `OID${String(this.orderIdCounter).padStart(4, '0')}`,
            date: new Date().toISOString().split('T')[0],
            items: [...this.cart],
            totalAmount: total,
            paymentMode: paymentMethod,
            cashReceived: amountReceived,
            balance: amountReceived - total
        };

        this.sales.push(sale);
        this.orderIdCounter++;
        this.saveToLocalStorage();

        // Update stock - reduce quantity for sold items
        this.cart.forEach(cartItem => {
            const stockItem = this.stock.find(item => item.id === cartItem.id);
            if (stockItem) {
                stockItem.quantity -= cartItem.cartQuantity;
                // Ensure quantity doesn't go below zero
                stockItem.quantity = Math.max(0, stockItem.quantity);
            }
        });
        this.saveToLocalStorage();

        this.showMessage('Payment confirmed successfully!', 'success');
        this.cart = [];
        this.saveToLocalStorage();
        this.renderCart();
        this.renderCatalogue();
        this.renderStockTable(); // Refresh stock table to show updated quantities

        const modal = bootstrap.Modal.getInstance(document.getElementById('paymentModal'));
        modal.hide();
    }

    // Stock Register Functions
    renderStockTable() {
        const stockTableBody = document.getElementById('stockTableBody');
        
        if (this.stock.length === 0) {
            stockTableBody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">No items in stock register</td></tr>';
            return;
        }

        let html = '';
        this.stock.forEach(item => {
            const statusClass = item.quantity > 0 ? 'stock-active' : 'stock-inactive';
            const statusText = item.quantity > 0 ? 'In Stock' : 'Out of Stock';
            const statusBadge = `<span class="stock-status ${statusClass}">${statusText}</span>`;
            
            html += `<tr id="row-${item.id}">`;
            html += `<td><input type="checkbox" class="item-checkbox" value="${item.id}"></td>`;
            html += `<td class="editable-field" data-field="id" data-id="${item.id}">${item.id}</td>`;
            html += `<td class="editable-field" data-field="category" data-id="${item.id}">${item.category}</td>`;
            html += `<td class="editable-field" data-field="size" data-id="${item.id}">${item.size}</td>`;
            html += `<td class="editable-field" data-field="class" data-id="${item.id}">${item.class}</td>`;
            html += `<td class="editable-field" data-field="quantity" data-id="${item.id}">${item.quantity} Nos.</td>`;
            html += `<td class="editable-field" data-field="price" data-id="${item.id}">₹${item.price.toLocaleString('en-IN')}</td>`;
            html += `<td>${statusBadge}</td>`;
            html += `<td>`;
            html += `<div class="btn-group btn-group-sm">`;
            html += `<button class="btn btn-sm btn-outline-primary" onclick="billingSystem.editInlineItem('${item.id}')">Edit</button>`;
            html += `<button class="btn btn-sm ${item.status === 'Active' ? 'btn-outline-warning' : 'btn-outline-success'}" onclick="billingSystem.toggleStatus('${item.id}')">${item.status === 'Active' ? 'Deactivate' : 'Activate'}</button>`;
            html += `<button class="btn btn-sm btn-outline-danger" onclick="billingSystem.deleteItem('${item.id}')">Delete</button>`;
            html += `</div>`;
            html += `</td>`;
            html += `</tr>`;
        });

        stockTableBody.innerHTML = html;
    }

    addInlineItem() {
        const stockTableBody = document.getElementById('stockTableBody');
        const newId = `JWL${String(this.stock.length + 1).padStart(3, '0')}`;
        
        const newRow = document.createElement('tr');
        newRow.id = `row-new`;
        newRow.innerHTML = `
            <td></td>
            <td><input type="text" class="form-control form-control-sm" value="${newId}" readonly></td>
            <td><select class="form-select form-select-sm" id="new-category">
                <option value="">Select Category</option>
                <option value="Necklace">Necklace</option>
                <option value="Earrings">Earrings</option>
                <option value="Bracelet">Bracelet</option>
                <option value="Ring">Ring</option>
                <option value="Bangles">Bangles</option>
            </select></td>
            <td><input type="text" class="form-control form-control-sm" id="new-size" placeholder="Size"></td>
            <td><input type="text" class="form-control form-control-sm" id="new-class" placeholder="Class"></td>
            <td><input type="number" class="form-control form-control-sm" id="new-quantity" min="0" placeholder="Qty"></td>
            <td><input type="number" class="form-control form-control-sm" id="new-price" min="0" step="0.01" placeholder="Price"></td>
            <td><span class="stock-status stock-active">In Stock</span></td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-sm btn-success" onclick="billingSystem.saveInlineItem()">Save</button>
                    <button class="btn btn-sm btn-secondary" onclick="billingSystem.cancelInlineItem()">Cancel</button>
                </div>
            </td>
        `;
        
        stockTableBody.appendChild(newRow);
    }

    editInlineItem(itemId) {
        const item = this.stock.find(i => i.id === itemId);
        if (!item) return;

        const row = document.getElementById(`row-${itemId}`);
        const fields = ['category', 'size', 'class', 'quantity', 'price'];
        
        row.querySelectorAll('.editable-field').forEach(cell => {
            const field = cell.dataset.field;
            if (field === 'id') return; // ID is not editable
            
            let input;
            if (field === 'category') {
                input = document.createElement('select');
                input.className = 'form-select form-select-sm';
                ['Necklace', 'Earrings', 'Bracelet', 'Ring', 'Bangles'].forEach(cat => {
                    const option = document.createElement('option');
                    option.value = cat;
                    option.textContent = cat;
                    option.selected = cat === item[field];
                    input.appendChild(option);
                });
            } else if (field === 'quantity' || field === 'price') {
                input = document.createElement('input');
                input.type = 'number';
                input.className = 'form-control form-control-sm';
                input.min = '0';
                if (field === 'price') input.step = '0.01';
                input.value = item[field];
            } else {
                input = document.createElement('input');
                input.type = 'text';
                input.className = 'form-control form-control-sm';
                input.value = item[field];
            }
            
            cell.innerHTML = '';
            cell.appendChild(input);
        });

        // Update action buttons
        const actionCell = row.querySelector('td:last-child');
        actionCell.innerHTML = `
            <div class="btn-group btn-group-sm">
                <button class="btn btn-sm btn-success" onclick="billingSystem.saveInlineItem('${itemId}')">Save</button>
                <button class="btn btn-sm btn-secondary" onclick="billingSystem.cancelInlineItem('${itemId}')">Cancel</button>
            </div>
        `;
    }

    saveInlineItem(itemId = null) {
        const row = document.getElementById(itemId ? `row-${itemId}` : 'row-new');
        if (!row) return;

        const itemData = {
            category: row.querySelector('#new-category, select[data-field="category"]').value,
            size: row.querySelector('#new-size, input[data-field="size"]').value,
            class: row.querySelector('#new-class, input[data-field="class"]').value,
            quantity: parseInt(row.querySelector('#new-quantity, input[data-field="quantity"]').value) || 0,
            price: parseFloat(row.querySelector('#new-price, input[data-field="price"]').value) || 0,
            status: 'Active'
        };

        if (!itemData.category || !itemData.size || !itemData.class) {
            this.showMessage('Please fill all required fields', 'error');
            return;
        }

        if (itemId) {
            // Update existing item
            const index = this.stock.findIndex(i => i.id === itemId);
            if (index !== -1) {
                this.stock[index] = { ...this.stock[index], ...itemData };
            }
        } else {
            // Add new item
            const newId = `JWL${String(this.stock.length + 1).padStart(3, '0')}`;
            this.stock.push({ ...itemData, id: newId });
        }

        this.saveToLocalStorage();
        this.renderStockTable();
        this.renderCatalogue();
        this.showMessage(itemId ? 'Item updated successfully!' : 'Item added successfully!', 'success');
    }

    cancelInlineItem(itemId = null) {
        this.renderStockTable();
    }

    showItemModal(itemId = null) {
        const modal = new bootstrap.Modal(document.getElementById('itemModal'));
        const form = document.getElementById('itemForm');
        
        if (itemId) {
            const item = this.stock.find(i => i.id === itemId);
            if (item) {
                document.getElementById('itemModalTitle').textContent = 'Edit Item';
                document.getElementById('itemId').value = item.id;
                document.getElementById('itemCategory').value = item.category;
                document.getElementById('itemSize').value = item.size;
                document.getElementById('itemClass').value = item.class;
                document.getElementById('itemQuantity').value = item.quantity;
                document.getElementById('itemPrice').value = item.price;
                document.getElementById('itemStatus').value = item.status;
            }
        } else {
            document.getElementById('itemModalTitle').textContent = 'Add Item';
            form.reset();
        }
        
        modal.show();
    }

    saveItem() {
        const form = document.getElementById('itemForm');
        const itemId = document.getElementById('itemId').value;
        
        const itemData = {
            category: document.getElementById('itemCategory').value,
            size: document.getElementById('itemSize').value,
            class: document.getElementById('itemClass').value,
            quantity: parseInt(document.getElementById('itemQuantity').value),
            price: parseFloat(document.getElementById('itemPrice').value),
            status: document.getElementById('itemStatus').value
        };

        if (itemId) {
            // Edit existing item
            const index = this.stock.findIndex(i => i.id === itemId);
            if (index !== -1) {
                this.stock[index] = { ...this.stock[index], ...itemData };
            }
        } else {
            // Add new item
            const newId = `JWL${String(this.stock.length + 1).padStart(3, '0')}`;
            this.stock.push({ ...itemData, id: newId });
        }

        this.saveToLocalStorage();
        this.renderStockTable();
        this.renderCatalogue();

        const modal = bootstrap.Modal.getInstance(document.getElementById('itemModal'));
        modal.hide();
        
        this.showMessage(itemId ? 'Item updated successfully!' : 'Item added successfully!', 'success');
    }

    editItem(itemId) {
        this.showItemModal(itemId);
    }

    toggleStatus(itemId) {
        const item = this.stock.find(i => i.id === itemId);
        if (item) {
            item.status = item.status === 'Active' ? 'Inactive' : 'Active';
            this.saveToLocalStorage();
            this.renderStockTable();
            this.showMessage(`Item ${item.status === 'Active' ? 'deactivated' : 'activated'} successfully!`, 'success');
        }
    }

    deleteItem(itemId) {
        if (confirm('Are you sure you want to delete this item?')) {
            this.stock = this.stock.filter(item => item.id !== itemId);
            this.saveToLocalStorage();
            this.renderStockTable();
            this.renderCatalogue();
            this.showMessage('Item deleted successfully!', 'success');
        }
    }

    toggleSelectAll(checked) {
        document.querySelectorAll('.item-checkbox').forEach(checkbox => {
            checkbox.checked = checked;
        });
    }

    deleteSelectedItems() {
        const selectedCheckboxes = document.querySelectorAll('.item-checkbox:checked');
        if (selectedCheckboxes.length === 0) {
            this.showMessage('No items selected', 'error');
            return;
        }

        if (confirm(`Are you sure you want to delete ${selectedCheckboxes.length} item(s)?`)) {
            const selectedIds = Array.from(selectedCheckboxes).map(cb => cb.value);
            this.stock = this.stock.filter(item => !selectedIds.includes(item.id));
            this.saveToLocalStorage();
            this.renderStockTable();
            this.renderCatalogue();
            this.showMessage(`${selectedIds.length} item(s) deleted successfully!`, 'success');
        }
    }

    downloadStockExcel() {
        if (this.stock.length === 0) {
            this.showMessage('No items to download', 'error');
            return;
        }

        const ws = XLSX.utils.json_to_sheet(this.stock.map(item => ({
            'ID': item.id,
            'Category': item.category,
            'Size': item.size,
            'Class': item.class,
            'Qty (Nos.)': item.quantity,
            'Price (Rs.)': item.price,
            'Status': item.status
        })));

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Stock Register");
        XLSX.writeFile(wb, "stock_register.xlsx");
    }

    uploadExcel(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = new Uint8Array(event.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                const jsonData = XLSX.utils.sheet_to_json(firstSheet);

                // Validate columns - Map table headers to Excel headers
                const tableHeaderToExcelMap = {
                    'ID': ['ID', 'id'],
                    'Category': ['Category', 'category'],
                    'Size': ['Size', 'size'],
                    'Class': ['Class', 'class'],
                    'Qty (Nos.)': ['Quantity', 'quantity', 'Qty (Units)', 'Qty (Nos.)', 'qty', 'Units', 'Nos'],
                    'Price (Rs.)': ['Price', 'price', 'Price (Rs.)', 'Amount', 'Cost'],
                    'Status': ['Status', 'status', 'Stock Status', 'Availability']
                };

                const requiredColumns = Object.keys(tableHeaderToExcelMap);
                const actualColumns = Object.keys(jsonData[0] || {});
                
                const missingColumns = requiredColumns.filter(tableHeader => {
                    const possibleExcelHeaders = tableHeaderToExcelMap[tableHeader];
                    return !possibleExcelHeaders.some(excelHeader => 
                        actualColumns.some(actualCol => 
                            actualCol.toLowerCase() === excelHeader.toLowerCase()
                        )
                    );
                });

                if (missingColumns.length > 0) {
                    const columnMapping = missingColumns.map(header => {
                        const possibleHeaders = tableHeaderToExcelMap[header];
                        return `${header} (Expected: ${possibleHeaders.join(', ')})`;
                    });
                    this.showMessage(`Excel file is missing or has incorrect column headers:\n${columnMapping.join('\n')}\n\nPlease update your Excel file with these exact headers and try again.`, 'error');
                    return;
                }

                // Validate data types
                const invalidRows = [];
                jsonData.forEach((row, index) => {
                    const rowNum = index + 2; // Excel row numbers start from 2
                    
                    // Check quantity column with flexible matching
                    const quantityValue = row['Quantity'] || row['quantity'] || row['Qty (Units)'] || row['Qty (Nos.)'] || row['qty'] || row['Units'] || row['Nos'];
                    if (isNaN(parseInt(quantityValue))) {
                        invalidRows.push(`Row ${rowNum}: Invalid Quantity value`);
                    }
                    
                    // Check price column with flexible matching
                    const priceValue = row['Price'] || row['price'] || row['Price (Rs.)'] || row['Amount'] || row['Cost'];
                    if (isNaN(parseFloat(priceValue))) {
                        invalidRows.push(`Row ${rowNum}: Invalid Price value`);
                    }
                });

                if (invalidRows.length > 0) {
                    this.showMessage(`Excel file contains invalid data:\n${invalidRows.join('\n')}\n\nPlease correct these errors and try again.`, 'error');
                    return;
                }

                // Transform data to match our format and renumber IDs
                this.stock = jsonData.map((row, index) => ({
                    id: 'JWL' + String(index + 1).padStart(3, '0'),
                    category: row['Category'] || row['category'],
                    size: row['Size'] || row['size'],
                    class: row['Class'] || row['class'],
                    quantity: parseInt(row['Quantity'] || row['quantity'] || row['Qty (Units)'] || row['Qty (Nos.)'] || row['qty'] || row['Units'] || row['Nos']) || 0,
                    price: parseFloat(row['Price'] || row['price'] || row['Price (Rs.)'] || row['Amount'] || row['Cost']) || 0,
                    status: 'Active' // Default to Active
                }));

                this.saveToLocalStorage();
                this.renderStockTable();
                this.renderCatalogue();
                this.showMessage('Stock data uploaded successfully!', 'success');
                
                // Reset file input
                e.target.value = '';
            } catch (error) {
                this.showMessage('Error uploading Excel file: ' + error.message, 'error');
                // Reset file input
                e.target.value = '';
            }
        };
        reader.readAsArrayBuffer(file);
    }

    // Sales Reports Functions
    setDefaultDates() {
        const today = new Date();
        document.getElementById('dailyDate').value = today.toISOString().split('T')[0];
        document.getElementById('startDate').value = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
        document.getElementById('endDate').value = today.toISOString().split('T')[0];
    }

    viewReport() {
        console.log('View report called');
        console.log('Total sales:', this.sales.length);
        
        const reportType = document.querySelector('input[name="reportType"]:checked').value;
        console.log('Report type:', reportType);
        
        let filteredSales = this.sales;

        if (reportType === 'daily') {
            const selectedDate = document.getElementById('dailyDate').value;
            console.log('Selected date:', selectedDate);
            filteredSales = this.sales.filter(sale => sale.date === selectedDate);
        } else {
            const startDate = document.getElementById('startDate').value;
            const endDate = document.getElementById('endDate').value;
            console.log('Date range:', startDate, 'to', endDate);
            filteredSales = this.sales.filter(sale => sale.date >= startDate && sale.date <= endDate);
        }

        console.log('Filtered sales:', filteredSales.length);

        if (filteredSales.length === 0) {
            console.log('No sales data found');
            document.getElementById('reportContent').innerHTML = `
                <div class="text-center">
                    <h3><i class="fas fa-gem me-2" style="color: #2d5016;"></i>Valai Yosai<i class="fas fa-gem ms-2" style="color: #2d5016;"></i></h3>
                    <p class="text-muted">No sales data found for selected period</p>
                    <p class="text-muted">Try selecting different dates or make some sales first</p>
                </div>
            `;
        } else {
            console.log('Generating report HTML');
            let html = `
                <div class="text-center mb-3">
                    <h3><i class="fas fa-gem me-2" style="color: #2d5016;"></i>Valai Yosai<i class="fas fa-gem ms-2" style="color: #2d5016;"></i></h3>
                    <p>Sales Register - ${reportType === 'daily' ? 'Daily' : 'Monthly'}</p>
                </div>
                <div class="table-responsive">
                    <table class="table table-striped table-hover">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Date</th>
                                <th>Category</th>
                                <th>Size</th>
                                <th>Class</th>
                                <th>Qty (Units)</th>
                                <th>Total (Rs.)</th>
                                <th>Payment Mode</th>
                                <th>Cash Received</th>
                                <th>Balance Paid</th>
                            </tr>
                        </thead>
                        <tbody>
            `;

            filteredSales.forEach((sale) => {
                console.log('Processing sale:', sale.orderId, 'with', sale.items.length, 'items');
                sale.items.forEach((item) => {
                    html += `<tr>`;
                    html += `<td>${sale.orderId}</td>`;
                    html += `<td>${sale.date}</td>`;
                    html += `<td>${item.category}</td>`;
                    html += `<td>${item.size}</td>`;
                    html += `<td>${item.class}</td>`;
                    html += `<td>${item.cartQuantity}</td>`;
                    html += `<td>₹${item.totalPrice.toLocaleString('en-IN')}</td>`;
                    html += `<td>${sale.paymentMode}</td>`;
                    html += `<td>₹${sale.cashReceived.toLocaleString('en-IN')}</td>`;
                    html += `<td>₹${sale.balance.toLocaleString('en-IN')}</td>`;
                    html += `</tr>`;
                });
            });

            // Add summary row
            const grandTotal = filteredSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
            const totalUnits = filteredSales.reduce((sum, sale) => 
                sum + sale.items.reduce((itemSum, item) => itemSum + item.cartQuantity, 0), 0);
            const totalCashReceived = filteredSales.reduce((sum, sale) => sum + sale.cashReceived, 0);
            const totalBalancePaid = filteredSales.reduce((sum, sale) => sum + sale.balance, 0);
            
            // Calculate separate totals for Cash and UPI
            const cashSales = filteredSales.filter(sale => sale.paymentMode === 'cash');
            const upiSales = filteredSales.filter(sale => sale.paymentMode === 'upi');
            const totalCashAmount = cashSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
            const totalUPIAmount = upiSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
            
            html += `
                        </tbody>
                        <tfoot>
                            <tr class="table-primary fw-bold">
                                <th colspan="5">TOTAL</th>
                                <th>${totalUnits}</th>
                                <th>₹${grandTotal.toLocaleString('en-IN')}</th>
                                <th></th>
                                <th>₹${totalCashReceived.toLocaleString('en-IN')}</th>
                                <th>₹${totalBalancePaid.toLocaleString('en-IN')}</th>
                            </tr>
                            <tr class="payment-summary-row">
                                <th colspan="7">PAYMENT SUMMARY</th>
                                <th>Cash: ₹${totalCashAmount.toLocaleString('en-IN')}</th>
                                <th>UPI: ₹${totalUPIAmount.toLocaleString('en-IN')}</th>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            `;

            document.getElementById('reportContent').innerHTML = html;
        }

        console.log('Showing modal');
        try {
            const modal = new bootstrap.Modal(document.getElementById('reportViewModal'));
            modal.show();
            console.log('Modal should be visible now');
        } catch (error) {
            console.error('Error showing modal:', error);
            this.showMessage('Error displaying report: ' + error.message, 'error');
        }
    }

    downloadSalesReport() {
        const reportType = document.querySelector('input[name="reportType"]:checked').value;
        let filteredSales = this.sales;

        if (reportType === 'daily') {
            const selectedDate = document.getElementById('dailyDate').value;
            filteredSales = this.sales.filter(sale => sale.date === selectedDate);
        } else {
            const startDate = document.getElementById('startDate').value;
            const endDate = document.getElementById('endDate').value;
            filteredSales = this.sales.filter(sale => sale.date >= startDate && sale.date <= endDate);
        }

        if (filteredSales.length === 0) {
            this.showMessage('No sales data to download', 'error');
            return;
        }

        const ws = XLSX.utils.json_to_sheet(filteredSales.map(sale => ({
            'Order ID': sale.orderId,
            'Category': sale.items.map(item => item.category).join(', '),
            'Size': sale.items.map(item => item.size).join(', '),
            'Class': sale.items.map(item => item.class).join(', '),
            'Qty (Units)': sale.items.reduce((sum, item) => sum + item.cartQuantity, 0),
            'Total (Rs.)': sale.totalAmount,
            'Payment Mode': sale.paymentMode,
            'Cash Received': sale.cashReceived,
            'Balance Paid': sale.balance
        })));

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Sales Report");
        XLSX.writeFile(wb, "sales_report.xlsx");
    }

    resetSalesReports() {
        if (confirm('Are you sure you want to reset all sales reports?')) {
            if (confirm('This action cannot be undone. Are you absolutely sure?')) {
                this.sales = [];
                this.orderIdCounter = 1;
                this.saveToLocalStorage();
                this.showMessage('Sales reports reset successfully!', 'success');
            }
        }
    }

    printReport() {
        const reportContent = document.getElementById('reportContent').innerHTML;
        const printWindow = window.open('', '_blank');
        
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Valai Yosai - Sales Register</title>
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
                <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
                <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Dancing+Script:wght@700&display=swap" rel="stylesheet">
                <style>
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        padding: 20px;
                        margin: 0;
                    }
                    .brand-header {
                        text-align: center;
                        margin-bottom: 30px;
                    }
                    .brand-header h3 {
                        font-family: 'Playfair Display', serif;
                        font-size: 2rem;
                        color: #2d5016;
                        font-weight: bold;
                    }
                    .report-subtitle {
                        text-align: center;
                        margin-bottom: 20px;
                        font-size: 1.2rem;
                        color: #1e3a8a;
                        font-weight: 600;
                    }
                    .table-container {
                        width: 100%;
                        overflow: visible;
                    }
                    .table {
                        border-collapse: collapse;
                        width: 100%;
                        margin-bottom: 20px;
                        font-size: 12px;
                    }
                    .table th,
                    .table td {
                        border: 1px solid #dee2e6;
                        padding: 6px 4px;
                        text-align: left;
                        vertical-align: middle;
                        white-space: nowrap;
                    }
                    .table th {
                        background-color: #f8f9fa;
                        font-weight: 600;
                    }
                    .table tfoot th {
                        background-color: #f8f9fa;
                        font-weight: bold;
                    }
                    .payment-summary-row th {
                        color: #1e3a8a;
                        font-weight: bold;
                    }
                    @media print {
                        @page {
                            margin: 0.5in;
                            size: landscape;
                        }
                        body { 
                            margin: 0;
                            padding: 10px;
                        }
                        .table {
                            font-size: 10px;
                        }
                        .table th,
                        .table td {
                            padding: 4px 2px;
                        }
                        .brand-header h3 {
                            font-size: 1.5rem;
                        }
                        .no-print { 
                            display: none; 
                        }
                    }
                </style>
            </head>
            <body>
                <div class="table-container">
                    ${reportContent}
                </div>
                <script>
                    window.onload = function() {
                        setTimeout(function() {
                            window.print();
                            window.close();
                        }, 500);
                    }
                </script>
            </body>
            </html>
        `);
        
        printWindow.document.close();
    }

    // Utility Functions
    showMessage(message, type) {
        const messageContainer = document.getElementById('messageContainer');
        const alertClass = type === 'success' ? 'alert-success' : 'alert-danger';
        const messageHtml = `
            <div class="alert ${alertClass} alert-dismissible fade show" role="alert">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;
        
        messageContainer.innerHTML = messageHtml;
        
        setTimeout(() => {
            const alert = messageContainer.querySelector('.alert');
            if (alert) {
                const bsAlert = new bootstrap.Alert(alert);
                bsAlert.close();
            }
        }, 3000);
    }

    // Test function to create sample sales data
    createTestSalesData() {
        const today = new Date().toISOString().split('T')[0];
        const testSales = [
            {
                orderId: 'OID0001',
                date: today,
                items: [
                    {
                        id: 'JWL001',
                        category: 'Necklace',
                        size: '18 inches',
                        class: 'Gold',
                        cartQuantity: 1,
                        totalPrice: 25000
                    }
                ],
                totalAmount: 25000,
                paymentMode: 'cash',
                cashReceived: 25000,
                balance: 0
            },
            {
                orderId: 'OID0002',
                date: today,
                items: [
                    {
                        id: 'JWL002',
                        category: 'Earrings',
                        size: 'Small',
                        class: 'Diamond',
                        cartQuantity: 2,
                        totalPrice: 15000
                    }
                ],
                totalAmount: 15000,
                paymentMode: 'upi',
                cashReceived: 15000,
                balance: 0
            }
        ];
        
        this.sales = testSales;
        this.orderIdCounter = 3;
        this.saveToLocalStorage();
        this.showMessage('Test sales data created!', 'success');
    }
}

// Initialize the system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.billingSystem = new JewelryBillingSystem();
});
