// MAJO PANYA - PRODUCT FILTER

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
            const category = card.getAttribute("data-category");

            card.style.display =
                selectedCategory === "all" || selectedCategory === category
                ? "block"
                : "none";
        });
    });
});


// SHOPPING CART STORAGE

const cartStorageKey = "majoPanyaCart";

// CLEAR CART AND FORM AFTER SUCCESSFUL SUBMISSION
const urlParams = new URLSearchParams(window.location.search);

if (urlParams.get("submitted") === "1") {

    // Clear saved shopping cart
    localStorage.removeItem(cartStorageKey);

    // Reset checkout form
    const submittedForm = document.getElementById("orderForm");

    if (submittedForm) {
        submittedForm.reset();
    }

    // Remove submitted parameter from URL
    window.history.replaceState(
        {},
        document.title,
        window.location.pathname
    );
}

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
    return cart.reduce(function(total, item) {
        return total + item.quantity;
    }, 0);
}

function getCartTotal() {
    return cart.reduce(function(total, item) {
        return total + item.price * item.quantity;
    }, 0);
}

function money(amount) {
    return "₱" + Number(amount).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function updateMenuCartCount() {
    const count = document.getElementById("menuCartCount");

    if (count) {
        count.textContent = getCartCount();
    }
}


// ADD MENU PRODUCTS TO CART
// Quantity defaults to ONE.

document.querySelectorAll(".add-cart-button").forEach(function(button) {

    button.addEventListener("click", function() {

        const card = button.closest(".product-card");

        if (!card) return;

        const name = card.querySelector("h3").textContent.trim();
        const quantityInput = card.querySelector(".cart-quantity");
        const unitSelect = card.querySelector(".cart-unit");

        const quantity = quantityInput
            ? Number(quantityInput.value)
            : 1;

        if (!Number.isInteger(quantity) || quantity < 1) {
            alert("Please enter a valid quantity.");
            return;
        }

        let price;
        let unit;

        if (unitSelect) {
            const option = unitSelect.options[unitSelect.selectedIndex];

            price = Number(option.getAttribute("data-price"));
            unit = unitSelect.value;
        } else {
            price = Number(button.getAttribute("data-price"));
            unit = button.getAttribute("data-unit") || "piece";
        }

        if (!Number.isFinite(price) || price <= 0) {
            alert("The product price is missing. Please check this product.");
            return;
        }

        const existing = cart.find(function(item) {
            return item.type === "product" &&
                   item.name === name &&
                   item.unit === unit;
        });

        if (existing) {
            existing.quantity += quantity;
        } else {
            cart.push({
                type: "product",
                name: name,
                price: price,
                unit: unit,
                quantity: quantity
            });
        }

        saveCart();
        renderCheckoutCart();
        updateMenuCartCount();

        alert(name + " has been added to your cart!");
    });

});


// CUSTOM CAKE PRICE SETTINGS

const cakeBasePrices = {
    "6":  { "1": 150, "2": 250, "3": 300 },
    "8":  { "1": 300, "2": 390, "3": 499 },
    "10": { "1": 500, "2": 600, "3": 800 },
    "12": { "1": 900, "2": 1000, "3": 1500 }
};

const cakeFlavorPrices = {
    "Vanilla": 0,
    "Chocolate": 100,
    "Mocha": 100,
    "Strawberry": 150,
    "Ube": 150,
    "Red Velvet": 200
};

function getSelectedCakeAddons() {
    const selected = [];

    document.querySelectorAll(".cake-addon-option:checked")
        .forEach(function(option) {
            selected.push({
                name: option.value,
                price: Number(option.dataset.price)
            });
        });

    return selected;
}

function calculateCakePrice() {

    const flavor = document.getElementById("cakeFlavor");
    const size = document.getElementById("cakeSize");
    const tiers = document.getElementById("cakeTiers");

    if (!flavor || !size || !tiers) {
        return null;
    }

    if (!flavor.value || !size.value || !tiers.value) {
        return null;
    }

    const basePrice = cakeBasePrices[size.value][tiers.value];
    const flavorPrice = cakeFlavorPrices[flavor.value] || 0;
    const addons = getSelectedCakeAddons();

    const addonTotal = addons.reduce(function(total, addon) {
        return total + addon.price;
    }, 0);

    return {
        flavor: flavor.value,
        size: size.value,
        tiers: tiers.value,
        basePrice: basePrice,
        flavorPrice: flavorPrice,
        addons: addons,
        addonTotal: addonTotal,
        total: basePrice + flavorPrice + addonTotal
    };
}


// LIVE CAKE PRICE DISPLAY

function updateCakePriceDisplay() {

    const breakdown = document.getElementById("cakePriceBreakdown");
    const totalDisplay = document.getElementById("cakeCalculatedPrice");

    if (!breakdown || !totalDisplay) return;

    const cake = calculateCakePrice();

    if (!cake) {
        breakdown.textContent =
            "Select a flavor, size, and number of tiers to calculate the price.";

        totalDisplay.textContent = money(0);
        return;
    }

    let html = "";

    html += "<p>Base cake (" + cake.size + "-inch, " +
            cake.tiers + " tier/s): <strong>" +
            money(cake.basePrice) + "</strong></p>";

    html += "<p>" + cake.flavor + " flavor: <strong>" +
            money(cake.flavorPrice) + "</strong></p>";

    cake.addons.forEach(function(addon) {
        html += "<p>" + addon.name + ": <strong>" +
                money(addon.price) + "</strong></p>";
    });

    breakdown.innerHTML = html;
    totalDisplay.textContent = money(cake.total);
}

[
    "cakeFlavor",
    "cakeSize",
    "cakeTiers"
].forEach(function(id) {
    const field = document.getElementById(id);

    if (field) {
        field.addEventListener("change", updateCakePriceDisplay);
    }
});

document.querySelectorAll(".cake-addon-option").forEach(function(option) {
    option.addEventListener("change", updateCakePriceDisplay);
});

updateCakePriceDisplay();


// ADD CUSTOM CAKE TO CART

const addCakeButton = document.getElementById("addCakeToCart");

if (addCakeButton) {

    addCakeButton.addEventListener("click", function() {

        const cake = calculateCakePrice();
        const message = document.getElementById("cakeCartMessage");

        if (!cake) {
            message.textContent =
                "Please select the cake flavor, size, and number of tiers.";

            message.style.color = "red";
            return;
        }

        const description =
            document.getElementById("cakeDescription").value.trim();

        if (!description) {
            message.textContent =
                "Please describe your desired cake design first.";

            message.style.color = "red";
            document.getElementById("cakeDescription").focus();
            return;
        }

        const cakeName = cake.size + "-inch " +
                         cake.flavor + " cake (" +
                         cake.tiers + " tier/s)";

        const addonNames = cake.addons.map(function(addon) {
            return addon.name;
        });

        const cakeDetails = {
            flavor: cake.flavor,
            size: cake.size,
            tiers: cake.tiers,
            description: description,
            addons: addonNames,
            basePrice: cake.basePrice,
            flavorPrice: cake.flavorPrice,
            addonTotal: cake.addonTotal
        };

        cart.push({
            type: "cake",
            name: cakeName,
            price: cake.total,
            unit: "cake",
            quantity: 1,
            details: cakeDetails
        });

        saveCart();
        renderCheckoutCart();
        updateMenuCartCount();

        message.textContent =
            "Your custom cake has been added to your cart for " +
            money(cake.total) + ".";

        message.style.color = "#536B3D";
    });

}


// DISPLAY CART IN CHECKOUT

function renderCheckoutCart() {

    const container = document.getElementById("cartItems");
    const totalDisplay = document.getElementById("cartTotal");
    const emptyMessage = document.getElementById("emptyCartMessage");

    if (!container || !totalDisplay) return;

    container.textContent = "";

    if (emptyMessage) {
        emptyMessage.hidden = cart.length > 0;
    }

    cart.forEach(function(item, index) {

        const row = document.createElement("div");
        row.className = "checkout-cart-item";

        const details = document.createElement("div");
        details.className = "checkout-cart-details";

        const name = document.createElement("strong");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = money(item.price) + " / " + item.unit;

        details.appendChild(name);
        details.appendChild(price);

        if (item.type === "cake" && item.details) {

            const cakeInfo = document.createElement("p");

            cakeInfo.textContent =
                "Add-ons: " +
                (item.details.addons.length
                    ? item.details.addons.join(", ")
                    : "None") +
                ". Design: " + item.details.description;

            details.appendChild(cakeInfo);
        }

        const controls = document.createElement("div");
        controls.className = "cart-edit-controls";

        const decrease = document.createElement("button");
        decrease.type = "button";
        decrease.textContent = "−";
        decrease.dataset.action = "decrease";
        decrease.dataset.index = index;
        decrease.setAttribute("aria-label", "Decrease quantity");

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const increase = document.createElement("button");
        increase.type = "button";
        increase.textContent = "+";
        increase.dataset.action = "increase";
        increase.dataset.index = index;
        increase.setAttribute("aria-label", "Increase quantity");

        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Remove";
        remove.className = "remove-cart-item";
        remove.dataset.action = "remove";
        remove.dataset.index = index;

        controls.appendChild(decrease);
        controls.appendChild(quantity);
        controls.appendChild(increase);
        controls.appendChild(remove);

        const subtotal = document.createElement("strong");
        subtotal.className = "cart-item-subtotal";
        subtotal.textContent = money(item.price * item.quantity);

        row.appendChild(details);
        row.appendChild(controls);
        row.appendChild(subtotal);

        container.appendChild(row);
    });

    totalDisplay.textContent = money(getCartTotal());

    updateMenuCartCount();
    updateProductsTextarea();
}

// AUTOMATIC PRODUCTS TEXTAREA


function updateProductsTextarea() {

    const productsField = document.getElementById("products");

    if (!productsField) return;

    const productLines = cart.map(function(item) {
        return item.name + " x " + item.quantity +
               " - " + money(item.price * item.quantity);
    });

    productsField.value = productLines.join("\n");
}


// CART QUANTITY AND REMOVE CONTROLS

const cartItemsContainer = document.getElementById("cartItems");

if (cartItemsContainer) {

    cartItemsContainer.addEventListener("click", function(event) {

        const button = event.target.closest("button");

        if (!button) return;

        const action = button.dataset.action;
        const index = Number(button.dataset.index);

        if (!cart[index]) return;

        if (action === "increase") {
            cart[index].quantity += 1;
        }

        if (action === "decrease") {
            cart[index].quantity -= 1;

            if (cart[index].quantity <= 0) {
                cart.splice(index, 1);
            }
        }

        if (action === "remove") {
            cart.splice(index, 1);
        }

        saveCart();
        renderCheckoutCart();
    });

}



// INITIAL CART DISPLAY

renderCheckoutCart();
updateMenuCartCount();


// SHOW CAKE BUILDER ONLY WHEN NEEDED

const orderType = document.getElementById("orderType");
const cakeBuilder = document.getElementById("cakeBuilder");

function updateCakeBuilderDisplay() {

    if (!orderType || !cakeBuilder) return;

    const selected = orderType.value.toLowerCase();

    const needsCake = selected.includes("custom cake");

    cakeBuilder.hidden = !needsCake;

    const cakeFields = [
        document.getElementById("cakeFlavor"),
        document.getElementById("cakeSize"),
        document.getElementById("cakeTiers"),
        document.getElementById("cakeDescription")
    ];

    cakeFields.forEach(function(field) {
        if (field) {
            field.required = needsCake;
        }
    });

    const eventDate = document.getElementById("eventDate");

    if (eventDate) {
        eventDate.required = needsCake;
    }
}

if (orderType) {
    orderType.addEventListener("change", updateCakeBuilderDisplay);
    updateCakeBuilderDisplay();
}



// PAYMENT METHOD AND QR DISPLAY

const payment = document.getElementById("payment");
const gcashDetails = document.getElementById("gcashDetails");
const mayaDetails = document.getElementById("mayaDetails");
const receiptGroup = document.getElementById("receiptGroup");
const paymentReceipt = document.getElementById("paymentReceipt");
const directPaymentMessage =
    document.getElementById("directPaymentMessage");

if (payment) {

    function updatePaymentDisplay() {

        gcashDetails.hidden = true;
        mayaDetails.hidden = true;
        receiptGroup.hidden = true;
        directPaymentMessage.hidden = true;

        paymentReceipt.required = false;

        if (payment.value === "GCash") {
            gcashDetails.hidden = false;
            receiptGroup.hidden = false;
            paymentReceipt.required = true;
        }

        else if (payment.value === "Maya") {
            mayaDetails.hidden = false;
            receiptGroup.hidden = false;
            paymentReceipt.required = true;
        }

        else if (payment.value === "Direct Payment at Bakery") {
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

        const isDelivery = deliveryMethod.value === "Delivery";

        deliveryDetails.hidden = !isDelivery;

        purok.required = isDelivery;
        barangay.required = isDelivery;
        municipality.required = isDelivery;

        if (!isDelivery) {
            purok.value = "";
            barangay.value = "";
            municipality.value = "";
        }
    }

    deliveryMethod.addEventListener("change", updateDeliveryDisplay);
    updateDeliveryDisplay();
}


// ORDER FORM SUBMISSION AND VALIDATION

const orderForm = document.getElementById("orderForm");

if (orderForm) {

    orderForm.addEventListener("submit", async function(event) {

        // Stop the browser from submitting the form normally.
        event.preventDefault();

        const formMessage = document.getElementById("formMessage");
        const submitButton = document.getElementById("submitBtn");

        const selectedOrder = orderType.value.toLowerCase();
        const includesCake = selectedOrder.includes("custom cake");

        // CHECK 1: Cart must not be empty.
        if (cart.length === 0) {
            formMessage.textContent =
                "Your cart is empty. Please add products or a custom cake before submitting.";
            formMessage.style.color = "red";
            return;
        }

        // CHECK 2: Custom cake must be added to the cart.
        if (includesCake) {

            const cakeInCart = cart.some(function(item) {
                return item.type === "cake";
            });

            if (!cakeInCart) {
                formMessage.textContent =
                    "Please configure your cake and add it to your cart.";
                formMessage.style.color = "red";
                return;
            }
        }

        // CHECK 3: Do not allow a cake in the cart if cake was not selected.
        if (!includesCake && cart.some(function(item) {
            return item.type === "cake";
        })) {
            formMessage.textContent =
                "Your cart contains a custom cake. Please select Custom Cake or Both as your order type.";
            formMessage.style.color = "red";
            return;
        }

        // CHECK 4: GCash and Maya require a receipt.
        const selectedPayment = payment.value;

        if (
            (selectedPayment === "GCash" || selectedPayment === "Maya") &&
            !paymentReceipt.files.length
        ) {
            formMessage.textContent =
                "Please upload your payment receipt before submitting.";
            formMessage.style.color = "red";
            paymentReceipt.focus();
            return;
        }

        // CHECK 5: Uploaded files must not exceed 10 MB in total.
        const referenceImage = document.getElementById("referenceImage");

        let totalFileSize = 0;

        if (referenceImage.files.length > 0) {
            totalFileSize += referenceImage.files[0].size;
        }

        if (paymentReceipt.files.length > 0) {
            totalFileSize += paymentReceipt.files[0].size;
        }

        if (totalFileSize > 10 * 1024 * 1024) {
            formMessage.textContent =
                "Your uploaded files exceed the 10 MB total limit. Please choose smaller files.";
            formMessage.style.color = "red";
            return;
        }

        // CREATE THE ORDER SUMMARY.
        const summary = cart.map(function(item) {

            let line = item.name +
                       " x " + item.quantity +
                       " - " + money(item.price * item.quantity);

            if (item.type === "cake" && item.details) {
                line += "\nFlavor: " + item.details.flavor;
                line += "\nSize: " + item.details.size + " inches";
                line += "\nTiers: " + item.details.tiers;
                line += "\nDesign: " + item.details.description;
                line += "\nAdd-ons: " +
                    (item.details.addons.length
                        ? item.details.addons.join(", ")
                        : "None");
            }

            return line;

        }).join("\n\n");

        document.getElementById("cartOrderSummary").value = summary;

        document.getElementById("cartOrderTotal").value =
            money(getCartTotal());

        const cakeItems = cart.filter(function(item) {
            return item.type === "cake";
        });

        document.getElementById("cakeOrderDetails").value =
            cakeItems.map(function(item) {
                return item.name + " | " +
                       item.details.description + " | Add-ons: " +
                       (item.details.addons.join(", ") || "None");
            }).join("\n");

        document.getElementById("cakeOrderPrice").value =
            money(cakeItems.reduce(function(total, item) {
                return total + item.price * item.quantity;
            }, 0));

        // SHOW LOADING MESSAGE.
        formMessage.textContent =
            "Your order is being submitted. Please wait.";

        formMessage.style.color = "#593923";

        submitButton.textContent = "Sending Order...";
        submitButton.disabled = true;

        try {

            // PREPARE FORMINIT DATA.
            const formData = new FormData();

            // Forminit sender email.
            formData.append(
                "fi-sender-email",
                document.getElementById("email").value.trim()
            );

            // Add text fields using Forminit's required naming format.
            const fields = [
                ["customer_name", "customerName"],
                ["order_type", "orderType"],
                ["products", "products"],
                ["cart_order_summary", "cartOrderSummary"],
                ["order_total", "cartOrderTotal"],
                ["custom_cake_details", "cakeOrderDetails"],
                ["custom_cake_price", "cakeOrderPrice"],
                ["cake_flavor", "cakeFlavor"],
                ["cake_size", "cakeSize"],
                ["cake_tiers", "cakeTiers"],
                ["event_date", "eventDate"],
                ["cake_design_description", "cakeDescription"],
                ["pickup_or_delivery", "deliveryMethod"],
                ["delivery_purok", "purok"],
                ["delivery_barangay", "barangay"],
                ["delivery_municipality", "municipality"],
                ["other_instructions", "notes"],
                ["payment_method", "payment"]
            ];

            fields.forEach(function(field) {

                const element = document.getElementById(field[1]);

                if (element) {
                    formData.append(
                        "fi-text-" + field[0],
                        element.value
                    );
                }
            });

            // Add selected cake decorations.
            const selectedAddons = getSelectedCakeAddons()
                .map(function(addon) {
                    return addon.name + " (" + money(addon.price) + ")";
                })
                .join(", ");

            formData.append(
                "fi-text-cake_decorations",
                selectedAddons || "None"
            );

            // Add uploaded cake reference image.
            if (referenceImage.files.length > 0) {
                formData.append(
                    "fi-file-cake_reference",
                    referenceImage.files[0]
                );
            }

            // Add uploaded payment receipt.
            if (paymentReceipt.files.length > 0) {
                formData.append(
                    "fi-file-payment_receipt",
                    paymentReceipt.files[0]
                );
            }

            // SUBMIT THE ORDER TO FORMINIT.
            const forminit = new Forminit();

            const result = await forminit.submit(
                "ii7rwk49r0g",
                formData
            );

            if (result.error) {
                throw new Error(result.error.message);
            }

            // FORMINIT HAS RECEIVED THE ORDER.
            // NOW SEND THE CUSTOMER'S CONFIRMATION EMAIL.

            let emailSent = true;

            try {

                await emailjs.send(
                    "service_9vtszjc",
                    "template_5m8lxvg",
                    {
                        customer_email:
                            document.getElementById("email").value.trim(),

                        customer_name:
                            document.getElementById("customerName").value.trim(),

                        order_summary: summary,

                        order_total: money(getCartTotal()),

                        payment_method: payment.value,

                        delivery_method: deliveryMethod.value
                    },
                    "qetMbMsZC5HEvjp89"
                );

            } catch (emailError) {

                console.error("EmailJS error:", emailError);
                emailSent = false;
            }

            // CLEAR THE CART AFTER FORMINIT SUCCESS.
            cart = [];
            localStorage.removeItem(cartStorageKey);

            // RESET THE FORM.
            orderForm.reset();

            // Refresh the cart and dependent displays.
            renderCheckoutCart();
            updateMenuCartCount();
            updateCakePriceDisplay();

            if (orderType) {
                orderType.dispatchEvent(new Event("change"));
            }

            if (payment) {
                payment.dispatchEvent(new Event("change"));
            }

            if (deliveryMethod) {
                deliveryMethod.dispatchEvent(new Event("change"));
            }

            const cakeMessage = document.getElementById("cakeCartMessage");

            if (cakeMessage) {
                cakeMessage.textContent = "";
            }

            // SHOW THE CORRECT RESULT.
            if (emailSent) {

                formMessage.textContent =
                    "Thank you! Your order has been received successfully. A confirmation email has been sent to your email address.";

                formMessage.style.color = "#536B3D";

            } else {

                formMessage.textContent =
                    "Your order was received successfully, but we could not send the confirmation email. Please contact Majo Panya to confirm your order.";

                formMessage.style.color = "#593923";
            }

        } catch (error) {

            // THE ORDER WAS NOT SUCCESSFULLY RECEIVED BY FORMINIT.
            console.error("Order submission error:", error);

            formMessage.textContent =
                "Sorry, we could not submit your order. Please check your internet connection and try again. Your cart and form details have been kept.";

            formMessage.style.color = "red";

        } finally {

            // RESTORE THE SUBMIT BUTTON.
            submitButton.disabled = false;
            submitButton.textContent = "Submit Order Request →";
        }

    });

}