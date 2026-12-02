// FILTERING THE PRODUCT
const filterButtons = document.querySelectorAll(".filter");
const productCards = document.querySelectorAll(".product-card");

filterButtons.forEach(function(button) {
    button.addEventListener("click", function () {
        const selectedCategory = button.getAttribute("data-filter");

        filterButtons.forEach(function (item) {
            item.classList.remove("active");
        });

        button.classList.add("active");

        productCards.forEach(function (card) {
            const productCategory = card.getAttribute("data-category");

            if (selectedCategory === "all" || selectedCategory === productCategory) {
                card.style.display = "block";
            } else {
                card.style.display = "none";
            }
        });
    });
});

// FOR ORDER FORM MESSAGE

const orderForm = document.getElementById("orderForm");
const forMessage = document.getElementById("forMessage");

orderForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const customerName = document.getElementById("customerName").value;
    const cakeDescription = document.getElementById("cakeDescription").value;
    const orderType = document.getElementById("orderType").value;

    if (
        orderType.toLowerCase().includes("custom cake") &&
        cakeDescription.trim() === ""
    ) {
        formMessage.textContent = "Please describe the cake design you want.";
        return;
    }

    formMessage.textContent =
        "Thank you, " +
        customerName +
        "! Your order request has been prepared. Please contact Majo Panya for more information.";
    orderForm.reset();
});