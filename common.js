(function () {
  "use strict";

  /* 1. YGO Route Tabs */
  const tabBtns = document.querySelectorAll(".ygo-tab-btn");
  const tabPanels = document.querySelectorAll(".ygo-tab-panel");
  if (tabBtns.length > 0) {
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const tid = btn.dataset.tab;
        tabBtns.forEach((b) => b.classList.remove("active"));
        tabPanels.forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        const target = document.getElementById(tid);
        if (target) target.classList.add("active");
      });
    });
  }

  /* 2. YGO Accordions */
  document.querySelectorAll(".ygo-acc-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.parentElement.classList.toggle("open");
    });
  });

  /* 3. Cocoon Go-To-Top Button */
  const goTopWrap = document.getElementById("go-to-top");
  const goTopBtns = document.querySelectorAll(".go-to-top-common");
  if (goTopWrap) {
    const btn = goTopWrap.querySelector(".go-to-top-button");
    window.addEventListener("scroll", () => {
      if (btn) btn.classList.toggle("go-to-top-hide", window.scrollY < 320);
    });
  }
  goTopBtns.forEach((b) => {
    b.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  /* 4. Index Page: Cocoon #list Filter, Search, Tag Cloud & Pagination */
  const listEl = document.getElementById("list");
  if (listEl) {
    const allCards = Array.from(listEl.querySelectorAll(".entry-card-wrap"));
    const searchInput = document.getElementById("wp-block-search__input-1");
    const searchForm = document.getElementById("cocoonSearchForm");
    const mobSearchForm = document.getElementById("mobSearchForm");
    const mobSearchInput = document.getElementById("mobSearchInput");
    const catLinks = document.querySelectorAll(".cocoon-cat-filter");
    const tagLinks = document.querySelectorAll(".cocoon-tag-filter");
    const statusLabel = document.getElementById("ygoStatusLabel");
    const countEl = document.getElementById("ygoVisibleCount");
    const resetBtn = document.getElementById("ygoResetBtn");
    const pagWrap = document.getElementById("cocoonPagination");
    const pagNextWrap = document.getElementById("cocoonPaginationNext");

    const PER_PAGE = 8;
    let currentCat = "all";
    let currentTag = "";
    let currentQuery = "";
    let currentPage = 1;

    function render(scrollTop) {
      const q = currentQuery.trim().toLowerCase();
      const matched = allCards.filter((card) => {
        const cats = (card.dataset.category || "").split(" ");
        const kw = (card.dataset.keywords || "").toLowerCase();
        const txt = card.textContent.toLowerCase();
        const okCat = currentCat === "all" || cats.includes(currentCat);
        const okTag = !currentTag || kw.includes(currentTag.toLowerCase()) || txt.includes(currentTag.toLowerCase());
        const okQ = !q || kw.includes(q) || txt.includes(q);
        return okCat && okTag && okQ;
      });

      const total = matched.length;
      const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
      if (currentPage > totalPages) currentPage = 1;

      const start = (currentPage - 1) * PER_PAGE;
      const visible = new Set(matched.slice(start, start + PER_PAGE));
      allCards.forEach((c) => {
        c.style.display = visible.has(c) ? "block" : "none";
      });

      if (countEl) countEl.textContent = String(total);
      const isFiltered = currentCat !== "all" || currentTag !== "" || q !== "";
      if (resetBtn) resetBtn.classList.toggle("show", isFiltered);

      if (statusLabel) {
        if (q) statusLabel.textContent = `「${currentQuery}」の検索結果`;
        else if (currentTag) statusLabel.textContent = `タグ：${currentTag}`;
        else if (currentCat !== "all") {
          const map = { fusion: "融合", synchro: "シンクロ", xyz: "エクシーズ", link: "リンク", ritual: "儀式", pendulum: "ペンデュラム" };
          statusLabel.textContent = `カテゴリー：${map[currentCat] || currentCat}`;
        } else {
          statusLabel.textContent = "新着・遊戯王OCGデッキ解説一覧";
        }
      }

      if (pagNextWrap) {
        pagNextWrap.innerHTML = "";
        if (currentPage < totalPages) {
          const nextA = document.createElement("a");
          nextA.href = "#";
          nextA.className = "pagination-next-link key-btn";
          nextA.textContent = "次のページ";
          nextA.addEventListener("click", (e) => {
            e.preventDefault();
            currentPage++;
            render(true);
          });
          pagNextWrap.appendChild(nextA);
        }
      }

      if (pagWrap) {
        pagWrap.innerHTML = "";
        if (totalPages > 1) {
          for (let p = 1; p <= totalPages; p++) {
            if (p === currentPage) {
              const sp = document.createElement("span");
              sp.className = "page-numbers current";
              sp.textContent = String(p);
              pagWrap.appendChild(sp);
            } else {
              const a = document.createElement("a");
              a.href = "#";
              a.className = "page-numbers";
              a.textContent = String(p);
              a.addEventListener("click", (e) => {
                e.preventDefault();
                currentPage = p;
                render(true);
              });
              pagWrap.appendChild(a);
            }
          }
          if (currentPage < totalPages) {
            const nxt = document.createElement("a");
            nxt.href = "#";
            nxt.className = "next page-numbers";
            nxt.innerHTML = '<span class="fa fa-angle-right" aria-hidden="true"></span>';
            nxt.addEventListener("click", (e) => {
              e.preventDefault();
              currentPage++;
              render(true);
            });
            pagWrap.appendChild(nxt);
          }
        }
      }

      if (scrollTop) window.scrollTo({ top: 0, behavior: "smooth" });
    }

    catLinks.forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        currentCat = a.dataset.filter || "all";
        currentTag = "";
        currentPage = 1;
        render(true);
      });
    });

    tagLinks.forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const t = a.dataset.tag || "";
        currentTag = currentTag === t ? "" : t;
        currentCat = "all";
        currentPage = 1;
        render(true);
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        currentQuery = searchInput.value;
        currentPage = 1;
        render(false);
      });
    }
    if (searchForm) {
      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (searchInput) currentQuery = searchInput.value;
        currentPage = 1;
        render(true);
      });
    }
    if (mobSearchForm && mobSearchInput) {
      mobSearchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        currentQuery = mobSearchInput.value;
        if (searchInput) searchInput.value = currentQuery;
        const cb = document.getElementById("search-menu-input");
        if (cb) cb.checked = false;
        currentPage = 1;
        render(true);
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        currentCat = "all";
        currentTag = "";
        currentQuery = "";
        currentPage = 1;
        if (searchInput) searchInput.value = "";
        if (window.location.hash) history.replaceState(null, "", window.location.pathname);
        render(false);
      });
    }

    const hm = window.location.hash.match(/^#cat-([a-z]+)$/);
    if (hm) currentCat = hm[1];
    render(false);
  }

  /* 5. YGOPRODeck API Image Loader (Shared & Cached) */
  const CACHE_SMALL = "ygopro_s_v2_";
  const CACHE_CROP = "ygopro_c_v2_";

  async function fetchCardImage(enName, cropped) {
    const key = (cropped ? CACHE_CROP : CACHE_SMALL) + enName;
    try {
      const cached = localStorage.getItem(key);
      if (cached) return cached;
    } catch (e) {}

    try {
      const res = await fetch("https://db.ygoprodeck.com/api/v7/cardinfo.php?name=" + encodeURIComponent(enName));
      if (!res.ok) return null;
      const data = await res.json();
      const imgs = data && data.data && data.data[0] && data.data[0].card_images && data.data[0].card_images[0];
      if (!imgs) return null;
      const url = cropped ? (imgs.image_url_cropped || imgs.image_url_small) : imgs.image_url_small;
      try { localStorage.setItem(key, url); } catch (e) {}
      return url;
    } catch (e) {
      return null;
    }
  }

  const imgNodes = document.querySelectorAll("[data-en-name]");
  const grouped = new Map();
  imgNodes.forEach((el) => {
    const enName = el.dataset.enName;
    if (!enName) return;
    const isCrop = el.dataset.imgMode === "crop";
    const mapKey = (isCrop ? "C::" : "S::") + enName;
    if (!grouped.has(mapKey)) grouped.set(mapKey, { enName, isCrop, elements: [] });
    grouped.get(mapKey).elements.push(el);
  });

  grouped.forEach(async ({ enName, isCrop, elements }) => {
    const url = await fetchCardImage(enName, isCrop);
    if (!url) return;
    elements.forEach((el) => {
      const img = document.createElement("img");
      img.src = url;
      img.alt = enName;
      img.loading = "lazy";
      img.onerror = () => img.remove();

      if (el.classList.contains("entry-card-thumb")) {
        const oldImg = el.querySelector("img");
        if (oldImg) oldImg.remove();
        el.insertBefore(img, el.firstChild);
      } else if (el.classList.contains("ygo-vcard")) {
        const box = el.querySelector(".ygo-vcard-img");
        if (box) { box.innerHTML = ""; box.appendChild(img); }
      } else if (el.classList.contains("eye-catch")) {
        const oldImg = el.querySelector("img");
        if (oldImg) oldImg.remove();
        el.insertBefore(img, el.firstChild);
      } else {
        el.innerHTML = "";
        el.appendChild(img);
      }
    });
  });
})();
