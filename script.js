let products = [];

let cart = JSON.parse(localStorage.getItem("assemCart")) || [];

const productsContainer = document.getElementById("productsContainer");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

const cartSidebar = document.getElementById("cartSidebar");
const overlay = document.getElementById("overlay");

const searchInput = document.getElementById("searchInput");

function escapeHtml(text) {

    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

}

function formatPrice(value) {

    return "$" + Number(value).toFixed(2);

}

async function loadProducts() {

    productsContainer.innerHTML =
        '<p class="no-results">Loading products...</p>';

    try {

        const response = await fetch(
            "https://fakestoreapi.com/products"
        );

        if (!response.ok) {

            throw new Error("Failed to load products");

        }

        const data = await response.json();

        products = data.map(item => ({

            id: item.id,
            name: item.title,
            description: item.description,
            price: item.price,
            category: item.category,
            image: item.image

        }));

        console.log("Products Loaded:", products.length);

        displayProducts(products);

    } catch (error) {

        console.error("API Error:", error);

        productsContainer.innerHTML =
            '<p class="no-results">Failed to load products. Please try again later.</p>';

    }

}

function displayProducts(items) {

    productsContainer.innerHTML = "";

    if (items.length === 0) {

        productsContainer.innerHTML =
            '<p class="no-results">No products found.</p>';

        return;

    }

    items.forEach(product => {

        productsContainer.innerHTML += `

            <div class="product-card">

                <img
                    src="${escapeHtml(product.image)}"
                    alt="${escapeHtml(product.name)}"
                    loading="lazy"
                >

                <div class="product-info">

                    <h3>${escapeHtml(product.name)}</h3>

                    <p>${escapeHtml(product.description)}</p>

                    <div class="product-bottom">

                        <span class="price">
                            ${formatPrice(product.price)}
                        </span>

                        <button class="add-btn"
                            onclick="addToCart(${product.id})">

                            Add to Cart

                        </button>

                    </div>

                </div>

            </div>

        `;

    });

}

function addToCart(id) {

    const product = products.find(item => item.id === id);

    if (!product) return;

    const existingProduct = cart.find(item => item.id === id);

    if (existingProduct) {

        existingProduct.quantity++;

    } else {

        cart.push({

            ...product,
            quantity: 1

        });

    }

    updateCart();

}

function displayCart() {

    cartItems.innerHTML = "";

    if (cart.length === 0) {

        cartItems.innerHTML =
            '<p class="empty-cart">Your cart is empty.</p>';

        return;

    }

    cart.forEach(item => {

        cartItems.innerHTML += `

            <div class="cart-item">

                <img
                    src="${escapeHtml(item.image)}"
                    alt="${escapeHtml(item.name)}"
                >

                <div class="cart-item-info">

                    <h4>${escapeHtml(item.name)}</h4>

                    <p>${formatPrice(item.price)}</p>

                    <div class="quantity-controls">

                        <button onclick="changeQuantity(${item.id}, -1)">
                            -
                        </button>

                        <span>${item.quantity}</span>

                        <button onclick="changeQuantity(${item.id}, 1)">
                            +
                        </button>

                    </div>

                </div>

                <button class="remove-btn"
                    onclick="removeFromCart(${item.id})">

                    ✕
                </button>

            </div>
        `;
    });
}

function changeQuantity(id, amount) {

    const product = cart.find(item => item.id === id);

    if (!product) return;

    product.quantity += amount;

    if (product.quantity <= 0) {

        cart = cart.filter(item => item.id !== id);

    }

    updateCart();
}

function removeFromCart(id) {

    cart = cart.filter(item => item.id !== id);

    updateCart();

}

function updateCart() {

    displayCart();

    const totalItems = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    const totalPrice = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    cartCount.textContent = totalItems;
    cartTotal.textContent = formatPrice(totalPrice);
    localStorage.setItem(
        "assemCart",
        JSON.stringify(cart)
    );
}

searchInput.addEventListener("input", function() {

    const searchValue = this.value.toLowerCase().trim();

    const filteredProducts = products.filter(product =>

        product.name.toLowerCase().includes(searchValue) ||

        product.category.toLowerCase().includes(searchValue)
    );

    displayProducts(filteredProducts);

});

document.getElementById("openCart").addEventListener("click", () => {

    cartSidebar.classList.add("active");

    overlay.classList.add("active");

});

function closeCart() {

    cartSidebar.classList.remove("active");

    overlay.classList.remove("active");

}

document.getElementById("closeCart").addEventListener(
    "click",
    closeCart
);

overlay.addEventListener("click", closeCart);

document.getElementById("checkoutBtn").addEventListener("click", () => {

    if (cart.length === 0) {

        alert("Your cart is empty!");

        return;

    }

    alert("Thank you for shopping with Assem Store!");

    cart = [];

    updateCart();

    closeCart();
});

updateCart();
loadProducts();
