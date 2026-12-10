const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("main section[id]");
const scrollProgress = document.getElementById("scrollProgress");
const backToTop = document.getElementById("backToTop");
const toast = document.getElementById("toast");

// Theme: use the saved preference, otherwise keep the HTML default.
function updateThemeButton() {
  const isDark = root.dataset.theme !== "light";
  themeIcon.textContent = isDark ? "☀" : "☾";
  themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
}

updateThemeButton();

themeToggle.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = nextTheme;
  try {
    localStorage.setItem("portfolio-theme", nextTheme);
  } catch (error) {
    // Theme still changes for this page view if storage is unavailable.
  }
  updateThemeButton();
});

// Mobile navigation.
function closeMenu() {
  navMenu.classList.remove("open");
  menuToggle.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
}

menuToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  menuToggle.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
});

navLinks.forEach(link => link.addEventListener("click", closeMenu));

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeMenu();
});

document.addEventListener("click", event => {
  if (!navMenu.contains(event.target) && !menuToggle.contains(event.target)) {
    closeMenu();
  }
});

// Active navigation link based on the section in view.
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const activeId = entry.target.id;
      navLinks.forEach(link => {
        const isActive = link.getAttribute("href") === `#${activeId}`;
        link.classList.toggle("active", isActive);
        if (isActive) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-30% 0px -60% 0px", threshold: 0 });

  sections.forEach(section => sectionObserver.observe(section));
}

// Scroll progress and back-to-top visibility.
function updateScrollUI() {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
  scrollProgress.style.width = `${Math.min(progress, 100)}%`;
  backToTop.classList.toggle("visible", window.scrollY > 500);
}
window.addEventListener("scroll", updateScrollUI, { passive: true });
window.addEventListener("resize", updateScrollUI);
updateScrollUI();

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Typing animation.
const typedText = document.getElementById("typedText");
const roles = ["Web Developer", "Frontend Developer", "Full-Stack Learner"];
let roleIndex = 0;
let characterIndex = roles[0].length;
let deleting = true;

function typeRole() {
  if (!typedText || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const currentRole = roles[roleIndex];

  if (deleting) {
    characterIndex--;
    typedText.textContent = currentRole.slice(0, characterIndex);
    if (characterIndex <= 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      setTimeout(typeRole, 350);
      return;
    }
  } else {
    const nextRole = roles[roleIndex];
    characterIndex++;
    typedText.textContent = nextRole.slice(0, characterIndex);
    if (characterIndex >= nextRole.length) {
      deleting = true;
      setTimeout(typeRole, 1500);
      return;
    }
  }
  setTimeout(typeRole, deleting ? 55 : 95);
}
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  setTimeout(typeRole, 1800);
}

// Reveal elements as they enter the viewport.
const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealElements.forEach(element => revealObserver.observe(element));
} else {
  revealElements.forEach(element => element.classList.add("is-visible"));
}

// Small toast helper.
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}

// Copy email.
document.querySelectorAll("[data-copy-email]").forEach(button => {
  button.addEventListener("click", async () => {
    const email = button.dataset.copyEmail;
    try {
      await navigator.clipboard.writeText(email);
      showToast("Email address copied!");
    } catch (error) {
      window.location.href = `mailto:${email}`;
      showToast("Opening your email app.");
    }
  });
});

// Contact form: validate, then send the message straight to the inbox (no email app opens).
// Delivery uses FormSubmit (https://formsubmit.co), a free email relay that needs no server.
// To hide the address from the page source, replace CONTACT_EMAIL below with the private
// "random string" FormSubmit emails you after you activate the form.
const CONTACT_EMAIL = "saad.quazi03@gmail.com";
const FORM_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const submitButton = contactForm.querySelector('button[type="submit"]');
const defaultStatus = formStatus.innerHTML;
const defaultButton = submitButton.innerHTML;

const formFields = {
  name: document.getElementById("contactName"),
  email: document.getElementById("contactEmail"),
  company: document.getElementById("contactCompany"),
  subject: document.getElementById("contactSubject"),
  message: document.getElementById("contactMessage")
};

const formErrors = {
  name: document.getElementById("nameError"),
  email: document.getElementById("emailError"),
  subject: document.getElementById("subjectError"),
  message: document.getElementById("messageError")
};

function setFieldError(key, text) {
  formErrors[key].textContent = text;
  formFields[key].setAttribute("aria-invalid", text ? "true" : "false");
}

// Clear a field's error as soon as the visitor edits it.
Object.keys(formErrors).forEach(key => {
  formFields[key].addEventListener("input", () => setFieldError(key, ""));
});

function setStatus(text, type) {
  formStatus.textContent = text;
  formStatus.className = "form-note" + (type ? ` is-${type}` : "");
}

let statusResetTimer;
function resetStatusLater() {
  clearTimeout(statusResetTimer);
  statusResetTimer = setTimeout(() => {
    formStatus.className = "form-note";
    formStatus.innerHTML = defaultStatus;
  }, 15000);
}

contactForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (submitButton.disabled) return;

  // Hidden spam trap: real visitors never fill this in.
  if (document.getElementById("contactHoney").value) return;

  const name = formFields.name.value.trim();
  const email = formFields.email.value.trim();
  const company = formFields.company.value.trim(); // optional
  const subject = formFields.subject.value.trim();
  const message = formFields.message.value.trim();

  let valid = true;
  let firstInvalid = null;
  function fail(key, text) {
    setFieldError(key, text);
    valid = false;
    if (!firstInvalid) firstInvalid = formFields[key];
  }

  Object.keys(formErrors).forEach(key => setFieldError(key, ""));

  if (!name) fail("name", "Please enter your name.");
  if (!email) fail("email", "Please enter your email address.");
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("email", "Please enter a valid email address.");
  if (!subject) fail("subject", "Please enter a subject.");
  if (message.length < 10) fail("message", "Please write a message of at least 10 characters.");

  if (!valid) {
    setStatus("Please fill in the required fields marked with *.", "error");
    firstInvalid.focus();
    return;
  }

  const payload = {
    name,
    email,
    company: company || "Not provided",
    subject,
    message,
    _subject: `Portfolio message: ${subject}`,
    _replyto: email,
    _template: "table",
    _captcha: "false"
  };

  submitButton.disabled = true;
  submitButton.innerHTML = "Sending…";
  setStatus("Sending your message…", "");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || String(result.success) === "false") {
      const problem = new Error(result.message || `Request failed (${response.status})`);
      problem.fromServer = true;
      throw problem;
    }

    contactForm.reset();
    setStatus("Thank you! Your message has been sent. I'll get back to you soon.", "success");
    showToast("Message sent successfully!");
  } catch (error) {
    console.error("Contact form error:", error);
    let reason;
    if (error.fromServer && /activat/i.test(error.message)) {
      reason = `Almost there! Please open ${CONTACT_EMAIL}, click "Activate Form" in the email from FormSubmit (check Spam too), then send again.`;
    } else if (window.location.protocol === "file:") {
      reason = "The form can't send while the page is opened as a local file. Please open the website online (for example on GitHub Pages) and try again.";
    } else if (!navigator.onLine) {
      reason = "You appear to be offline. Please check your internet connection and try again.";
    } else if (error.name === "AbortError") {
      reason = "The request took too long. Please try again.";
    } else if (error.fromServer) {
      reason = `The mail service replied: ${error.message}`;
    } else {
      reason = "The mail service could not be reached (an ad blocker or network may be blocking it).";
    }
    setStatus(`${reason} You can also email me directly at ${CONTACT_EMAIL}.`, "error");
    showToast("Message failed to send.");
  } finally {
    clearTimeout(timeout);
    submitButton.disabled = false;
    submitButton.innerHTML = defaultButton;
    resetStatusLater();
  }
});

// Footer year.
document.getElementById("currentYear").textContent = new Date().getFullYear();
