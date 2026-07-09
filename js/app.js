(function () {
  "use strict";

  var STORAGE_KEY = "iro_reports";
  var ADMIN_USER = "admin";
  var ADMIN_PASS = "iro2026";

  // ---------- storage helpers ----------
  function loadReports() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }
  function saveReports(reports) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  }
  function genRef() {
    var chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    var s = "";
    for (var i = 0; i < 5; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return "IRO-" + s;
  }
  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  // ---------- routing ----------
  var views = document.querySelectorAll(".view");
  var navLinks = document.querySelectorAll("[data-nav]");

  function isLoggedIn() {
    return sessionStorage.getItem("iro_admin") === "1";
  }

  function showView(id) {
    if (id === "dashboard" && !isLoggedIn()) id = "admin";
    if (id === "admin" && isLoggedIn()) id = "dashboard";

    views.forEach(function (v) {
      v.classList.toggle("hidden", v.id !== id);
    });
    navLinks.forEach(function (l) {
      var target = l.dataset.nav === "admin" ? (isLoggedIn() ? "dashboard" : "admin") : l.dataset.nav;
      l.classList.toggle("active", l.dataset.nav === id || target === id);
    });
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });

    if (id === "home") renderHomeStats();
    if (id === "dashboard") renderDashboard();
  }

  function route() {
    var hash = (window.location.hash || "#home").replace("#", "");
    var valid = ["home", "report", "track", "admin", "dashboard"];
    showView(valid.indexOf(hash) >= 0 ? hash : "home");
  }
  window.addEventListener("hashchange", route);

  // ---------- home stats ----------
  function renderHomeStats() {
    var reports = loadReports();
    document.getElementById("stat-total").textContent = reports.length;
    document.getElementById("stat-review").textContent = reports.filter(function (r) { return r.status === "Under review"; }).length;
    document.getElementById("stat-resolved").textContent = reports.filter(function (r) { return r.status === "Resolved"; }).length;
  }

  // ---------- report form ----------
  var reportForm = document.getElementById("report-form");
  var anonCheckbox = reportForm.querySelector('[name="anonymous"]');
  var contactWrap = document.getElementById("contact-field-wrap");

  function syncContactVisibility() {
    contactWrap.classList.toggle("hidden", anonCheckbox.checked);
  }
  anonCheckbox.addEventListener("change", syncContactVisibility);
  syncContactVisibility();

  reportForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var fd = new FormData(reportForm);
    var reporterType = fd.get("reporterType");
    var description = (fd.get("description") || "").trim();
    var category = fd.get("category");
    if (!reporterType || !category || description.length < 10) {
      reportForm.reportValidity();
      return;
    }
    var anonymous = !!fd.get("anonymous");
    var report = {
      ref: genRef(),
      reporterType: reporterType,
      community: fd.get("community"),
      category: category,
      description: escapeHtml(description),
      anonymous: anonymous,
      contact: anonymous ? "" : escapeHtml((fd.get("contact") || "").trim()),
      status: "Submitted",
      createdAt: new Date().toISOString(),
    };
    var reports = loadReports();
    reports.unshift(report);
    saveReports(reports);

    reportForm.classList.add("hidden");
    var successCard = document.getElementById("report-success");
    successCard.classList.remove("hidden");
    document.getElementById("ref-number-display").textContent = report.ref;
  });

  // ---------- track ----------
  var trackForm = document.getElementById("track-form");
  var trackResult = document.getElementById("track-result");

  trackForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var ref = new FormData(trackForm).get("ref").trim().toUpperCase();
    var reports = loadReports();
    var found = reports.find(function (r) { return r.ref.toUpperCase() === ref; });
    trackResult.classList.remove("hidden");
    if (!found) {
      trackResult.innerHTML =
        '<div class="result-card"><p>No report found with reference <strong>' + escapeHtml(ref) + "</strong>. Double-check the number and try again.</p></div>";
      return;
    }
    var statusClass = "status-" + found.status.replace(/\s+/g, "-");
    trackResult.innerHTML =
      '<div class="result-card">' +
      "<p class=\"muted\">Reference " + escapeHtml(found.ref) + "</p>" +
      "<p><span class=\"status-badge " + statusClass + "\">" + escapeHtml(found.status) + "</span></p>" +
      "<p><strong>Category:</strong> " + escapeHtml(found.category) + "</p>" +
      "<p><strong>Filed:</strong> " + new Date(found.createdAt).toLocaleString() + "</p>" +
      "</div>";
  });

  // ---------- admin login ----------
  var loginForm = document.getElementById("login-form");
  var loginError = document.getElementById("login-error");

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var fd = new FormData(loginForm);
    if (fd.get("username") === ADMIN_USER && fd.get("password") === ADMIN_PASS) {
      sessionStorage.setItem("iro_admin", "1");
      loginError.classList.add("hidden");
      loginForm.reset();
      window.location.hash = "#dashboard";
      route();
    } else {
      loginError.classList.remove("hidden");
    }
  });

  document.getElementById("logout-btn").addEventListener("click", function () {
    sessionStorage.removeItem("iro_admin");
    window.location.hash = "#home";
    route();
  });

  // ---------- dashboard ----------
  var STATUS_OPTIONS = ["Submitted", "Under review", "Resolved"];
  var filterStatus = document.getElementById("filter-status");
  var filterCategory = document.getElementById("filter-category");

  function populateCategoryFilter(reports) {
    var cats = Array.from(new Set(reports.map(function (r) { return r.category; }))).sort();
    var current = filterCategory.value;
    filterCategory.innerHTML = '<option value="">All</option>' +
      cats.map(function (c) { return '<option' + (c === current ? " selected" : "") + ">" + escapeHtml(c) + "</option>"; }).join("");
  }

  function renderDashboard() {
    var reports = loadReports();
    document.getElementById("dash-total").textContent = reports.length;
    document.getElementById("dash-submitted").textContent = reports.filter(function (r) { return r.status === "Submitted"; }).length;
    document.getElementById("dash-review").textContent = reports.filter(function (r) { return r.status === "Under review"; }).length;
    document.getElementById("dash-resolved").textContent = reports.filter(function (r) { return r.status === "Resolved"; }).length;

    populateCategoryFilter(reports);

    var sFilter = filterStatus.value;
    var cFilter = filterCategory.value;
    var filtered = reports.filter(function (r) {
      return (!sFilter || r.status === sFilter) && (!cFilter || r.category === cFilter);
    });

    var tbody = document.getElementById("reports-tbody");
    var emptyState = document.getElementById("empty-state");

    if (!filtered.length) {
      tbody.innerHTML = "";
      emptyState.classList.remove("hidden");
      return;
    }
    emptyState.classList.add("hidden");

    tbody.innerHTML = filtered.map(function (r) {
      var reporter = r.reporterType + (r.anonymous ? " (anonymous)" : r.contact ? " — " + r.contact : "");
      var options = STATUS_OPTIONS.map(function (s) {
        return '<option value="' + s + '"' + (s === r.status ? " selected" : "") + ">" + s + "</option>";
      }).join("");
      return (
        "<tr>" +
        "<td><strong>" + escapeHtml(r.ref) + "</strong></td>" +
        "<td>" + escapeHtml(reporter) + "</td>" +
        "<td>" + escapeHtml(r.community || "—") + "</td>" +
        "<td>" + escapeHtml(r.category) + "</td>" +
        "<td>" + escapeHtml(r.description) + "</td>" +
        '<td><select class="status-select" data-ref="' + escapeHtml(r.ref) + '">' + options + "</select></td>" +
        "<td>" + new Date(r.createdAt).toLocaleDateString() + "</td>" +
        "</tr>"
      );
    }).join("");

    tbody.querySelectorAll(".status-select").forEach(function (sel) {
      sel.addEventListener("change", function () {
        var all = loadReports();
        var target = all.find(function (r) { return r.ref === sel.dataset.ref; });
        if (target) {
          target.status = sel.value;
          saveReports(all);
          renderDashboard();
        }
      });
    });
  }

  filterStatus.addEventListener("change", renderDashboard);
  filterCategory.addEventListener("change", renderDashboard);

  // ---------- init ----------
  route();
})();
