// ====================================
// مدیریت فرم درخواست پرداخت
// ====================================

document.addEventListener("DOMContentLoaded", function () {

    // تاریخ شمسی روز

    const requestDate =
        document.getElementById("requestDate");

    if (requestDate && !requestDate.value) {

        requestDate.value =
            new Intl.DateTimeFormat(
                "fa-IR-u-ca-persian",
                {
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit",
                    timeZone: "Asia/Tehran"
                }
            ).format(new Date());

    }


    // تبدیل اعداد فارسی و عربی به انگلیسی

    function toEnglishNumbers(value) {

        return value

            .replace(/[۰-۹]/g, function (number) {

                return "۰۱۲۳۴۵۶۷۸۹".indexOf(number);

            })

            .replace(/[٠-٩]/g, function (number) {

                return "٠١٢٣٤٥٦٧٨٩".indexOf(number);

            });

    }


    // تبدیل اعداد انگلیسی به فارسی

    function toPersianNumbers(value) {

        return value.replace(/\d/g, function (number) {

            return "۰۱۲۳۴۵۶۷۸۹"[Number(number)];

        });

    }


    // جداکننده سه رقمی تمام مبالغ ریالی

    const moneyInputs =
        document.querySelectorAll(".money");

    moneyInputs.forEach(function (input) {

        input.addEventListener("input", function () {

            let value =
                toEnglishNumbers(this.value);

            value = value.replace(/\D/g, "");

            if (!value) {

                this.value = "";

                return;

            }

            value = value.replace(/^0+(?=\d)/, "");

            value = value.replace(
                /\B(?=(\d{3})+(?!\d))/g,
                "٬"
            );

            this.value = toPersianNumbers(value);

        });

    });


    // مرتب‌سازی شماره کارت

    const cardNumber =
        document.getElementById("cardNumber");

    if (cardNumber) {

        cardNumber.addEventListener("input", function () {

            let value =
                toEnglishNumbers(this.value);

            value = value.replace(/\D/g, "");

            value = value.substring(0, 16);

            this.value = value.replace(
                /(\d{4})(?=\d)/g,
                "$1-"
            );

        });

    }


    // مرتب‌سازی شماره شبا

    const shebaNumber =
        document.getElementById("shebaNumber");

    if (shebaNumber) {

        shebaNumber.addEventListener("input", function () {

            let value =
                toEnglishNumbers(this.value);

            value = value.replace(/\D/g, "");

            value = value.substring(0, 24);

            this.value = value
                ? "IR" + value
                : "";

        });

    }

});
