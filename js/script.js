
// FILTERING THE PRODUCT

const filterButtons = document.querySelectorAll(".filter");
const productCards = document.querySelectorAll(".product-card");

filterButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        const selectedCategory = button.getAttribute("data-filter");

        filterButtons.forEach(function(item) {
            item.classList.remove("active");
        });

        button.classList.add("active");

        productCards.forEach(function(card) {
            const productCategory = card.getAttribute("data-category");

            if (
                selectedCategory === "all" ||
                selectedCategory === productCategory
            ) {
                card.style.display = "block";
            } else {
                card.style.display = "none";
            }
        });
    });
});


// SHOPPING CART

const cartStorageKey = "majoPanyaCart";

let cart = [];

try {
    cart = JSON.parse(localStorage.getItem(cartStorageKey)) || [];
} catch (error) {
    cart = [];
}

function saveCart() {
    localStorage.setItem(cartStorageKey, JSON.stringify(cart));
}

function getCartCount() {
    let count = 0;

    cart.forEach(function(item) {
        count += item.quantity;
    });

    return count;
}

function getCartTotal() {
    let total = 0;

    cart.forEach(function(item) {
        total += item.price * item.quantity;
    });

    return total;
}

function updateMenuCartCount() {
    const menuCartCount = document.getElementById("menuCartCount");

    if (menuCartCount) {
        menuCartCount.textContent = getCartCount();
    }
}


// ADD PRODUCTS TO CART

const addCartButtons = document.querySelectorAll(".add-cart-button");

addCartButtons.forEach(function(button) {
    button.addEventListener("click", function() {

        const productCard = button.closest(".product-card");

        const productName =
            productCard.querySelector("h3").textContent.trim();

        const quantityInput =
            productCard.querySelector(".cart-quantity");

        const unitSelect =
            productCard.querySelector(".cart-unit");

        const quantity = Number(quantityInput.value);

        if (!Number.isInteger(quantity) || quantity < 1) {
            alert("Please enter a valid quantity.");
            quantityInput.value = 1;
            return;
        }

        let price;
        let unit;

        if (unitSelect) {

            const selectedOption =
                unitSelect.options[unitSelect.selectedIndex];

            price = Number(selectedOption.getAttribute("data-price"));
            unit = selectedOption.value;

        } else {

            price = Number(button.getAttribute("data-price"));
            unit = button.getAttribute("data-unit");

        }

        const existingItem = cart.find(function(item) {
            return item.name === productName && item.unit === unit;
        });

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({
                name: productName,
                price: price,
                unit: unit,
                quantity: quantity
            });
        }

        saveCart();
        updateMenuCartCount();
        renderCheckoutCart();

        alert(productName + " has been added to your cart!");

        quantityInput.value = 1;
    });
});


// DISPLAY AND EDIT CART IN CHECKOUT

function renderCheckoutCart() {

    const cartItemsContainer = document.getElementById("cartItems");
    const cartTotalDisplay = document.getElementById("cartTotal");
    const emptyCartMessage = document.getElementById("emptyCartMessage");

    if (!cartItemsContainer || !cartTotalDisplay) {
        return;
    }

    cartItemsContainer.textContent = "";

    if (cart.length === 0) {
        emptyCartMessage.hidden = false;
    } else {
        emptyCartMessage.hidden = true;
    }

    cart.forEach(function(item, index) {

        const itemRow = document.createElement("div");
        itemRow.className = "checkout-cart-item";

        const itemDetails = document.createElement("div");
        itemDetails.className = "checkout-cart-details";

        const itemName = document.createElement("strong");
        itemName.textContent = item.name;

        const itemPrice = document.createElement("p");
        itemPrice.textContent =
            "₱" + item.price.toFixed(2) + " / " + item.unit;

        itemDetails.appendChild(itemName);
        itemDetails.appendChild(itemPrice);

        const quantityControls = document.createElement("div");
        quantityControls.className = "cart-edit-controls";

        const decreaseButton = document.createElement("button");
        decreaseButton.type = "button";
        decreaseButton.textContent = "−";
        decreaseButton.setAttribute("data-action", "decrease");
        decreaseButton.setAttribute("data-index", index);

        const quantityDisplay = document.createElement("span");
        quantityDisplay.textContent = item.quantity;

        const increaseButton = document.createElement("button");
        increaseButton.type = "button";
        increaseButton.textContent = "+";
        increaseButton.setAttribute("data-action", "increase");
        increaseButton.setAttribute("data-index", index);

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "Remove";
        removeButton.className = "remove-cart-item";
        removeButton.setAttribute("data-action", "remove");
        removeButton.setAttribute("data-index", index);

        quantityControls.appendChild(decreaseButton);
        quantityControls.appendChild(quantityDisplay);
        quantityControls.appendChild(increaseButton);
        quantityControls.appendChild(removeButton);

        const itemSubtotal = document.createElement("strong");
        itemSubtotal.className = "cart-item-subtotal";
        itemSubtotal.textContent =
            "₱" + (item.price * item.quantity).toFixed(2);

        itemRow.appendChild(itemDetails);
        itemRow.appendChild(quantityControls);
        itemRow.appendChild(itemSubtotal);

        cartItemsContainer.appendChild(itemRow);
    });

    cartTotalDisplay.textContent = "₱" + getCartTotal().toFixed(2);

    updateMenuCartCount();
}


// HANDLE CART QUANTITY AND REMOVE BUTTONS

const cartItemsContainer = document.getElementById("cartItems");

if (cartItemsContainer) {

    cartItemsContainer.addEventListener("click", function(event) {

        const button = event.target.closest("button");

        if (!button) {
            return;
        }

        const action = button.getAttribute("data-action");
        const index = Number(button.getAttribute("data-index"));

        if (!cart[index]) {
            return;
        }

        if (action === "increase") {
            cart[index].quantity += 1;
        }

        else if (action === "decrease") {
            cart[index].quantity -= 1;

            if (cart[index].quantity <= 0) {
                cart.splice(index, 1);
            }
        }

        else if (action === "remove") {
            cart.splice(index, 1);
        }

        saveCart();
        renderCheckoutCart();
    });
}


// INITIAL CART DISPLAY

updateMenuCartCount();
renderCheckoutCart();


// PAYMENT METHOD AND QR CODE DISPLAY

const payment = document.getElementById("payment");

const gcashDetails = document.getElementById("gcashDetails");
const mayaDetails = document.getElementById("mayaDetails");

const receiptGroup = document.getElementById("receiptGroup");
const paymentReceipt = document.getElementById("paymentReceipt");

const directPaymentMessage =
    document.getElementById("directPaymentMessage");

if (payment) {

    function updatePaymentDisplay() {

        const selectedPayment = payment.value;

        gcashDetails.hidden = true;
        mayaDetails.hidden = true;
        receiptGroup.hidden = true;
        directPaymentMessage.hidden = true;

        paymentReceipt.required = false;

        if (selectedPayment === "GCash") {

            gcashDetails.hidden = false;
            receiptGroup.hidden = false;
            paymentReceipt.required = true;

        }

        else if (selectedPayment === "Maya") {

            mayaDetails.hidden = false;
            receiptGroup.hidden = false;
            paymentReceipt.required = true;

        }

        else if (selectedPayment === "Direct Payment at Bakery") {

            directPaymentMessage.hidden = false;
            paymentReceipt.value = "";

        }
    }

    payment.addEventListener("change", updatePaymentDisplay);

    updatePaymentDisplay();
}


// PICKUP AND DELIVERY DISPLAY

const deliveryMethod = document.getElementById("deliveryMethod");

const deliveryDetails = document.getElementById("deliveryDetails");

const purok = document.getElementById("purok");
const barangay = document.getElementById("barangay");
const municipality = document.getElementById("municipality");

if (deliveryMethod) {

    function updateDeliveryDisplay() {

        const selectedMethod = deliveryMethod.value;

        deliveryDetails.hidden = true;

        purok.required = false;
        barangay.required = false;
        municipality.required = false;

        if (selectedMethod === "Delivery") {

            deliveryDetails.hidden = false;

            purok.required = true;
            barangay.required = true;
            municipality.required = true;

        }

        else if (selectedMethod === "Pick Up at Store") {

            purok.value = "";
            barangay.value = "";
            municipality.value = "";

        }
    }

    deliveryMethod.addEventListener("change", updateDeliveryDisplay);

    updateDeliveryDisplay();
}


// FOR ORDER FORM MESSAGE

const orderForm = document.getElementById("orderForm");

const formMessage = document.getElementById("formMessage");

if (orderForm) {

    orderForm.addEventListener("submit", function(event) {

        const customerName =
            document.getElementById("customerName").value;

        const cakeDescription =
            document.getElementById("cakeDescription").value;

        const orderType =
            document.getElementById("orderType").value;

        const submitBtn =
            document.getElementById("submitBtn");


        // CHECK CUSTOM CAKE DESCRIPTION

        if (
            orderType.toLowerCase().includes("custom cake") &&
            cakeDescription.trim() === ""
        ) {

            event.preventDefault();

            formMessage.textContent =
                "Please describe the cake design you want.";

            formMessage.style.color = "red";

            return;
        }


        // CHECK PAYMENT RECEIPT

        const selectedPayment =
            document.getElementById("payment").value;

        if (
            selectedPayment === "GCash" ||
            selectedPayment === "Maya"
        ) {

            if (!paymentReceipt.files.length) {

                event.preventDefault();

                formMessage.textContent =
                    "Please upload your payment receipt before submitting.";

                formMessage.style.color = "red";

                paymentReceipt.focus();

                return;
            }
        }


        // CHECK TOTAL FILE SIZE

        const referenceImage =
            document.getElementById("referenceImage");

        let totalFileSize = 0;

        if (referenceImage.files.length > 0) {
            totalFileSize += referenceImage.files[0].size;
        }

        if (paymentReceipt.files.length > 0) {
            totalFileSize += paymentReceipt.files[0].size;
        }

        const maximumFileSize = 10 * 1024 * 1024;

        if (totalFileSize > maximumFileSize) {

            event.preventDefault();

            formMessage.textContent =
                "Your uploaded files exceed the 10 MB total limit. Please choose smaller files.";

            formMessage.style.color = "red";

            return;
        }


        // ADD CART DETAILS TO THE EMAIL

        const cartSummaryInput =
            document.getElementById("cartOrderSummary");

        const cartTotalInput =
            document.getElementById("cartOrderTotal");

        let orderSummary = "";

        cart.forEach(function(item) {

            orderSummary +=
                item.name +
                " - " +
                item.quantity +
                " " +
                item.unit +
                " - ₱" +
                (item.price * item.quantity).toFixed(2) +
                "\n";

        });

        if (cart.length === 0) {
            orderSummary = "No products selected from the menu.";
        }

        cartSummaryInput.value = orderSummary;
        cartTotalInput.value = "₱" + getCartTotal().toFixed(2);


        // SHOW SUBMISSION MESSAGE

        formMessage.textContent =
            "Thank you, " + customerName +
            "! Your order is being submitted. Please wait.";

        formMessage.style.color = "#593923";


        // CHANGE BUTTON TEXT

        if (submitBtn) {

            submitBtn.textContent = "Sending Order...";
            submitBtn.disabled = true;

        }

        // FORMSUBMIT WILL PROCESS THE FORM

    });

}
