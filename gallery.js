document.addEventListener("DOMContentLoaded", function () {
    const track = document.getElementById("slider-track");
    const items = track ? Array.from(track.querySelectorAll(".slider-item")) : [];
    const prevBtn = document.getElementById("prev-btn");
    const nextBtn = document.getElementById("next-btn");
    const pagerEl = document.getElementById("slider-pager");
    const pagerInfo = document.getElementById("pager-info");

    if (!track || items.length === 0 || !prevBtn || !nextBtn || !pagerEl) {
        return;
    }

    let currentPage = 0;

    function getPerPage() {
        return window.innerWidth >= 768 ? 3 : 1;
    }

    function getTotalPages() {
        return Math.ceil(items.length / getPerPage());
    }

    function renderPager(totalPages) {
        pagerEl.innerHTML = "";
        for (let i = 0; i < totalPages; i += 1) {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = "pager-dot" + (i === currentPage ? " active" : "");
            dot.setAttribute("aria-label", "Страница " + (i + 1));
            dot.addEventListener("click", function () {
                currentPage = i;
                updateSlider();
            });
            pagerEl.appendChild(dot);
        }
    }

    function updateSlider() {
        const perPage = getPerPage();
        const totalPages = getTotalPages();
        let start;
        let end;
        let i;
        let item;

        if (currentPage >= totalPages) {
            currentPage = totalPages - 1;
        }
        if (currentPage < 0) {
            currentPage = 0;
        }

        start = currentPage * perPage;
        end = Math.min(start + perPage, items.length);

        for (i = 0; i < items.length; i += 1) {
            item = items[i];
            if (i >= start && i < end) {
                item.style.display = "";
                item.classList.remove("slider-item-enter");
                void item.offsetWidth;
                item.classList.add("slider-item-enter");
            } else {
                item.style.display = "none";
                item.classList.remove("slider-item-enter");
            }
        }

        track.style.transform = "translateX(0)";
        track.style.justifyContent = (end - start) < perPage ? "center" : "flex-start";

        prevBtn.disabled = currentPage === 0;
        nextBtn.disabled = currentPage >= totalPages - 1;

        renderPager(totalPages);

        if (pagerInfo) {
            pagerInfo.textContent = "Страница " + (currentPage + 1) + " из " + totalPages;
        }
    }

    prevBtn.addEventListener("click", function () {
        if (currentPage > 0) {
            currentPage -= 1;
            updateSlider();
        }
    });

    nextBtn.addEventListener("click", function () {
        const totalPages = getTotalPages();
        if (currentPage < totalPages - 1) {
            currentPage += 1;
            updateSlider();
        }
    });

    window.addEventListener("resize", updateSlider);

    updateSlider();
});
