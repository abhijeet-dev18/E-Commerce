
let products = [
    {id: 1, title: "Mobile", price: 12345, quantity: 10, category: "Electronics"},
    {id: 2, title: "Headphone", price: 345, quantity: 15, category: "Electronics"},
    {id: 3, title: "T-Shirt", price: 945, quantity: 20, category: "Clothing"}
];

let cart = [];
let editID = null;
let shipping_charges = 100;
let discount = 5;

const renderProductsElmt = document.querySelector("#renderProducts");
const titleElmt = document.querySelector("#title");
const categoryElmt = document.querySelector("#category");
const priceElmt = document.querySelector("#price");
const quantityElmt = document.querySelector("#quantity");
const addUpdateBTN = document.querySelector("#add-and-update");

function saveToLocal() {
    localStorage.setItem("B104-6", JSON.stringify(products));
}

function getFromLocal() {
    return JSON.parse(localStorage.getItem("B104-6")) || products;
}

function saveCartToLocal() {
    localStorage.setItem("cart_B104-6", JSON.stringify(cart));
}

function getCartFromLocal() {
    return JSON.parse(localStorage.getItem("cart_B104-6")) || [];
}

function clearForm() {
    titleElmt.value = "";
    categoryElmt.value = "";
    priceElmt.value = "";
    quantityElmt.value = "";
    editID = null;
    addUpdateBTN.textContent = "Add New Product";
}

function renderProducts() {
    if (!renderProductsElmt) return;

    renderProductsElmt.innerHTML = products.map(prod => `
        <div class="col-sm-12 col-md-6 col-lg-3 mb-3">
            <div class="card text-bg-secondary">
                <div class="card-body">
                    <h5>${prod.title} (${prod.quantity})</h5>
                    <span class="badge text-bg-warning">${prod.category}</span>
                    <p class="card-text mt-2">Price: ₹${prod.price}</p>
                    <button class="btn btn-success btn-sm" onclick="editProduct(${prod.id})">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteProduct(${prod.id})">Delete</button>
                    <button class="btn btn-primary btn-sm mt-2" onclick="addToCart(${prod.id})">Add To Cart</button>
                </div>
            </div>
        </div>
    `).join("");
}

function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    titleElmt.value = product.title;
    categoryElmt.value = product.category;
    priceElmt.value = product.price;
    quantityElmt.value = product.quantity;

    editID = id;
    addUpdateBTN.textContent = "Update Product";
    window.scrollTo({top: 0, behavior: "smooth"});
}

function addAndUpdate() {
    const title = titleElmt.value.trim();
    const category = categoryElmt.value;
    const price = Number(priceElmt.value);
    const quantity = Number(quantityElmt.value);

    if (!title || !category || priceElmt.value === "" || quantityElmt.value === "") {
        alert("Please fill all fields");
        return;
    }

    if (!Number.isFinite(price) || price < 0 || !Number.isInteger(quantity) || quantity < 1) {
        alert("Enter valid price and quantity");
        return;
    }

    if (editID !== null) {
        const index = products.findIndex(p => p.id === editID);

        products[index] = {id: editID, title, category, price, quantity};

        cart.forEach(item => {
            if (item.prod_id === editID) {
                item.prod_title = title;
                item.prod_price = price;
                if (item.prod_quantity > quantity) {
                    item.prod_quantity = quantity;
                }
            }
        });

        cart = cart.filter(item => item.prod_quantity > 0);
        saveCartToLocal();
    } else {
        products.push({
            id: Date.now(),
            title,
            category,
            price,
            quantity
        });
    }

    saveToLocal();
    clearForm();
    renderProducts();
    updateCartLength();
}

function deleteProduct(id) {
    products = products.filter(p => p.id !== id);
    cart = cart.filter(p => p.prod_id !== id);

    saveToLocal();
    saveCartToLocal();
    renderProducts();
    updateCartLength();
}

function addToCart(id) {
    const product = products.find(p => p.id === id);

    if (!product || product.quantity < 1) {
        alert("Product not available");
        return;
    }

    const existing = cart.find(p => p.prod_id === id);

    if (existing) {
        if (existing.prod_quantity >= product.quantity) {
            alert("Maximum available quantity reached");
            return;
        }
        existing.prod_quantity++;
    } else {
        cart.push({
            prod_id: product.id,
            prod_title: product.title,
            prod_price: product.price,
            prod_quantity: 1
        });
    }

    saveCartToLocal();
    updateCartLength();
    alert("Product added to cart");
}

function updateCartLength() {
    const element = document.querySelector("#cartLength");

    if (element) {
        element.textContent = cart.reduce((sum, p) => sum + p.prod_quantity, 0);
    }
}

function renderCart() {
    const cartRenderElmt = document.querySelector("#cartList");
    const amtDetailsElmt = document.querySelector("#amtDetails");

    if (!cartRenderElmt || !amtDetailsElmt) return;

    cartRenderElmt.innerHTML = cart.map((p, i) => `
        <tr>
            <td>${i + 1}</td>
            <td>${p.prod_title}</td>
            <td>₹${p.prod_price}</td>
            <td>
                <button class="btn btn-danger btn-sm" onclick="changeQuantity(${p.prod_id}, -1)">-</button>
                ${p.prod_quantity}
                <button class="btn btn-success btn-sm" onclick="changeQuantity(${p.prod_id}, 1)">+</button>
            </td>
            <td>₹${p.prod_price * p.prod_quantity}</td>
            <td>
                <button class="btn btn-danger btn-sm" onclick="removeCartItem(${p.prod_id})">Remove</button>
            </td>
        </tr>
    `).join("");

    if (cart.length === 0) {
        cartRenderElmt.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">Your cart is empty</td>
            </tr>
        `;
    }

    const total = cart.reduce((sum, p) => sum + p.prod_price * p.prod_quantity, 0);
    const discountAmount = total * discount / 100;
    const shipping = cart.length ? shipping_charges : 0;
    const finalAmount = total - discountAmount + shipping;

    amtDetailsElmt.innerHTML = `
        <h4>Amount Details</h4>
        <p>Amount of Products: ₹${total.toFixed(2)}</p>
        <p>Discount (${discount}%): ₹${discountAmount.toFixed(2)}</p>
        <p>Shipping Charges: ₹${shipping}</p>
        <hr>
        <h5>Total Amount: ₹${finalAmount.toFixed(2)}</h5>
        <button class="btn btn-success w-100 mt-3" onclick="checkout()">Checkout</button>
    `;

    updateCartLength();
}

function changeQuantity(id, change) {
    const item = cart.find(p => p.prod_id === id);
    if (!item) return;

    if (change === 1) {
        const product = products.find(p => p.id === id);

        if (!product || item.prod_quantity >= product.quantity) {
            alert("Maximum available quantity reached");
            return;
        }
    }

    item.prod_quantity += change;

    if (item.prod_quantity <= 0) {
        cart = cart.filter(p => p.prod_id !== id);
    }

    saveCartToLocal();
    renderCart();
}

function removeCartItem(id) {
    cart = cart.filter(p => p.prod_id !== id);
    saveCartToLocal();
    renderCart();
}

function checkout() {
    if (cart.length === 0) {
        alert("Your cart is empty");
        return;
    }

    for (const item of cart) {
        const product = products.find(p => p.id === item.prod_id);
        if (!product || item.prod_quantity > product.quantity) {
            alert("Insufficient stock for " + item.prod_title);
            return;
        }
    }

    cart.forEach(item => {
        const product = products.find(p => p.id === item.prod_id);
        product.quantity -= item.prod_quantity;
    });

    cart = [];
    saveToLocal();
    saveCartToLocal();
    renderProducts();
    renderCart();
    alert("Order placed successfully!");
}

document.addEventListener("DOMContentLoaded", () => {
    products = getFromLocal();
    cart = getCartFromLocal();

    renderProducts();
    renderCart();
    updateCartLength();

    if (addUpdateBTN) {
        addUpdateBTN.addEventListener("click", addAndUpdate);
    }

    const clearButton = document.querySelector("#clearForm");
    if (clearButton) {
        clearButton.addEventListener("click", clearForm);
    }
});
