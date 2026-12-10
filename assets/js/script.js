"use strict";

// Small utility used by the mobile sidebar and project filter dropdown.
const elementToggleFunc = (element) => {
  if (element) element.classList.toggle("active");
};


// Show a clean initials fallback if the original profile photo is not present.
const avatarImage = document.querySelector("[data-avatar-image]");
const avatarFallback = document.querySelector("[data-avatar-fallback]");
if (avatarImage && avatarFallback) {
  const showAvatarFallback = () => {
    avatarImage.style.display = "none";
    avatarFallback.style.display = "grid";
  };
  avatarImage.addEventListener("error", showAvatarFallback);
  if (avatarImage.complete && avatarImage.naturalWidth === 0) showAvatarFallback();
}

// Mobile sidebar.
const sidebar = document.querySelector("[data-sidebar]");
const sidebarBtn = document.querySelector("[data-sidebar-btn]");
if (sidebar && sidebarBtn) {
  sidebarBtn.addEventListener("click", () => elementToggleFunc(sidebar));
}

// Testimonials modal (initialized only if testimonial markup is present).
const testimonialsItems = document.querySelectorAll("[data-testimonials-item]");
const modalContainer = document.querySelector("[data-modal-container]");
const modalCloseBtn = document.querySelector("[data-modal-close-btn]");
const overlay = document.querySelector("[data-overlay]");
const modalImg = document.querySelector("[data-modal-img]");
const modalTitle = document.querySelector("[data-modal-title]");
const modalText = document.querySelector("[data-modal-text]");

const toggleTestimonialsModal = () => {
  if (!modalContainer || !overlay) return;
  modalContainer.classList.toggle("active");
  overlay.classList.toggle("active");
};

testimonialsItems.forEach((item) => {
  item.addEventListener("click", () => {
    const avatar = item.querySelector("[data-testimonials-avatar]");
    const title = item.querySelector("[data-testimonials-title]");
    const text = item.querySelector("[data-testimonials-text]");
    if (avatar && title && text && modalImg && modalTitle && modalText) {
      modalImg.src = avatar.src;
      modalImg.alt = avatar.alt;
      modalTitle.textContent = title.textContent;
      modalText.textContent = text.textContent;
      toggleTestimonialsModal();
    }
  });
});
if (modalCloseBtn) modalCloseBtn.addEventListener("click", toggleTestimonialsModal);
if (overlay) overlay.addEventListener("click", toggleTestimonialsModal);

// Portfolio filters: desktop buttons and mobile dropdown share one filter function.
const select = document.querySelector("[data-select]");
const selectItems = document.querySelectorAll("[data-select-item]");
const selectValue = document.querySelector("[data-selecct-value]");
const filterButtons = document.querySelectorAll("[data-filter-btn]");
const filterItems = document.querySelectorAll("[data-filter-item]");

const filterProjects = (selectedValue) => {
  filterItems.forEach((item) => {
    const category = (item.dataset.category || "").toLowerCase();
    const shouldShow = selectedValue === "all" || selectedValue === category;
    item.classList.toggle("active", shouldShow);
  });
};

const setActiveFilter = (label) => {
  const selectedValue = label.trim().toLowerCase();
  if (selectValue) selectValue.textContent = label.trim();
  filterProjects(selectedValue);
  filterButtons.forEach((button) => {
    button.classList.toggle("active", button.textContent.trim().toLowerCase() === selectedValue);
  });
};

if (select) {
  select.addEventListener("click", () => {
    elementToggleFunc(select);
    select.setAttribute("aria-expanded", select.classList.contains("active") ? "true" : "false");
  });
}

selectItems.forEach((item) => {
  item.addEventListener("click", () => {
    setActiveFilter(item.textContent);
    if (select) {
      select.classList.remove("active");
      select.setAttribute("aria-expanded", "false");
    }
  });
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => setActiveFilter(button.textContent));
});

// Single-page navigation. Match the clicked link to the page by name, not by loop index.
const navigationLinks = document.querySelectorAll("[data-nav-link]");
const pages = document.querySelectorAll("[data-page]");

navigationLinks.forEach((link) => {
  link.addEventListener("click", () => {
    const targetPage = link.textContent.trim().toLowerCase();
    const matchingPage = Array.from(pages).find((page) => page.dataset.page === targetPage);
    if (!matchingPage) return;

    pages.forEach((page) => page.classList.toggle("active", page === matchingPage));
    navigationLinks.forEach((navLink) => navLink.classList.toggle("active", navLink === link));
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

// Contact form using the existing EmailJS account, service, and template IDs.
const contactForm = document.getElementById("contact-form");
const formButton = document.querySelector("[data-form-btn]");
const formStatus = document.getElementById("form-status");

const updateFormButton = () => {
  if (contactForm && formButton) formButton.disabled = !contactForm.checkValidity();
};

if (contactForm) {
  contactForm.addEventListener("input", updateFormButton);
  contactForm.addEventListener("change", updateFormButton);
  updateFormButton();

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }

    if (typeof emailjs === "undefined") {
      if (formStatus) {
        formStatus.textContent = "The email service could not be loaded. Please email me directly.";
        formStatus.classList.add("error");
      }
      return;
    }

    const name = document.getElementById("fullname");
    const email = document.getElementById("email");
    const message = document.getElementById("message");
    if (!name || !email || !message) return;

    const originalButtonText = formButton ? formButton.querySelector("span")?.textContent : "Send Message";
    if (formButton) {
      formButton.disabled = true;
      const label = formButton.querySelector("span");
      if (label) label.textContent = "Sending...";
    }
    if (formStatus) {
      formStatus.textContent = "Sending your message...";
      formStatus.classList.remove("error", "success");
    }

    try {
      emailjs.init({ publicKey: "6Gp5SQ0whun-k6BaP" });
      await emailjs.send("service_6t4oews", "template_rwn84sk", {
        from_name: name.value.trim(),
        reply_to: email.value.trim(),
        message: message.value.trim()
      });

      contactForm.reset();
      if (formStatus) {
        formStatus.textContent = "Thanks! Your message has been sent successfully.";
        formStatus.classList.add("success");
      }
    } catch (error) {
      console.error("EmailJS submission failed:", error);
      if (formStatus) {
        formStatus.textContent = "Your message could not be sent. Please try again or email me directly.";
        formStatus.classList.add("error");
      }
    } finally {
      if (formButton) {
        const label = formButton.querySelector("span");
        if (label) label.textContent = originalButtonText || "Send Message";
      }
      updateFormButton();
    }
  });
}
