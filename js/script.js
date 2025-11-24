

(function () {
  // run when DOM is ready
  document.addEventListener("DOMContentLoaded", () => {
    // --- helper ---
    const $ = (id) => document.getElementById(id);

    // Elements (may be null — we'll guard)
    const navToggle = $("nav-toggle");
    const mobileNav = $("mobile-nav");
    const siteHeader = $("site-header");
    const body = document.body;
    const themeToggle = $("themeToggle");
    const themeIcon = $("themeIcon");
    const themeLabel = $("themeLabel");
    const scrollBtn = $("scrollTopBtn");
    const projectCountEl = $("project-count");
    const projectCountInline = $("project-count-inline");
    const contactForm = $("contact-form");
    const statusEl = $("status");

    // Safe queryAll helper
    const qAll = (sel) => Array.from(document.querySelectorAll(sel || ""));

    /* -----------------------------
         NAVIGATION
    ----------------------------- */
    function openNav() {
      if (mobileNav) mobileNav.classList.add("open");
      if (siteHeader) siteHeader.classList.add("nav-open");
      if (navToggle) navToggle.setAttribute("aria-expanded", "true");
      if (mobileNav) mobileNav.setAttribute("aria-hidden", "false");
      body.style.overflow = "hidden";
    }
    function closeNav() {
      if (mobileNav) mobileNav.classList.remove("open");
      if (siteHeader) siteHeader.classList.remove("nav-open");
      if (navToggle) navToggle.setAttribute("aria-expanded", "false");
      if (mobileNav) mobileNav.setAttribute("aria-hidden", "true");
      body.style.overflow = "";
    }

    if (navToggle) {
      navToggle.addEventListener("click", () => {
        const isOpen = navToggle.getAttribute("aria-expanded") === "true";
        isOpen ? closeNav() : openNav();
      });
    }

    qAll(".mobile-link").forEach((link) => link.addEventListener("click", closeNav));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeNav();
    });

    /* -----------------------------
         THEME TOGGLE
    ----------------------------- */
    const THEME_KEY = "naveen_theme";
    function applyTheme(dark) {
      if (!themeIcon || !themeLabel) {
        // ensure safe operation even if theme UI is missing
        if (dark) document.documentElement.classList.add("dark-theme");
        else document.documentElement.classList.remove("dark-theme");
        return;
      }
      if (dark) {
        document.documentElement.classList.add("dark-theme");
        themeIcon.textContent = "☀️";
        themeLabel.textContent = "Light";
        themeToggle && themeToggle.setAttribute("aria-pressed", "true");
      } else {
        document.documentElement.classList.remove("dark-theme");
        themeIcon.textContent = "🌙";
        themeLabel.textContent = "Dark";
        themeToggle && themeToggle.setAttribute("aria-pressed", "false");
      }
    }

    const savedTheme = localStorage.getItem(THEME_KEY);
    const prefersDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialDark = savedTheme ? savedTheme === "dark" : prefersDark;
    applyTheme(initialDark);

    if (themeToggle) {
      themeToggle.addEventListener("click", () => {
        const isDark = document.documentElement.classList.contains("dark-theme");
        applyTheme(!isDark);
        localStorage.setItem(THEME_KEY, !isDark ? "dark" : "light");
      });
    }

    /* -----------------------------
         SCROLL TO TOP BUTTON
    ----------------------------- */
    function checkScroll() {
      if (!scrollBtn) return;
      if (window.scrollY > 300) scrollBtn.classList.add("show");
      else scrollBtn.classList.remove("show");
    }
    window.addEventListener("scroll", checkScroll, { passive: true });
    // initial call
    checkScroll();
    if (scrollBtn) {
      scrollBtn.addEventListener("click", () =>
        window.scrollTo({ top: 0, behavior: "smooth" })
      );
    }

    /* -----------------------------
         PROJECT COUNT UPDATE
    ----------------------------- */
    function updateProjectCount() {
      const count = qAll(".project-card").length;
      if (projectCountEl) projectCountEl.textContent = `${count} projects`;
      if (projectCountInline) projectCountInline.textContent = `(${count})`;
    }
    updateProjectCount();

    /* -----------------------------
         AOS FALLBACK
    ----------------------------- */
    if (window.AOS) {
      try {
        AOS.init({
          duration: 650,
          easing: "cubic-bezier(.2,.85,.2,1)",
          once: true,
          offset: 80,
        });
      } catch (err) {
        console.warn("AOS init failed:", err);
      }
    } else {
      qAll(".fade-up").forEach((el, i) => {
        el.style.animationDelay = i * 80 + "ms";
      });
    }

    /* -----------------------------
         ACCESSIBILITY (TAB FOCUS)
    ----------------------------- */
    function onFirstTab(e) {
      if (e.key === "Tab") {
        document.documentElement.classList.add("user-is-tabbing");
        window.removeEventListener("keydown", onFirstTab);
      }
    }
    window.addEventListener("keydown", onFirstTab);

    /* -----------------------------
         EMAILJS: load + init + submit
       - This dynamically loads EmailJS if not already present.
       - Ensures emailjs.init is called only after the library is available.
    ----------------------------- */
    const EMAILJS_KEY = "IFTrmGCkWe_4J96mU"; // your public key
    const EMAILJS_SERVICE = "service_7iwffmb";
    const EMAILJS_TEMPLATE = "template_f84oxyp";

    function setStatus(text) {
      if (statusEl) statusEl.textContent = text;
      else console.log("Status:", text);
    }

    function initEmailJSAndBind() {
      if (!window.emailjs) {
        console.error("EmailJS library not available after loading attempt.");
        setStatus("❌ Email service failed to load.");
        return;
      }
      try {
        // initialize EmailJS
        window.emailjs.init(EMAILJS_KEY);
      } catch (err) {
        console.warn("emailjs.init threw:", err);
      }

      // attach submit handler (if form exists)
      if (contactForm) {
        // remove any previous listener to avoid duplicates
        contactForm.removeEventListener("submit", sendEmailHandler);
        contactForm.addEventListener("submit", sendEmailHandler);
        console.info("EmailJS initialized and form submit handler attached.");
      } else {
        console.info("Contact form not found — EmailJS initialized but no form to attach.");
      }
    }

    function loadEmailJSScript(callback) {
      if (window.emailjs) {
        callback();
        return;
      }
      const existing = document.querySelector('script[data-emailjs-loader]');
      if (existing) {
        existing.addEventListener("load", callback);
        existing.addEventListener("error", () => {
          console.error("Failed to load EmailJS script.");
          setStatus("❌ Failed to load email service.");
        });
        return;
      }
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js";
      s.async = true;
      s.setAttribute("data-emailjs-loader", "true");
      s.onload = () => callback();
      s.onerror = () => {
        console.error("Error loading EmailJS script.");
        setStatus("❌ Failed to load email service.");
      };
      document.head.appendChild(s);
    }

    // Handler uses window.emailjs when available
    function sendEmailHandler(e) {
      e.preventDefault();
      if (!window.emailjs) {
        setStatus("❌ Email service not loaded. Please try again later.");
        // attempt to load (one more chance)
        loadEmailJSScript(initEmailJSAndBind);
        return;
      }

      // basic validation
      const name = $("name") ? $("name").value.trim() : "";
      const email = $("email") ? $("email").value.trim() : "";
      const subject = $("subject") ? $("subject").value.trim() : "";
      const message = $("message") ? $("message").value.trim() : "";

      if (!name || !email || !message) {
        setStatus("⚠️ Please fill name, email and message.");
        return;
      }

      setStatus("Sending...");
      const params = {
        from_name: name,
        reply_to: email,
        subject: subject,
        message: message,
      };

      window
        .emailjs.send(EMAILJS_SERVICE, EMAILJS_TEMPLATE, params)
        .then(() => {
          setStatus("✅ Email sent successfully!");
          contactForm && contactForm.reset();
        })
        .catch((err) => {
          console.error("EmailJS send error:", err);
          setStatus("❌ Failed to send. Try again.");
        });
    }

    // Start loading EmailJS and initialize when loaded
    loadEmailJSScript(initEmailJSAndBind);

    // If contact form exists but user included EmailJS script later in the HTML,
    // try to attach handler after a short delay too (graceful)
    setTimeout(() => {
      if (window.emailjs && contactForm) {
        contactForm.removeEventListener("submit", sendEmailHandler);
        contactForm.addEventListener("submit", sendEmailHandler);
      }
    }, 1200);

    // expose a safe debug object
    window.__site = window.__site || {};
    window.__site.toggleTheme = () => themeToggle && themeToggle.click();
    window.__site.updateProjectCount = updateProjectCount;
    window.__site.sendTestEmail = function () {
      if (contactForm) {
        // quick test using form values if present
        const ev = new Event("submit", { cancelable: true });
        contactForm.dispatchEvent(ev);
      } else {
        console.warn("No contact form to send from.");
      }
    };
  }); // end DOMContentLoaded
})();
