/* ==========================================================================
   Niharika Reddy | Portfolio scripts

   1. Mobile menu
   2. Highlight the current section in the menu
   3. Header border on scroll
   4. Footer year
   5. Hero chart (simulated sensor readings, drawn on a <canvas>)
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- 1. Mobile menu ---------- */
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("siteNav");

  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });

  // Close the menu after choosing a link, or when pressing Escape
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });


  /* ---------- 2. Highlight the current section in the menu ---------- */
  var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          var active = a.getAttribute("href") === "#" + entry.target.id;
          a.classList.toggle("is-active", active);
          if (active) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" }); // a section counts as current when it crosses mid-screen

    sections.forEach(function (s) { spy.observe(s); });
  }


  /* ---------- 3. Header border on scroll ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();


  /* ---------- 4. Footer year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();


  /* ---------- 5. Owner-gated editable portfolio sections ---------- */
  var OWNER_HASH_KEY = "niharikaPortfolioOwnerHash";
  var OWNER_SESSION_KEY = "niharikaPortfolioOwnerSession";
  var ownerAuthenticated = false;
  var editableTargets = {};

  try {
    ownerAuthenticated = sessionStorage.getItem(OWNER_SESSION_KEY) === "true";
  } catch (error) {
    ownerAuthenticated = false;
  }

  function loadEditableContent(id, storageKey) {
    var root = document.getElementById(id);
    if (!root) return;
    editableTargets[id] = { root: root, storageKey: storageKey };

    try {
      var saved = localStorage.getItem(storageKey);
      if (saved) root.innerHTML = saved;
    } catch (error) {
      // Editing still works for the current session if storage is unavailable.
    }
  }

  loadEditableContent("about-grid", "niharikaPortfolioAbout");
  loadEditableContent("skills-grid", "niharikaPortfolioSkills");

  var PROJECTS_STORAGE_VERSION = "2026-12-19-projects-v1";
  var projectsVersion = localStorage.getItem("niharikaPortfolioProjectsVersion");
  if (projectsVersion !== PROJECTS_STORAGE_VERSION) {
    localStorage.removeItem("niharikaPortfolioProjects");
    localStorage.setItem("niharikaPortfolioProjectsVersion", PROJECTS_STORAGE_VERSION);
  }
  loadEditableContent("projects-grid", "niharikaPortfolioProjects");
  loadEditableContent("achievements-grid", "niharikaPortfolioAchievements");

  function cleanClone(root) {
    var clone = root.cloneNode(true);
    Array.prototype.forEach.call(clone.querySelectorAll("[contenteditable]"), function (element) {
      element.removeAttribute("contenteditable");
    });
    Array.prototype.forEach.call(clone.querySelectorAll(".editable-remove, .image-edit-btn, .skill-image-btn, .about-image-edit-btn"), function (element) {
      element.remove();
    });
    clone.querySelectorAll("[data-add-skill], [data-add-project], [data-add-certificate], [data-add-achievement]").forEach(function (element) {
      element.setAttribute("hidden", "");
    });
    return clone;
  }

  function saveEditableContent(id) {
    var target = editableTargets[id];
    if (!target) return;
    try {
      localStorage.setItem(target.storageKey, cleanClone(target.root).innerHTML);
    } catch (error) {
      // Keep the in-memory edits available for the current session.
    }
  }

  function compressPortfolioImage(file, callback) {
    if (!file || !file.type.match(/^image\//)) {
      window.alert("Please choose a valid image file.");
      return;
    }

    var reader = new FileReader();
    reader.onload = function () {
      var image = new Image();
      image.onload = function () {
        var maxWidth = 1200;
        var maxHeight = 900;
        var scale = Math.min(1, maxWidth / image.width, maxHeight / image.height);
        var canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        var context = canvas.getContext("2d");
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        callback(canvas.toDataURL(file.type === "image/png" ? "image/png" : "image/jpeg", 0.82));
      };
      image.onerror = function () { window.alert("This image could not be loaded."); };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function chooseImage(callback) {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.addEventListener("change", function () {
      compressPortfolioImage(input.files && input.files[0], callback);
    });
    input.click();
  }

  function addProjectImageControl(visual) {
    if (visual.querySelector(".image-edit-btn")) return;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "image-edit-btn";
    button.textContent = "Change photo";
    button.setAttribute("aria-label", "Change project photo");
    button.addEventListener("click", function () {
      chooseImage(function (dataUrl) {
        var oldImage = visual.querySelector("img");
        if (oldImage) oldImage.remove();
        var image = document.createElement("img");
        image.className = "project-image";
        image.alt = "Project preview";
        image.src = dataUrl;
        visual.insertBefore(image, button);
        visual.classList.add("has-image");
      });
    });
    visual.appendChild(button);
  }

  function addAboutImageControl(photo) {
    if (!photo || photo.querySelector(".about-image-edit-btn")) return;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "image-edit-btn about-image-edit-btn";
    button.textContent = "Change photo";
    button.setAttribute("aria-label", "Change profile photo");
    button.addEventListener("click", function () {
      chooseImage(function (dataUrl) {
        var image = photo.querySelector("img");
        if (image) {
          image.src = dataUrl;
          image.style.display = "block";
        } else {
          image = document.createElement("img");
          image.src = dataUrl;
          image.alt = "Niharika Reddy";
          image.width = 280;
          image.height = 280;
          photo.insertBefore(image, photo.firstChild);
        }
        var avatar = photo.querySelector(".avatar");
        if (avatar) avatar.style.display = "none";
      });
    });
    photo.appendChild(button);
  }

  function addEntryImageControl(entry) {
    if (entry.querySelector(".image-edit-btn")) return;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "image-edit-btn entry-image-btn";
    button.textContent = "Add image";
    button.setAttribute("aria-label", "Add certificate or achievement image");
    button.addEventListener("click", function () {
      chooseImage(function (dataUrl) {
        var media = entry.querySelector(".entry-media");
        if (!media) {
          media = document.createElement("div");
          media.className = "entry-media";
          entry.insertBefore(media, entry.firstChild);
        }
        media.innerHTML = '<img src="' + dataUrl + '" alt="Certificate or achievement preview">';
        media.classList.add("has-image");
      });
    });
    entry.appendChild(button);
  }

  function addSkillImageControl(skill) {
    if (skill.querySelector(".skill-image-btn")) return;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "skill-image-btn";
    button.textContent = "Photo";
    button.setAttribute("aria-label", "Add skill certificate image");
    button.addEventListener("click", function () {
      chooseImage(function (dataUrl) {
        var image = skill.querySelector("img.skill-certificate");
        if (!image) {
          image = document.createElement("img");
          image.className = "skill-certificate";
          image.alt = "Skill certificate";
          skill.insertBefore(image, skill.firstChild);
        }
        image.src = dataUrl;
        skill.classList.add("has-certificate");
      });
    });
    skill.appendChild(button);
  }

  function addRemoveButton(element) {
    if (element.querySelector(".editable-remove")) return;
    var remove = document.createElement("button");
    remove.type = "button";
    remove.className = "editable-remove";
    remove.setAttribute("aria-label", "Remove item");
    remove.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
    remove.addEventListener("click", function () { element.remove(); });
    element.appendChild(remove);
    element.classList.add("is-removable");
  }

  function setEditing(id, editing) {
    var target = editableTargets[id];
    if (!target) return;
    if (editing && !ownerAuthenticated) return;
    var root = target.root;

    if (id === "about-grid") {
      var aboutPhoto = root.querySelector("#about-photo");
      if (editing) addAboutImageControl(aboutPhoto);
      else {
        var aboutPhotoButton = aboutPhoto && aboutPhoto.querySelector(".about-image-edit-btn");
        if (aboutPhotoButton) aboutPhotoButton.remove();
      }
    }

    Array.prototype.forEach.call(root.querySelectorAll("[data-editable]"), function (element) {
      if (element.matches(".chips li")) return;
      element.contentEditable = editing ? "true" : "false";
      if (!editing) element.removeAttribute("contenteditable");
    });

    Array.prototype.forEach.call(root.querySelectorAll(".chips li"), function (skill) {
      var label = skill.querySelector(".skill-label") || document.createElement("span");
      if (!label.classList.contains("skill-label")) {
        label.className = "skill-label";
        while (skill.firstChild) label.appendChild(skill.firstChild);
        skill.insertBefore(label, skill.firstChild);
      }
      label.contentEditable = editing ? "true" : "false";
      if (!editing) label.removeAttribute("contenteditable");
    });

    Array.prototype.forEach.call(root.querySelectorAll("[data-add-skill], [data-add-project], [data-add-certificate], [data-add-achievement]"), function (button) {
      button.hidden = !editing;
    });

    var removable = root.querySelectorAll(".chips li, .entry, .project");
    Array.prototype.forEach.call(removable, function (element) {
      if (editing) {
        addRemoveButton(element);
        if (element.classList.contains("project")) addProjectImageControl(element.querySelector(".project-visual"));
        if (element.classList.contains("entry")) addEntryImageControl(element);
        if (element.matches(".chips li")) addSkillImageControl(element);
      }
      else {
        var remove = element.querySelector(".editable-remove");
        if (remove) remove.remove();
        element.classList.remove("is-removable");
        var imageButton = element.querySelector(".image-edit-btn, .skill-image-btn");
        if (imageButton) imageButton.remove();
      }
    });

    Array.prototype.forEach.call(root.querySelectorAll(".project-links a"), function (link) {
      if (editing) {
        link.dataset.ownerLink = "true";
        if (!link.dataset.ownerBound) {
          link.dataset.ownerBound = "true";
          link.addEventListener("click", function (event) {
            if (!ownerAuthenticated) return;
            var activeButton = document.querySelector('[data-edit-target="projects-grid"][aria-expanded="true"]');
            if (!activeButton) return;
            event.preventDefault();
            var nextLink = window.prompt("Enter link URL:", link.href);
            if (nextLink !== null) link.href = nextLink.trim() || "#";
          });
        }
      } else {
        delete link.dataset.ownerLink;
      }
    });

    if (!editing) saveEditableContent(id);
  }

  function updateEditButtons() {
    Array.prototype.forEach.call(document.querySelectorAll(".edit-toggle"), function (button) {
      button.hidden = !ownerAuthenticated;
    });
  }

  async function sha256(value) {
    if (!window.crypto || !crypto.subtle) throw new Error("Secure context required");
    var bytes = new TextEncoder().encode(value);
    var digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest)).map(function (byte) {
      return byte.toString(16).padStart(2, "0");
    }).join("");
  }

  async function ownerLogin() {
    var savedHash = localStorage.getItem(OWNER_HASH_KEY);

    if (!savedHash) {
      var firstPassword = window.prompt("Create a private owner password for portfolio editing:");
      if (!firstPassword) return;
      var confirmation = window.prompt("Confirm the owner password:");
      if (confirmation !== firstPassword) {
        window.alert("Passwords do not match.");
        return;
      }
      try {
        localStorage.setItem(OWNER_HASH_KEY, await sha256(firstPassword));
      } catch (error) {
        window.alert("Password setup needs HTTPS or localhost.");
        return;
      }
    } else {
      var password = window.prompt("Enter owner password:");
      if (!password) return;
      try {
        if (await sha256(password) !== savedHash) {
          window.alert("Incorrect owner password.");
          return;
        }
      } catch (error) {
        window.alert("Owner login needs HTTPS or localhost.");
        return;
      }
    }

    ownerAuthenticated = true;
    try { sessionStorage.setItem(OWNER_SESSION_KEY, "true"); } catch (error) {}
    updateEditButtons();
  }

  function ownerLock() {
    ownerAuthenticated = false;
    try { sessionStorage.removeItem(OWNER_SESSION_KEY); } catch (error) {}
    Array.prototype.forEach.call(document.querySelectorAll("[data-edit-target]"), function (button) {
      if (button.getAttribute("aria-expanded") === "true") setEditing(button.getAttribute("data-edit-target"), false);
      button.setAttribute("aria-expanded", "false");
      button.classList.remove("is-editing");
    });
    updateEditButtons();
  }

  var ownerLoginButton = document.createElement("button");
  ownerLoginButton.type = "button";
  ownerLoginButton.className = "owner-login-btn";
  ownerLoginButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><span>Owner access</span>';
  ownerLoginButton.addEventListener("click", function () {
    if (ownerAuthenticated) ownerLock();
    else ownerLogin();
  });
  document.body.appendChild(ownerLoginButton);

  updateEditButtons();

  Array.prototype.forEach.call(document.querySelectorAll("[data-edit-target]"), function (button) {
    button.addEventListener("click", function () {
      if (!ownerAuthenticated) return;
      var id = button.getAttribute("data-edit-target");
      var editing = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", String(editing));
      button.classList.toggle("is-editing", editing);
      var labels = {
        "about-grid": ["Edit about", "Done editing"],
        "skills-grid": ["Edit skills", "Done editing"],
        "projects-grid": ["Edit projects", "Done editing"],
        "achievements-grid": ["Edit achievements", "Done editing"]
      };
      var label = labels[id] || ["Edit", "Done editing"];
      button.innerHTML = '<span aria-hidden="true">' + (editing ? "✓" : "✎") + '</span> ' + (editing ? label[1] : label[0]);
      setEditing(id, editing);
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-add-skill]"), function (button) {
    button.addEventListener("click", function () {
      var skill = window.prompt("Enter a skill or tool:");
      if (!skill || !skill.trim()) return;
      var li = document.createElement("li");
      var label = document.createElement("span");
      label.className = "skill-label";
      label.setAttribute("data-editable", "");
      label.contentEditable = "true";
      label.textContent = skill.trim();
      li.appendChild(label);
      button.previousElementSibling.appendChild(li);
      addRemoveButton(li);
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-add-certificate]"), function (button) {
    button.addEventListener("click", function () {
      var name = window.prompt("Certificate name:");
      if (!name || !name.trim()) return;
      var issuer = window.prompt("Issuing organisation and year:") || "";
      var link = window.prompt("Certificate link (optional):") || "#";
      var li = document.createElement("li");
      li.className = "entry";
      li.innerHTML = '<p class="entry-title ph" data-editable></p><p class="entry-meta ph" data-editable></p><a class="entry-link" target="_blank" rel="noopener">View certificate</a>';
      li.querySelector(".entry-title").textContent = name.trim();
      li.querySelector(".entry-meta").textContent = issuer.trim() || "[Issuing organisation, year]";
      li.querySelector(".entry-link").href = link.trim() || "#";
      li.querySelectorAll("[data-editable]").forEach(function (element) { element.contentEditable = "true"; });
      button.previousElementSibling.appendChild(li);
      addRemoveButton(li);
      addEntryImageControl(li);
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-add-achievement]"), function (button) {
    button.addEventListener("click", function () {
      var title = window.prompt("Achievement:");
      if (!title || !title.trim()) return;
      var where = window.prompt("Where and when:") || "";
      var li = document.createElement("li");
      li.className = "entry";
      li.innerHTML = '<p class="entry-title ph" data-editable></p><p class="entry-meta ph" data-editable></p>';
      li.querySelector(".entry-title").textContent = title.trim();
      li.querySelector(".entry-meta").textContent = where.trim() || "[Where and when]";
      li.querySelectorAll("[data-editable]").forEach(function (element) { element.contentEditable = "true"; });
      button.previousElementSibling.appendChild(li);
      addRemoveButton(li);
      addEntryImageControl(li);
    });
  });

  var projectAddButton = document.querySelector("[data-add-project]");
  if (projectAddButton) {
    projectAddButton.addEventListener("click", function () {
      var title = window.prompt("Project title:");
      if (!title || !title.trim()) return;
      var type = window.prompt("Project category:", "Data analytics") || "Project";
      var description = window.prompt("Project description:") || "[Project description]";
      var codeLink = window.prompt("GitHub or code link:") || "#";
      var demoLink = window.prompt("Live demo link (optional):") || "";

      var article = document.createElement("article");
      article.className = "project";
      article.innerHTML = '<div class="project-visual" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 42h36"/><rect x="10" y="24" width="7" height="14" rx="1.5"/><rect x="21" y="14" width="7" height="24" rx="1.5"/><rect x="32" y="20" width="7" height="18" rx="1.5"/></svg></div><div class="project-body"><p class="project-type" data-editable></p><h3 data-editable></h3><p data-editable></p><ul class="chips chips-small"><li data-editable>[Tech]</li></ul><div class="project-links"><a target="_blank" rel="noopener">Code on GitHub</a></div></div>';
      article.querySelector(".project-type").textContent = type.trim();
      article.querySelector("h3").textContent = title.trim();
      article.querySelector(".project-body > p[data-editable]").textContent = description.trim();
      article.querySelector(".project-links a").href = codeLink.trim() || "#";
      if (demoLink.trim()) {
        var demo = document.createElement("a");
        demo.href = demoLink.trim();
        demo.target = "_blank";
        demo.rel = "noopener";
        demo.textContent = "Live demo";
        article.querySelector(".project-links").appendChild(demo);
      }
      article.querySelectorAll("[data-editable]").forEach(function (element) {
        element.contentEditable = "true";
      });
      projectAddButton.previousElementSibling.appendChild(article);
      addRemoveButton(article);
      addProjectImageControl(article.querySelector(".project-visual"));
    });
  }

  /* ---------- 6. Hero chart ----------
     Draws made-up sensor readings (faint line) and a moving average of them
     (bright line). It is only an illustration and uses no real data. */
  var canvas = document.getElementById("streamCanvas");
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d");
  var POINTS = 90;          // how many readings are visible
  var WINDOW = 9;           // moving-average window
  var STEP_MS = 90;         // time between new readings
  var raw = [];
  var t = 0;
  var width = 0, height = 0;
  var lastStep = 0;
  var running = false;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function nextReading() {
    t += 1;
    var base = 50 + 16 * Math.sin(t / 14) + 7 * Math.sin(t / 5.3);
    var noise = (Math.random() - 0.5) * 16;
    return base + noise;
  }

  function smoothed() {
    return raw.map(function (_, i) {
      var from = Math.max(0, i - WINDOW + 1);
      var slice = raw.slice(from, i + 1);
      return slice.reduce(function (a, b) { return a + b; }, 0) / slice.length;
    });
  }

  function resize() {
    var ratio = window.devicePixelRatio || 1;
    var rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }

  function xAt(i) { return (i / (POINTS - 1)) * width; }
  function yAt(v) {
    var pad = 28;
    return pad + (1 - (v - 20) / 70) * (height - pad * 2); // readings range roughly 20 to 90
  }

  function line(values, color, lineWidth) {
    ctx.beginPath();
    values.forEach(function (v, i) {
      if (i === 0) ctx.moveTo(xAt(i), yAt(v));
      else ctx.lineTo(xAt(i), yAt(v));
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Faint horizontal grid
    ctx.strokeStyle = "rgba(115, 169, 255, 0.10)";
    ctx.lineWidth = 1;
    for (var g = 1; g < 5; g++) {
      var gy = Math.round((height / 5) * g) + 0.5;
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(width, gy); ctx.stroke();
    }

    if (raw.length < 2) return;
    var clean = smoothed();

    // Soft fill under the smoothed line
    var grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "rgba(103, 217, 181, 0.24)");
    grad.addColorStop(1, "rgba(103, 217, 181, 0)");
    ctx.beginPath();
    clean.forEach(function (v, i) {
      if (i === 0) ctx.moveTo(xAt(i), yAt(v)); else ctx.lineTo(xAt(i), yAt(v));
    });
    ctx.lineTo(xAt(clean.length - 1), height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    line(raw, "rgba(96, 120, 114, 0.38)", 1.5);
    line(clean, "#67d9b5", 2.5);

    // Dot on the latest smoothed value
    var last = clean.length - 1;
    ctx.beginPath();
    ctx.arc(xAt(last), yAt(clean[last]), 4.5, 0, Math.PI * 2);
    ctx.fillStyle = "#94ebd2";
    ctx.fill();
  }

  function frame(now) {
    if (!running) return;
    if (now - lastStep >= STEP_MS) {
      lastStep = now;
      raw.push(nextReading());
      if (raw.length > POINTS) raw.shift();
      draw();
    }
    requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduceMotion) return;
    running = true;
    requestAnimationFrame(frame);
  }
  function stop() { running = false; }

  // Fill the chart with starting data so it never looks empty
  for (var i = 0; i < POINTS; i++) raw.push(nextReading());
  resize();
  window.addEventListener("resize", resize);

  // Only animate while the chart is on screen and the tab is visible
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) start(); else stop();
    }).observe(canvas);
  } else {
    start();
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop(); else start();
  });
})();
