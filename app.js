/* The Cake Hub Home Bakery - occasion brief + separate flavour route, local-only */
(function () {
  "use strict";

  var form = document.getElementById("order-form");
  if (!form) return;

  var occasionDate = document.getElementById("occasion-date");
  var occasionDateError = document.getElementById("occasion-date-error");
  var servings = document.getElementById("servings");
  var servingsError = document.getElementById("servings-error");
  var flavourSelect = document.getElementById("flavour-select");
  var designRef = document.getElementById("design-ref");
  var occasionNote = document.getElementById("occasion-note");

  var flavourDate = document.getElementById("flavour-date");
  var flavourDateError = document.getElementById("flavour-date-error");
  var flavourError = document.getElementById("flavour-error");
  var flavourQuestion = document.getElementById("flavour-question");
  var occasionField = document.getElementById("occasion-field");

  var summaryNote = document.querySelector("[data-summary-note]");
  var summaryCard = document.querySelector(".summary");
  var submitButton = form.querySelector('button[type="submit"]');
  var fallbackNote = document.querySelector("[data-js-fallback]");
  var resetButton = document.querySelector("[data-reset]");

  var summary = {
    route: document.querySelector('[data-summary="route"]'),
    occasion: document.querySelector('[data-summary="occasion"]'),
    date: document.querySelector('[data-summary="date"]'),
    servings: document.querySelector('[data-summary="servings"]'),
    flavour: document.querySelector('[data-summary="flavour"]'),
    detail: document.querySelector('[data-summary="detail"]')
  };

  var today = startOfDay(new Date());
  var maxDate = new Date(today.getFullYear() + 2, today.getMonth(), today.getDate());
  [occasionDate, flavourDate].forEach(function (input) {
    input.min = toISODate(today);
    input.max = toISODate(maxDate);
  });

  document.querySelectorAll(".error").forEach(function (node) {
    node.setAttribute("role", "alert");
  });

  function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function toISODate(date) {
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  }

  function parseISODate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    var parts = value.split("-").map(Number);
    var date = new Date(parts[0], parts[1] - 1, parts[2]);
    if (date.getFullYear() !== parts[0] || date.getMonth() !== parts[1] - 1 || date.getDate() !== parts[2]) return null;
    return startOfDay(date);
  }

  function formatDate(date) {
    var weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return weekdays[date.getDay()] + ", " + date.getDate() + " " + months[date.getMonth()] + " " + date.getFullYear();
  }

  function routeValue() {
    var checked = form.querySelector('input[name="route"]:checked');
    return checked ? checked.value : "Occasion brief";
  }

  function occasionValue() {
    var checked = form.querySelector('input[name="occasion"]:checked');
    return checked ? checked.value : "Celebration";
  }

  function askedFlavour() {
    var checked = form.querySelector('input[name="flavourAsk"]:checked');
    return checked ? checked.value : "";
  }

  function activeDateInput() {
    return routeValue() === "Flavour question" ? flavourDate : occasionDate;
  }

  function activeDateError() {
    return routeValue() === "Flavour question" ? flavourDateError : occasionDateError;
  }

  function setError(input, node, message) {
    if (message) {
      node.textContent = message;
      node.hidden = false;
      if (input) input.setAttribute("aria-invalid", "true");
    } else {
      node.textContent = "";
      node.hidden = true;
      if (input) input.removeAttribute("aria-invalid");
    }
  }

  function validateDate(input, errorNode, report) {
    if (!input.value) {
      if (report) setError(input, errorNode, "");
      return true;
    }
    var parsed = parseISODate(input.value);
    var message = "";
    if (!parsed) message = "Enter a valid calendar date.";
    else if (parsed < today) message = "Choose today or a later date.";
    else if (parsed > maxDate) message = "Choose a date within the next two years.";
    if (report || message) setError(input, errorNode, message);
    return !message;
  }

  function validateServings(report) {
    var raw = servings.value.trim();
    var number = Number(raw);
    var message = "";
    if (!raw) message = "Add an approximate serving count.";
    else if (!Number.isFinite(number) || !Number.isInteger(number)) message = "Use a whole number, for example 20.";
    else if (number < 1) message = "Enter at least 1 serving.";
    else if (number > 500) message = "This preview supports up to 500 servings.";
    if (report || message) setError(servings, servingsError, message);
    return !message;
  }

  function validateFlavour(report) {
    var ok = Boolean(askedFlavour());
    if (report || !ok) {
      flavourError.hidden = ok;
      flavourError.textContent = ok ? "" : "Choose a flavour, or pick Not sure yet.";
    }
    return ok;
  }

  function applyRoute(route) {
    var occasionActive = route === "Occasion brief";
    occasionField.hidden = !occasionActive;
    occasionField.querySelectorAll("input").forEach(function (input) {
      input.disabled = !occasionActive;
    });

    form.querySelectorAll("[data-route-panel]").forEach(function (panel) {
      var active = panel.getAttribute("data-route-panel") === route;
      panel.hidden = !active;
      panel.querySelectorAll("input, select, textarea").forEach(function (input) {
        input.disabled = !active;
      });
    });

    submitButton.textContent = route === "Flavour question" ? "Preview flavour question" : "Preview cake brief";
    setError(servings, servingsError, "");
    setError(occasionDate, occasionDateError, "");
    setError(flavourDate, flavourDateError, "");
    setError(null, flavourError, "");
    updateSummary();
  }

  function updateSummary() {
    var route = routeValue();
    summary.route.textContent = route;
    if (route === "Flavour question") {
      summary.occasion.textContent = "Not asked";
      summary.occasion.classList.add("is-empty");
    } else {
      summary.occasion.textContent = occasionValue();
      summary.occasion.classList.remove("is-empty");
    }

    var dateInput = activeDateInput();
    var parsed = parseISODate(dateInput.value);
    if (parsed && parsed >= today && parsed <= maxDate) {
      summary.date.textContent = formatDate(parsed);
      summary.date.classList.remove("is-empty");
    } else {
      summary.date.textContent = "Not given";
      summary.date.classList.add("is-empty");
    }

    if (route === "Flavour question") {
      summary.servings.textContent = "Not asked";
      summary.servings.classList.add("is-empty");

      var flavour = askedFlavour();
      summary.flavour.textContent = flavour || "Not chosen";
      summary.flavour.classList.toggle("is-empty", !flavour);

      var question = flavourQuestion.value.trim();
      summary.detail.textContent = question || "No question text";
      summary.detail.classList.toggle("is-empty", !question);
    } else {
      var count = servings.value.trim();
      summary.servings.textContent = count ? count + (count === "1" ? " serving" : " servings") : "Not entered";
      summary.servings.classList.toggle("is-empty", !count);

      summary.flavour.textContent = flavourSelect.value || "Open";
      summary.flavour.classList.toggle("is-empty", !flavourSelect.value);

      var detail = designRef.value.trim() || occasionNote.value.trim();
      summary.detail.textContent = detail || "Nothing added";
      summary.detail.classList.toggle("is-empty", !detail);
    }
  }

  form.querySelectorAll('input[name="route"]').forEach(function (radio) {
    radio.addEventListener("change", function () {
      applyRoute(radio.value);
      summaryNote.textContent = radio.value === "Flavour question"
        ? "Short route: a flavour and an optional date are enough."
        : "Fill the brief and choose “Preview cake brief”.";
      summaryCard.removeAttribute("data-state");
    });
  });

  form.querySelectorAll('input[name="occasion"]').forEach(function (radio) {
    radio.addEventListener("change", updateSummary);
  });

  form.querySelectorAll('input[name="flavourAsk"]').forEach(function (radio) {
    radio.addEventListener("change", function () {
      setError(null, flavourError, "");
      updateSummary();
    });
  });

  [occasionDate, flavourDate].forEach(function (input) {
    input.addEventListener("input", function () {
      validateDate(input, input === occasionDate ? occasionDateError : flavourDateError, true);
      updateSummary();
    });
  });

  servings.addEventListener("input", function () {
    validateServings(false);
    updateSummary();
  });

  [flavourSelect, designRef, occasionNote, flavourQuestion].forEach(function (input) {
    input.addEventListener("input", updateSummary);
    input.addEventListener("change", updateSummary);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var route = routeValue();

    if (route === "Flavour question") {
      var flavourOK = validateFlavour(true);
      var flavourDateOK = validateDate(flavourDate, flavourDateError, true);
      if (!flavourOK) {
        var firstFlavour = form.querySelector('input[name="flavourAsk"]');
        if (firstFlavour) firstFlavour.focus();
        return;
      }
      if (!flavourDateOK) {
        flavourDate.focus();
        return;
      }
      summaryNote.textContent = "Sample flavour question prepared locally. Nothing was sent or ordered. The baker confirms flavours and timing directly.";
    } else {
      var servingsOK = validateServings(true);
      var occasionDateOK = validateDate(occasionDate, occasionDateError, true);
      if (!servingsOK) {
        servings.focus();
        return;
      }
      if (!occasionDateOK) {
        occasionDate.focus();
        return;
      }
      summaryNote.textContent = "Sample cake brief prepared locally. Nothing was ordered or charged. The baker confirms flavours and timing directly.";
    }

    updateSummary();
    summaryCard.setAttribute("data-state", "complete");
  });

  if (resetButton) {
    resetButton.addEventListener("click", function () {
      form.reset();
      applyRoute("Occasion brief");
      summaryNote.textContent = "Fill the brief and choose “Preview cake brief”.";
      summaryCard.removeAttribute("data-state");
      document.getElementById("occ-birthday").focus();
    });
  }

  applyRoute("Occasion brief");

  submitButton.disabled = false;
  if (fallbackNote) fallbackNote.hidden = true;
})();
