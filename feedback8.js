document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    var STORAGE_KEY = "feedbackFormDraftV1";
    var MODAL_HASH = "#feedback";
    var openBtn = document.getElementById("open-feedback-btn");
    var closeBtn = document.getElementById("close-feedback-btn");
    var modal = document.getElementById("feedback-modal");
    var form = document.getElementById("feedback-form");
    var statusEl = document.getElementById("feedback-status");
    var submitBtn = document.getElementById("submit-feedback-btn");

    var nameInput = document.getElementById("fb-name");
    var emailInput = document.getElementById("fb-email");
    var phoneInput = document.getElementById("fb-phone");
    var orgInput = document.getElementById("fb-org");
    var messageInput = document.getElementById("fb-message");
    var consentInput = document.getElementById("fb-consent");

    if (!openBtn || !closeBtn || !modal || !form) {
        return;
    }

    function setStatus(text, isError) {
        if (!statusEl) {
            return;
        }
        statusEl.textContent = text;
        statusEl.className = isError ? "small mb-2 text-danger" : "small mb-2 text-success";
    }

    function saveDraft() {
        var draft = {
            name: nameInput ? nameInput.value : "",
            email: emailInput ? emailInput.value : "",
            phone: phoneInput ? phoneInput.value : "",
            organization: orgInput ? orgInput.value : "",
            message: messageInput ? messageInput.value : "",
            consent: consentInput ? Boolean(consentInput.checked) : false
        };
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
        } catch (ignoreErr) {
            return;
        }
    }

    function restoreDraft() {
        var raw;
        var parsed;
        try {
            raw = window.localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                return;
            }
            parsed = JSON.parse(raw);
            if (nameInput && typeof parsed.name === "string") {
                nameInput.value = parsed.name;
            }
            if (emailInput && typeof parsed.email === "string") {
                emailInput.value = parsed.email;
            }
            if (phoneInput && typeof parsed.phone === "string") {
                phoneInput.value = parsed.phone;
            }
            if (orgInput && typeof parsed.organization === "string") {
                orgInput.value = parsed.organization;
            }
            if (messageInput && typeof parsed.message === "string") {
                messageInput.value = parsed.message;
            }
            if (consentInput && typeof parsed.consent === "boolean") {
                consentInput.checked = parsed.consent;
            }
        } catch (ignoreErr) {
            return;
        }
    }

    function clearDraft() {
        try {
            window.localStorage.removeItem(STORAGE_KEY);
        } catch (ignoreErr) {
            return;
        }
    }

    function showModalDom() {
        modal.classList.remove("d-none");
        if (nameInput) {
            nameInput.focus();
        }
    }

    function hideModalDom() {
        modal.classList.add("d-none");
    }

    function openModal() {
        showModalDom();
        if (window.location.hash !== MODAL_HASH) {
            window.history.pushState({ feedbackModalOpen: true }, "", MODAL_HASH);
        }
    }

    function closeModalByButton() {
        hideModalDom();
        if (window.location.hash === MODAL_HASH) {
            window.history.back();
        }
    }

    function validateForm() {
        var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!nameInput || nameInput.value.trim() === "") {
            setStatus("Пожалуйста, укажите ФИО.", true);
            return false;
        }
        if (!emailInput || !emailPattern.test(emailInput.value.trim())) {
            setStatus("Введите корректный Email.", true);
            return false;
        }
        if (!phoneInput || phoneInput.value.trim().length < 5) {
            setStatus("Введите корректный номер телефона.", true);
            return false;
        }
        if (!messageInput || messageInput.value.trim() === "") {
            setStatus("Введите текст сообщения.", true);
            return false;
        }
        if (!consentInput || !consentInput.checked) {
            setStatus("Необходимо согласие на обработку персональных данных.", true);
            return false;
        }
        return true;
    }

    function handleSubmit(event) {
        var endpoint = form.getAttribute("action");
        var payload = new window.FormData(form);

        event.preventDefault();

        if (!validateForm()) {
            return;
        }

        if (!endpoint || endpoint.indexOf("YOUR_FORM_ID") !== -1) {
            setStatus("Укажите реальный URL эндпоинта Formcarry или Slapform в атрибуте action.", true);
            return;
        }

        if (submitBtn) {
            submitBtn.disabled = true;
        }
        setStatus("Отправка...", false);

        window.fetch(endpoint, {
            method: "POST",
            body: payload,
            headers: {
                "Accept": "application/json"
            }
        }).then(function (response) {
            if (!response.ok) {
                throw new Error("Ошибка сервера: " + response.status);
            }
            return response.json().catch(function () {
                return {};
            });
        }).then(function () {
            form.reset();
            clearDraft();
            setStatus("Сообщение успешно отправлено!", false);
        }).catch(function (err) {
            setStatus("Не удалось отправить форму: " + err.message, true);
        }).finally(function () {
            if (submitBtn) {
                submitBtn.disabled = false;
            }
        });
    }

    restoreDraft();

    if (window.location.hash === MODAL_HASH) {
        showModalDom();
    }

    openBtn.addEventListener("click", openModal);
    closeBtn.addEventListener("click", closeModalByButton);

    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            closeModalByButton();
        }
    });

    window.addEventListener("popstate", function () {
        if (window.location.hash === MODAL_HASH) {
            showModalDom();
        } else {
            hideModalDom();
        }
    });

    form.addEventListener("input", saveDraft);
    form.addEventListener("change", saveDraft);
    form.addEventListener("submit", handleSubmit);
});
