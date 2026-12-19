"use strict";

// ===========================================
// سامانه درخواست پرداخت
// نسخه 4.0
// ===========================================

const $ = id => document.getElementById(id);

// ===========================================
// تبدیل اعداد
// ===========================================

function toEnglish(value) {

    return String(value)

        .replace(/[۰-۹]/g, n =>
            "۰۱۲۳۴۵۶۷۸۹".indexOf(n)
        )

        .replace(/[٠-٩]/g, n =>
            "٠١٢٣٤٥٦٧٨٩".indexOf(n)
        );

}

function toPersian(value) {

    return String(value).replace(
        /\d/g,
        n => "۰۱۲۳۴۵۶۷۸۹"[Number(n)]
    );

}

function onlyNumbers(value) {

    return toEnglish(value).replace(/\D/g, "");

}

// ===========================================
// تبدیل عدد به حروف فارسی
// ===========================================

function threeDigitsToWords(number) {

    const one = [

        "",
        "یک",
        "دو",
        "سه",
        "چهار",
        "پنج",
        "شش",
        "هفت",
        "هشت",
        "نه",
        "ده",
        "یازده",
        "دوازده",
        "سیزده",
        "چهارده",
        "پانزده",
        "شانزده",
        "هفده",
        "هجده",
        "نوزده"

    ];

    const tens = [

        "",
        "",
        "بیست",
        "سی",
        "چهل",
        "پنجاه",
        "شصت",
        "هفتاد",
        "هشتاد",
        "نود"

    ];

    const hundreds = [

        "",
        "یکصد",
        "دویست",
        "سیصد",
        "چهارصد",
        "پانصد",
        "ششصد",
        "هفتصد",
        "هشتصد",
        "نهصد"

    ];

    const parts = [];

    if (number >= 100) {

        parts.push(
            hundreds[Math.floor(number / 100)]
        );

        number %= 100;

    }

    if (number >= 20) {

        parts.push(
            tens[Math.floor(number / 10)]
        );

        number %= 10;

    }

    if (number > 0) {

        parts.push(one[number]);

    }

    return parts.join(" و ");

}

function numberToWords(value) {

    let number = onlyNumbers(value);

    number = number.replace(/^0+(?=\d)/, "");

    if (!number) return "";

    if (number === "0") return "صفر ریال";

    const scales = [

        "",
        "هزار",
        "میلیون",
        "میلیارد",
        "تریلیون",
        "کوادریلیون"

    ];

    if (number.length > 18) {

        return "مبلغ بیش از محدوده مجاز است.";

    }

    const result = [];

    let index = 0;

    while (number.length > 0) {

        const group = Number(number.slice(-3));

        number = number.slice(0, -3);

        if (group > 0) {

            let text = threeDigitsToWords(group);

            if (scales[index]) {

                text += " " + scales[index];

            }

            result.unshift(text);

        }

        index++;

    }

    return result.join(" و ") + " ریال";

}

// ===========================================
// مدیریت مبالغ ریالی
// ===========================================

function setupMoneyInputs() {

    document.querySelectorAll(".money")
        .forEach(function (input) {

            input.addEventListener("input", function () {

                let value = onlyNumbers(this.value);

                value = value.replace(/^0+(?=\d)/, "");

                const formatted = value.replace(
                    /\B(?=(\d{3})+(?!\d))/g,
                    "٬"
                );

                this.value = toPersian(formatted);

                if (this.id === "amount") {

                    $("amountWords").value =
                        numberToWords(value);

                }

                this.setCustomValidity(
                    value.length > 18
                        ? "مبلغ نباید بیشتر از ۱۸ رقم باشد."
                        : ""
                );

            });

        });

}

// ===========================================
// مدیریت شماره کارت و شبا
// ===========================================

function setupBankInputs() {

    $("cardNumber").addEventListener(
        "input",
        function () {

            let value = onlyNumbers(this.value);

            value = value.slice(0, 16);

            this.value = value.replace(
                /(\d{4})(?=\d)/g,
                "$1-"
            );

        }
    );

    $("shebaNumber").addEventListener(
        "input",
        function () {

            let value = onlyNumbers(this.value);

            value = value.slice(0, 24);

            this.value = value
                ? "IR" + value
                : "";

        }
    );

}

// ===========================================
// مدیریت تیک‌ها و انواع پرداخت
// ===========================================

function updateCheckboxes() {

    document.querySelectorAll('input[type="checkbox"]')
        .forEach(function (checkbox) {

            const label = checkbox.closest("label");

            if (label) {

                label.classList.toggle(
                    "checked",
                    checkbox.checked
                );

            }

            const targetId = checkbox.dataset.target;

            if (targetId) {

                const target = $(targetId);
                checkbox.setAttribute("aria-expanded",String(checkbox.checked));

                if (target) {

                    target.classList.toggle(
                        "hidden",
                        !checkbox.checked
                    );

                    target.disabled = !checkbox.checked;

                }

            }

        });
    const active = !!document.querySelector('input[data-target]:checked');
    $("officialGroup").disabled = !active;
    $("officialGroup").classList.toggle("hidden",!active);
}

function setupCheckboxes() {

    document.querySelectorAll('input[type="checkbox"]')
        .forEach(function (checkbox) {

            checkbox.addEventListener(
                "change",
                updateCheckboxes
            );

        });

    updateCheckboxes();

}

// ===========================================
// تقویم شمسی
// ===========================================

function setupCalendar() {

    const months = [

        "فروردین",
        "اردیبهشت",
        "خرداد",
        "تیر",
        "مرداد",
        "شهریور",
        "مهر",
        "آبان",
        "آذر",
        "دی",
        "بهمن",
        "اسفند"

    ];

    const DAY = 86400000;

    const formatter = new Intl.DateTimeFormat(
        "en-US-u-ca-persian-nu-latn",
        {
            year: "numeric",
            month: "numeric",
            day: "numeric",
            timeZone: "Asia/Tehran"
        }
    );

    if (
        formatter.resolvedOptions().calendar !== "persian"
    ) {

        throw new Error("Persian calendar unavailable");

    }

    const overlay = $("calendarOverlay");

    let activeInput = null;

    let monthStart = null;

    function getJalali(date) {

        const parts = formatter.formatToParts(date);

        const result = {};

        parts.forEach(function (part) {

            if (
                part.type === "year" ||
                part.type === "month" ||
                part.type === "day"
            ) {

                result[part.type] = Number(part.value);

            }

        });

        return result;

    }

    function formatDate(date) {

        const p = getJalali(date);

        const year = p.year;

        const month =
            String(p.month).padStart(2, "0");

        const day =
            String(p.day).padStart(2, "0");

        return toPersian(
            year + "/" + month + "/" + day
        );

    }

    function getToday() {

        const formatterToday = new Intl.DateTimeFormat(
            "en-US-u-ca-gregory-nu-latn",
            {
                year: "numeric",
                month: "numeric",
                day: "numeric",
                timeZone: "Asia/Tehran"
            }
        );

        const data = {};

        formatterToday.formatToParts(new Date())
            .forEach(function (part) {

                data[part.type] = Number(part.value);

            });

        return new Date(
            Date.UTC(
                data.year,
                data.month - 1,
                data.day,
                12
            )
        );

    }

    function firstDayOfMonth(date) {

        const jalali = getJalali(date);

        return new Date(
            date.getTime() -
            (jalali.day - 1) * DAY
        );

    }

    function setDate(input, date) {

        input.value = formatDate(date);

        input.dataset.timestamp =
            String(date.getTime());

        input.dispatchEvent(
            new Event("change", {
                bubbles: true
            })
        );

    }

    function closeCalendar() {

        overlay.classList.add("hidden");

        document.body.style.overflow = "";

        activeInput = null;

    }

    function renderCalendar() {

        const daysBox = $("calendarDays");

        const current = getJalali(monthStart);

        $("calendarTitle").textContent =
            months[current.month - 1] +
            " " +
            toPersian(current.year);

        daysBox.innerHTML = "";

        const emptyDays =
            (monthStart.getUTCDay() + 1) % 7;

        for (let i = 0; i < emptyDays; i++) {

            daysBox.appendChild(
                document.createElement("div")
            );

        }

        const todayText = formatDate(getToday());

        for (let i = 0; i < 31; i++) {

            const date = new Date(
                monthStart.getTime() + i * DAY
            );

            const jalali = getJalali(date);

            if (jalali.month !== current.month) {

                break;

            }

            const button =
                document.createElement("button");

            button.type = "button";

            button.className = "calendar-day";

            button.textContent =
                toPersian(jalali.day);

            button.setAttribute(
                "aria-label",
                formatDate(date)
            );

            if (date.getUTCDay() === 5) {

                button.classList.add("friday");

            }

            if (formatDate(date) === todayText) {

                button.classList.add("today");

            }

            if (
                activeInput &&
                activeInput.value === formatDate(date)
            ) {

                button.classList.add("selected");

            }

            button.addEventListener(
                "click",
                function () {

                    if (activeInput) {

                        setDate(activeInput, date);

                    }

                    closeCalendar();

                }
            );

            daysBox.appendChild(button);

        }

    }

    function openCalendar(input) {

        activeInput = input;

        const timestamp =
            Number(input.dataset.timestamp);

        const date = timestamp
            ? new Date(timestamp)
            : getToday();

        monthStart = firstDayOfMonth(date);

        overlay.classList.remove("hidden");

        document.body.style.overflow = "hidden";

        renderCalendar();

    }

    document.querySelectorAll(".jalali-date")
        .forEach(function (input) {

            input.readOnly = true;

            input.addEventListener(
                "click",
                function () {

                    openCalendar(input);

                }
            );

            input.addEventListener(
                "keydown",
                function (event) {

                    if (
                        event.key === "Enter" ||
                        event.key === " "
                    ) {

                        event.preventDefault();

                        openCalendar(input);

                    }

                }
            );

        });

    $("prevMonth").addEventListener(
        "click",
        function () {

            monthStart = firstDayOfMonth(
                new Date(monthStart.getTime() - DAY)
            );

            renderCalendar();

        }
    );

    $("nextMonth").addEventListener(
        "click",
        function () {

            monthStart = firstDayOfMonth(
                new Date(
                    monthStart.getTime() + 32 * DAY
                )
            );

            renderCalendar();

        }
    );

    $("todayBtn").addEventListener(
        "click",
        function () {

            if (activeInput) {

                setDate(activeInput, getToday());

            }

            closeCalendar();

        }
    );

    $("closeCalendar").addEventListener(
        "click",
        closeCalendar
    );

    overlay.addEventListener(
        "click",
        function (event) {

            if (event.target === overlay) {

                closeCalendar();

            }

        }
    );

    document.addEventListener(
        "keydown",
        function (event) {

            if (event.key === "Escape") {

                closeCalendar();

            }

        }
    );

    function resetDates() {

        document.querySelectorAll(".jalali-date")
            .forEach(function (input) {

                delete input.dataset.timestamp;

            });

        setDate($("requestDate"), getToday());

    }

    resetDates();

    return resetDates;

}

// ===========================================
// وضعیت برنامه
// ===========================================

function showStatus(message, type = "") {

    $("status").textContent = message;

    $("status").className = "status " + type;

}

// ===========================================
// ارتباط با برنامک ایتا
// ===========================================

let eitaaUserName = "";

function getEitaaApp() {

    return (
        window.Eitaa?.WebApp ||
        window.eitaa?.WebApp ||
        null
    );

}

function setupEitaa() {

    try {

        const app = getEitaaApp();

        if (!app) {

            showStatus(
                "نسخه آزمایشی | فرم بدون اتصال به ایتا باز شده است.",
                "warning"
            );

            return;

        }

        if (typeof app.ready === "function") {

            app.ready();

        }

        const user = app.initDataUnsafe?.user;

        if (!user) {

            showStatus(
                "فرم آماده است؛ اطلاعات کاربر ایتا دریافت نشد.",
                "warning"
            );

            return;

        }

        const firstName =
            user.first_name || user.firstName || "";

        const lastName =
            user.last_name || user.lastName || "";

        eitaaUserName =
            [firstName, lastName]
                .filter(Boolean)
                .join(" ");

        $("eitaaName").textContent =
            eitaaUserName || "ثبت نشده";

        $("eitaaId").textContent =
            user.id != null
                ? String(user.id)
                : "دریافت نشد";

        $("eitaaUsername").textContent =
            user.username
                ? "@" + user.username
                : "ثبت نشده";

        $("userInfo").classList.remove("hidden");

        if (
            eitaaUserName &&
            !$("applicant").value
        ) {

            $("applicant").value = eitaaUserName;

        }

        showStatus(
            "اطلاعات ایتا دریافت شد | نسخه آزمایشی",
            "success"
        );

        /*
          اطلاعات دریافت‌شده از محیط مرورگر
          فقط برای نمایش استفاده می‌شود.

          مجوز ارسال باید در سرور بررسی شود.
        */

    } catch (error) {

        console.error("Eitaa SDK error:", error);

        showStatus(
            "فرم آماده است؛ ارتباط با ایتا برقرار نشد.",
            "warning"
        );

    }

}

// ===========================================
// راه‌اندازی برنامه
// ===========================================

function initApp() {

    const form = $("paymentForm");

    // جلوگیری از ارسال ناخواسته فرم

    form.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

        }
    );

    // کنترل مبالغ

    setupMoneyInputs();

    // اطلاعات بانکی

    setupBankInputs();

    // تیک‌های انتخاب

    setupCheckboxes();

    // تقویم شمسی

    let resetDates = function () {};

    try {

        resetDates = setupCalendar();

    } catch (error) {

        console.error("Calendar error:", error);

        document.querySelectorAll(".jalali-date")
            .forEach(function (input) {

                input.readOnly = false;

                input.placeholder = "۱۴۰۵/۰۱/۰۱";

            });

        const warning =
            document.createElement("p");

        warning.className = "status warning";

        warning.textContent =
            "تقویم در این دستگاه پشتیبانی نمی‌شود؛ تاریخ را دستی وارد کنید.";

        $("status").after(warning);

    }

    // پاک کردن اطلاعات فرم

    $("resetBtn").addEventListener(
        "click",
        function () {

            const accepted = window.confirm(
                "آیا از پاک کردن اطلاعات فرم اطمینان دارید؟"
            );

            if (!accepted) return;

            form.reset();

            document.querySelectorAll(".money")
                .forEach(function (input) {

                    input.setCustomValidity("");

                });

            updateCheckboxes();

            resetDates();

            if (eitaaUserName) {

                $("applicant").value =
                    eitaaUserName;

            }

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        }
    );

    // دکمه بستن برنامک

    $("closeBtn").addEventListener(
        "click",
        function () {

            const app = getEitaaApp();

            try {

                if (
                    app &&
                    typeof app.close === "function"
                ) {

                    app.close();

                } else {

                    if (window.history.length > 1) {

                        window.history.back();

                    } else {

                        alert(
                            "برای خروج، صفحه را ببندید."
                        );

                    }

                }

            } catch (error) {

                console.error("Close error:", error);

                alert("برای خروج، صفحه را ببندید.");

            }

        }
    );

    // ارسال تا زمان احراز هویت غیرفعال است

    $("submitBtn").disabled = true;

    // اتصال به ایتا

    setupEitaa();

    if (document.readyState !== "complete") {

        window.addEventListener(
            "load",
            function () {

                if (!eitaaUserName) {

                    setupEitaa();

                }

            },
            { once: true }
        );

    }

}

// ===========================================
// اجرای مستقل فرم
// ===========================================

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initApp
    );

} else {

    initApp();

}
