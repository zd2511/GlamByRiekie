(() => {
  "use strict";
  const WHATSAPP_NUMBER = "27730546775";
  const menuButton = document.querySelector(".menu-button");
  const navigation = document.querySelector(".navigation");
  const brochureDropdown = document.querySelector(".nav-dropdown");
  const brochureDropdownToggle = document.querySelector(".nav-dropdown-toggle");
  const modal = document.getElementById("brochure-modal");
  const viewerTitle = document.getElementById("viewer-title");
  const viewerExternal = document.getElementById("viewer-external");
  const closeButton = document.querySelector(".viewer-close");
  const stage = document.getElementById("flipbook-stage");
  const loading = document.getElementById("flipbook-loading");
  const leftCanvas = document.getElementById("page-left");
  const rightCanvas = document.getElementById("page-right");
  const counter = document.getElementById("page-counter");
  let pdfDoc = null, currentPage = 1, rendering = false, queuedPage = null;

  document.getElementById("year").textContent = new Date().getFullYear();
  if (window.pdfjsLib) pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  menuButton?.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.textContent = isOpen ? "×" : "☰";
  });
  brochureDropdownToggle?.addEventListener("click", event => {
    event.stopPropagation();
    const isOpen = brochureDropdown.classList.toggle("dropdown-open");
    brochureDropdownToggle.setAttribute("aria-expanded", String(isOpen));
  });
  document.addEventListener("click", event => {
    if (brochureDropdown && !brochureDropdown.contains(event.target)) {
      brochureDropdown.classList.remove("dropdown-open");
      brochureDropdownToggle?.setAttribute("aria-expanded", "false");
    }
  });
  navigation?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    navigation.classList.remove("open");
    brochureDropdown?.classList.remove("dropdown-open");
    brochureDropdownToggle?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-expanded", "false");
    if (menuButton) menuButton.textContent = "☰";
  }));

  async function drawPage(pageNumber, canvas) {
    const context = canvas.getContext("2d");
    if (!pdfDoc || pageNumber > pdfDoc.numPages) {
      canvas.width = 10; canvas.height = 10; canvas.style.visibility = "hidden"; return;
    }
    const page = await pdfDoc.getPage(pageNumber);
    const base = page.getViewport({ scale: 1 });
    const slot = canvas.parentElement;
    const maxWidth = Math.max(100, slot.clientWidth - 8);
    const maxHeight = Math.max(100, slot.clientHeight - 8);
    const scale = Math.min(maxWidth / base.width, maxHeight / base.height, 2.2);
    const viewport = page.getViewport({ scale: scale * Math.min(window.devicePixelRatio || 1, 1.6) });
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    canvas.style.width = `${Math.floor(viewport.width / Math.min(window.devicePixelRatio || 1, 1.6))}px`;
    canvas.style.height = `${Math.floor(viewport.height / Math.min(window.devicePixelRatio || 1, 1.6))}px`;
    canvas.style.visibility = "visible";
    await page.render({ canvasContext: context, viewport }).promise;
  }

  async function renderSpread() {
    if (!pdfDoc) return;
    if (rendering) { queuedPage = currentPage; return; }
    rendering = true;
    loading.hidden = false;
    stage.classList.remove("turning");
    try {
      await Promise.all([drawPage(currentPage, leftCanvas), drawPage(currentPage + 1, rightCanvas)]);
      counter.textContent = currentPage === 1 && pdfDoc.numPages === 1
        ? `Page 1 of 1` : `Pages ${currentPage}–${Math.min(currentPage + 1, pdfDoc.numPages)} of ${pdfDoc.numPages}`;
      document.getElementById("previous-page").disabled = currentPage <= 1;
      document.getElementById("previous-page-bottom").disabled = currentPage <= 1;
      document.getElementById("next-page").disabled = currentPage + 1 >= pdfDoc.numPages;
      document.getElementById("next-page-bottom").disabled = currentPage + 1 >= pdfDoc.numPages;
    } catch (error) {
      console.error("Could not render brochure pages", error);
      loading.textContent = "This brochure could not be displayed. Please use Open PDF.";
    } finally {
      loading.hidden = true; rendering = false;
      if (queuedPage !== null) { currentPage = queuedPage; queuedPage = null; renderSpread(); }
    }
  }

  async function openViewer(url, title) {
    viewerTitle.textContent = title || "Brochure Viewer";
    viewerExternal.href = url;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    loading.hidden = false; loading.textContent = "Opening brochure…";
    currentPage = 1; pdfDoc = null;
    leftCanvas.style.visibility = rightCanvas.style.visibility = "hidden";
    closeButton.focus();
    try {
      if (!window.pdfjsLib) throw new Error("PDF.js library did not load");
      const task = pdfjsLib.getDocument({ url });
      pdfDoc = await task.promise;
      await renderSpread();
    } catch (error) {
      console.error(error);
      loading.hidden = false;
      loading.innerHTML = 'The brochure could not load here. <a href="' + url + '" target="_blank" rel="noopener">Open the PDF instead ↗</a>';
    }
  }
  function turnPage(direction) {
    if (!pdfDoc || rendering) return;
    const next = Math.max(1, Math.min(currentPage + direction * 2, pdfDoc.numPages - 1));
    if (next === currentPage) return;
    stage.classList.add("turning");
    currentPage = next;
    setTimeout(renderSpread, 110);
  }
  function closeViewer() {
    modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open"); pdfDoc = null;
  }
  document.querySelectorAll(".open-brochure").forEach(button =>
    button.addEventListener("click", () => openViewer(button.dataset.url, button.dataset.title)));
  ["previous-page","previous-page-bottom"].forEach(id =>
    document.getElementById(id).addEventListener("click", () => turnPage(-1)));
  ["next-page","next-page-bottom"].forEach(id =>
    document.getElementById(id).addEventListener("click", () => turnPage(1)));
  closeButton.addEventListener("click", closeViewer);
  modal.addEventListener("click", event => { if (event.target === modal) closeViewer(); });
  document.addEventListener("keydown", event => {
    if (!modal.classList.contains("open")) return;
    if (event.key === "Escape") closeViewer();
    if (event.key === "ArrowRight") turnPage(1);
    if (event.key === "ArrowLeft") turnPage(-1);
  });
  let touchStartX = null;
  stage.addEventListener("touchstart", event => { touchStartX = event.changedTouches[0].clientX; }, {passive:true});
  stage.addEventListener("touchend", event => {
    if (touchStartX === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 45) turnPage(delta < 0 ? 1 : -1);
    touchStartX = null;
  }, {passive:true});
  window.addEventListener("resize", () => { if (modal.classList.contains("open") && pdfDoc) renderSpread(); });

  document.querySelectorAll(".enquire-button").forEach(button => button.addEventListener("click", () => {
    const card = button.closest(".brochure-card"), input = card.querySelector("input");
    const product = input.value.trim(), brand = button.dataset.brand;
    if (!product) { input.focus(); input.placeholder = "Enter a product name or page"; input.classList.add("needs-value"); return; }
    const message = `Hi Riekie! I'd like to enquire about a ${brand} product: ${product}. Please could you help me with more information and availability?`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  }));
  document.querySelectorAll(".enquiry-row input").forEach(input => {
    input.addEventListener("input", () => input.classList.remove("needs-value"));
    input.addEventListener("keydown", event => { if (event.key === "Enter") input.closest(".enquiry-row").querySelector("button").click(); });
  });
  document.getElementById("viewer-whatsapp-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const message = document.getElementById("viewer-message").value.trim();
    if (message) window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  });

  const revealItems = document.querySelectorAll(".hero-content,.hero-art,.brochure-card,.about-copy,.about-visual,.benefit,.section-title");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("in-view"); observer.unobserve(entry.target); }
    }), { threshold: 0.12 });
    revealItems.forEach(item => { item.classList.add("reveal"); observer.observe(item); });
  } else revealItems.forEach(item => item.classList.add("in-view"));

  const heroArt = document.querySelector(".hero-art"), heroImage = document.querySelector(".hero-image-frame");
  if (heroArt && heroImage && window.matchMedia("(pointer:fine)").matches) {
    heroArt.addEventListener("pointermove", event => {
      const bounds = heroArt.getBoundingClientRect(), x = (event.clientX-bounds.left)/bounds.width-.5, y=(event.clientY-bounds.top)/bounds.height-.5;
      heroImage.style.transform = `perspective(900px) rotateY(${x*5}deg) rotateX(${-y*5}deg)`;
    });
    heroArt.addEventListener("pointerleave", () => heroImage.style.transform = "");
  }
})();
