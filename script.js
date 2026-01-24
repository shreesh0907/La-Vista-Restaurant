/* =========================
   La Vista - script.js
   Features:
   1) Smooth scroll for anchors + hero buttons
   2) Active nav link highlight on scroll
   3) Reservation form validation + success message (no reload)
   4) Back-to-top button
   5) Navbar style change on scroll
   6) Scroll-reveal animations
========================= */
alert("JS LOADED ✅");
document.addEventListener("DOMContentLoaded", () => {
  /* --------- Helpers --------- */
  const $ = (sel, parent = document) => parent.querySelector(sel);
  const $$ = (sel, parent = document) => [...parent.querySelectorAll(sel)];

  const nav = $(".navigation");
  const navLinks = $$(".navlink a");
  const sections = navLinks
    .map((a) => {
      const id = a.getAttribute("href");
      if (!id || !id.startsWith("#")) return null;
      const sec = document.querySelector(id);
      return sec ? { id, el: sec, link: a } : null;
    })
    .filter(Boolean);

  /* ========= 1) Smooth Scrolling ========= */
  // Works for navbar anchors + any <a href="#...">
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const targetId = a.getAttribute("href");
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();

      const navHeight = nav ? nav.offsetHeight : 0;
      const y =
        targetEl.getBoundingClientRect().top + window.pageYOffset - navHeight;

      window.scrollTo({ top: y, behavior: "smooth" });

      // optional: close mobile nav if you add a hamburger later
    });
  });

  // If you prefer hero buttons smooth too, this catches them:
  $$('button[onclick*="location.href"]').forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const txt = btn.getAttribute("onclick") || "";
      const match = txt.match(/'#(.*?)'/);
      if (!match) return;
      const targetEl = document.querySelector("#" + match[1]);
      if (!targetEl) return;

      e.preventDefault();
      const navHeight = nav ? nav.offsetHeight : 0;
      const y =
        targetEl.getBoundingClientRect().top + window.pageYOffset - navHeight;

      window.scrollTo({ top: y, behavior: "smooth" });
    });
  });

  /* ========= 2) Active Nav Link Highlight ========= */
  const setActiveLink = () => {
    const scrollPos = window.scrollY + (nav ? nav.offsetHeight + 10 : 80);

    let current = sections[0]?.id || "#home";
    for (const s of sections) {
      if (scrollPos >= s.el.offsetTop) current = s.id;
    }

    navLinks.forEach((a) => a.classList.remove("active"));
    const active = navLinks.find((a) => a.getAttribute("href") === current);
    if (active) active.classList.add("active");
  };

  window.addEventListener("scroll", setActiveLink);
  setActiveLink();

  /* ========= 3) Reservation Form Validation + Success ========= */
  const form = $(".resv form");
  if (form) {
    // Create a message area under the form title
    const msg = document.createElement("div");
    msg.className = "form-message";
    msg.style.marginTop = "10px";
    msg.style.fontSize = "1rem";
    msg.style.display = "none";
    form.insertBefore(msg, form.children[2] || null); // after <h3><br>

    const inputs = {
      name: form.querySelector('input[type="text"]'),
      email: form.querySelector('input[type="email"]'),
      phone: form.querySelector('input[type="tel"]'),
      date: form.querySelector('input[type="date"]'),
      time: form.querySelector('input[type="time"]'),
      guests: form.querySelector('input[type="number"]'),
    };

    // better UX: set min date to today
    if (inputs.date) {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, "0");
      const dd = String(today.getDate()).padStart(2, "0");
      inputs.date.min = `${yyyy}-${mm}-${dd}`;
    }

    // restrict guests
    if (inputs.guests) {
      inputs.guests.min = 1;
      inputs.guests.max = 20;
    }

    const showMsg = (text, ok = true) => {
      msg.textContent = text;
      msg.style.display = "block";
      msg.style.padding = "10px 12px";
      msg.style.borderRadius = "8px";
      msg.style.border = ok ? "1px solid #2ecc71" : "1px solid #e74c3c";
      msg.style.background = ok ? "rgba(46, 204, 113, 0.12)" : "rgba(231, 76, 60, 0.12)";
      msg.style.color = ok ? "#dfffea" : "#ffdede";
      // hide after a bit (optional)
      clearTimeout(showMsg._t);
      showMsg._t = setTimeout(() => (msg.style.display = "none"), 5000);
    };

    const isValidEmail = (email) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

    const isValidPhone = (phone) =>
      /^[6-9]\d{9}$/.test(phone.replace(/\s+/g, "")); // Indian 10-digit (starts 6-9)

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = inputs.name?.value.trim() || "";
      const email = inputs.email?.value.trim() || "";
      const phone = inputs.phone?.value.trim() || "";
      const date = inputs.date?.value || "";
      const time = inputs.time?.value || "";
      const guests = Number(inputs.guests?.value || 0);

      if (name.length < 2) return showMsg("Please enter your full name.", false);
      if (!isValidEmail(email)) return showMsg("Please enter a valid email address.", false);
      if (!isValidPhone(phone)) return showMsg("Please enter a valid 10-digit phone number.", false);
      if (!date) return showMsg("Please select a reservation date.", false);
      if (!time) return showMsg("Please select a time.", false);
      if (!guests || guests < 1) return showMsg("Please select number of guests (min 1).", false);

      // Optional: block past times if booking for today
      const now = new Date();
      const selected = new Date(`${date}T${time}`);
      if (selected < now) return showMsg("Please choose a future date/time.", false);

      // Success
      showMsg(`Reservation confirmed ✅  See you soon, ${name.split(" ")[0]}!`, true);

      form.reset();
      // re-apply min date after reset
      if (inputs.date && inputs.date.min) inputs.date.value = "";
    });
  }

  /* ========= 4) Back To Top Button ========= */
  const backBtn = document.createElement("button");
  backBtn.type = "button";
  backBtn.textContent = "↑ Top";
  backBtn.className = "back-to-top";
  document.body.appendChild(backBtn);

  backBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  const toggleBackBtn = () => {
    if (window.scrollY > 500) backBtn.classList.add("show");
    else backBtn.classList.remove("show");
  };
  window.addEventListener("scroll", toggleBackBtn);
  toggleBackBtn();

  /* ========= 5) Navbar Scrolled Effect ========= */
  const handleNavScroll = () => {
    if (!nav) return;
    if (window.scrollY > 40) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  };
  window.addEventListener("scroll", handleNavScroll);
  handleNavScroll();

  /* ========= 6) Scroll Reveal Animations ========= */
  const revealTargets = [
    ".menu .container",
    ".about",
    ".contact-content",
    ".footer",
  ];

  const elementsToReveal = revealTargets
    .flatMap((sel) => $$(sel))
    .filter(Boolean);

  elementsToReveal.forEach((el) => el.classList.add("reveal"));

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal-show");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  elementsToReveal.forEach((el) => io.observe(el));
});

