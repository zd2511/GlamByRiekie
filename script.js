(() => {
  "use strict";

  const WHATSAPP_NUMBER = "27730546775";
  const menuButton = document.querySelector(".menu-button");
  const navigation = document.querySelector(".navigation");
  const modal = document.getElementById("brochure-modal");
  const frame = document.getElementById("brochure-frame");
  const viewerTitle = document.getElementById("viewer-title");
  const viewerExternal = document.getElementById("viewer-external");
  const closeButton = document.querySelector(".viewer-close");
  const loading = document.querySelector(".viewer-loading");

  document.getElementById("year").textContent = new Date().getFullYear();

  // Mobile navigation
  menuButton?.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.textContent = isOpen ? "×" : "☰";
  });

  navigation?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navigation.classList.remove("open");
      menuButton?.setAttribute("aria-expanded", "false");
      if (menuButton) menuButton.textContent = "☰";
    });
  });

  // Real catalogue viewer: the iframe loads the brand's own flipbook/catalogue.
  function openViewer(url, title) {
    viewerTitle.textContent = title || "Brochure Viewer";
    viewerExternal.href = url;
    loading.hidden = false;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    frame.src = url;
    closeButton.focus();
  }

  function closeViewer() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    frame.src = "about:blank";
  }

  document.querySelectorAll(".open-brochure").forEach(button => {
    button.addEventListener("click", () => openViewer(button.dataset.url, button.dataset.title));
  });

  frame.addEventListener("load", () => { loading.hidden = true; });
  closeButton.addEventListener("click", closeViewer);
  modal.addEventListener("click", event => {
    if (event.target === modal) closeViewer();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && modal.classList.contains("open")) closeViewer();
  });

  // Product enquiries: customer enters the product name/page and WhatsApp opens
  // with the selected brand and details already included.
  document.querySelectorAll(".enquire-button").forEach(button => {
    button.addEventListener("click", () => {
      const card = button.closest(".brochure-card");
      const input = card.querySelector("input");
      const brand = button.dataset.brand;
      const product = input.value.trim();

      if (!product) {
        input.focus();
        input.placeholder = "Enter a product name or page";
        input.classList.add("needs-value");
        return;
      }

      const message = `Hi Riekie! I'd like to enquire about a ${brand} product: ${product}. Please could you help me with more information and availability?`;
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      window.open(url, "_blank", "noopener,noreferrer");
    });
  });

  document.querySelectorAll(".enquiry-row input").forEach(input => {
    input.addEventListener("input", () => {
      input.classList.remove("needs-value");
    });
    input.addEventListener("keydown", event => {
      if (event.key === "Enter") input.closest(".enquiry-row").querySelector("button").click();
    });
  });

  // Free-form enquiry from the enlarged brochure viewer.
  const viewerWhatsAppForm = document.getElementById("viewer-whatsapp-form");
  viewerWhatsAppForm?.addEventListener("submit", event => {
    event.preventDefault();
    const message = document.getElementById("viewer-message").value.trim();
    if (!message) return;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  });

  // Subtle reveal on scroll. Content remains visible when reduced motion is preferred.
  const revealItems = document.querySelectorAll(".hero-content,.hero-art,.brochure-card,.about-copy,.about-visual,.collection-card");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => item.classList.add("reveal"));
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("in-view"));
  }

  // Gentle 3D response on desktop only.
  const heroArt = document.querySelector(".hero-art");
  const heroImage = document.querySelector(".hero-image-frame");
  if (heroArt && heroImage && window.matchMedia("(pointer:fine)").matches) {
    heroArt.addEventListener("pointermove", event => {
      const bounds = heroArt.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      heroImage.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
    });
    heroArt.addEventListener("pointerleave", () => {
      heroImage.style.transform = "";
    });
  }
})();
