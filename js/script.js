
// FILTERING THE PRODUCT

const filterButtons = document.querySelectorAll(".filter");
const productCards = document.querySelectorAll(".product-card");

filterButtons.forEach(function(button) {
    button.addEventListener("click", function () {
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

        // HIDE ALL PAYMENT DETAILS FIRST

        gcashDetails.hidden = true;
        mayaDetails.hidden = true;
        receiptGroup.hidden = true;
        directPaymentMessage.hidden = true;

        // RECEIPT IS NOT REQUIRED BY DEFAULT

        paymentReceipt.required = false;

        // SHOW GCASH DETAILS

        if (selectedPayment === "GCash") {

            gcashDetails.hidden = false;
            receiptGroup.hidden = false;

            paymentReceipt.required = true;
        }

        // SHOW MAYA DETAILS

        else if (selectedPayment === "Maya") {

            mayaDetails.hidden = false;
            receiptGroup.hidden = false;

            paymentReceipt.required = true;
        }

        // SHOW DIRECT PAYMENT MESSAGE

        else if (selectedPayment === "Direct Payment at Bakery") {

            directPaymentMessage.hidden = false;

            // Remove any previously selected online receipt
            paymentReceipt.value = "";
        }
    }

    payment.addEventListener("change", updatePaymentDisplay);

    // SET THE CORRECT DISPLAY WHEN THE PAGE LOADS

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

        // HIDE DELIVERY DETAILS FIRST

        deliveryDetails.hidden = true;

        // ADDRESS FIELDS ARE NOT REQUIRED BY DEFAULT

        purok.required = false;
        barangay.required = false;
        municipality.required = false;

        // SHOW DELIVERY ADDRESS FIELDS

        if (selectedMethod === "Delivery") {

            deliveryDetails.hidden = false;

            purok.required = true;
            barangay.required = true;
            municipality.required = true;

        }

        // CLEAR ADDRESS FIELDS WHEN PICKUP IS SELECTED

        else if (selectedMethod === "Pick Up at Store") {

            purok.value = "";
            barangay.value = "";
            municipality.value = "";

        }
    }

    deliveryMethod.addEventListener("change", updateDeliveryDisplay);

    // SET THE CORRECT DISPLAY WHEN THE PAGE LOADS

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
        // FORMSUBMIT LIMIT: 10 MB TOTAL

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
