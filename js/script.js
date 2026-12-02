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