(function () {
  var go = function () {
    var phone = "(403) 923-0015";
    var tel = "+14039230015";

    function esc(s) {
      return String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    /* ---- header ---- */
    var header = document.createElement("header");
    header.className = "top";
    var here = document.body.getAttribute("data-page") || "calculator";
    function on(rel) { return here === rel ? ' class="on"' : ""; }
    header.innerHTML =
      '<div class="inner top-inner">' +
      '<a class="brand" href="index.html" aria-label="NetClicks - home">' +
      '<span class="brand-mark">NC</span>' +
      '<span class="brand-name">NetClicks<span>Permit Watch</span></span>' +
      "</a>" +
      '<div class="top-ph">' +
      '<span class="pwhy">Calgary &amp; Airdrie</span>' +
      '<a href="tel:' + tel + '">' + phone + "</a>" +
      "</div>" +
      '<button class="burger" aria-expanded="false" aria-controls="menu" aria-label="Open menu">' +
      "<span></span><span></span><span></span>" +
      "</button>" +
      "</div>";

    var menu = document.createElement("div");
    menu.className = "menu";
    menu.id = "menu";
    menu.setAttribute("aria-hidden", "true");
    menu.innerHTML =
      '<div class="menu-inner">' +
      '<div class="menu-top">' +
      '<a class="brand" href="index.html" aria-label="home">' +
      '<span class="brand-mark">NC</span>' +
      '<span class="brand-name">NetClicks<span>Permit Watch</span></span>' +
      "</a>" +
      '<button class="menu-x" aria-label="Close menu">&times;</button>' +
      "</div>" +
      '<nav class="menu-groups">' +
      '<div class="mgroup"><h4>Get started</h4>' +
      "<a href='index.html'" + on("home") + ">Permit Watch dashboard</a>" +
      "<a href='calculator.html'" + on("calculator") + ">Permit Lead Calculator</a>" +
      "</div>" +
      '<div class="mgroup"><h4>For builders</h4>' +
      "<a href='https://netclicks.ca/apply' target='_blank' rel='noopener'>Apply for Permit Watch</a>" +
      "<a href='https://netclicks.ca/services' target='_blank' rel='noopener'>All services</a>" +
      "</div>" +
      '<div class="mgroup"><h4>Learn</h4>' +
      "<a href='https://netclicks.ca/blog' target='_blank' rel='noopener'>Blog</a>" +
      "<a href='https://netclicks.ca/case-studies' target='_blank' rel='noopener'>Case studies</a>" +
      "</div>" +
      "</nav>" +
      '<div class="menu-cta">' +
      '<a class="btn btn-cta" style="width:100%;text-align:center" href="https://netclicks.ca/apply" target="_blank" rel="noopener">Get Permit Watch</a>' +
      '<p class="menu-note">NetClicks by Ari &middot; Calgary permits, delivered.</p>' +
      "</div>" +
      "</div>";

    /* ---- footer ---- */
    var footer = document.createElement("footer");
    footer.innerHTML =
      '<div class="inner">' +
      '<div class="foot-grid">' +
      '<div class="foot-brand">' +
      '<span class="brand-name">NetClicks<span>Permit Watch</span></span>' +
      '<p>We turn city permit data into weekly postcard campaigns for builders. First dibs on homeowner leads, every Saturday.</p>' +
      '<span class="foot-loc">Built by NetClicks by Ari</span>' +
      "</div>" +
      '<div> <h4>Product</h4><nav class="links foot-links">' +
      "<a href='index.html'>Permit Watch dashboard</a>" +
      "<a href='calculator.html'>Permit Lead Calculator</a>" +
      "<a href='https://netclicks.ca/apply' target='_blank' rel='noopener'>Apply for Permit Watch</a>" +
      "</nav></div>" +
      '<div class="foot-contact"> <h4>Contact</h4>' +
      '<a class="foot-phone" href="tel:' + tel + '">' + phone + "</a>" +
      '<p style="margin-top:.6rem;font-size:.92rem;color:#9aa0a9">' +
      'Email: <a href="mailto:ari@netclicks.ca">ari@netclicks.ca</a><br>' +
      'Calgary, AB &middot; Serving builders across Alberta' +
      "</p>" +
      "</div>" +
      "</div>" +
      '<div class="copy">&copy; <span class="yr">2026</span> NetClicks by Ari &middot; Permit Watch &middot; Calgary permits, delivered.</div>' +
      "</div>";

    document.body.insertBefore(header, document.body.firstChild);
    document.body.appendChild(menu);
    document.body.appendChild(footer);

    /* ---- burger / menu ---- */
    var btn = header.querySelector(".burger");
    var mm = menu;
    var closeBtn = menu.querySelector(".menu-x");
    function openM() {
      mm.classList.add("open");
      mm.setAttribute("aria-hidden", "false");
      btn.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      document.body.classList.add("menu-open");
    }
    function closeM() {
      mm.classList.remove("open");
      mm.setAttribute("aria-hidden", "true");
      btn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      document.body.classList.remove("menu-open");
    }
    btn.addEventListener("click", openM);
    closeBtn.addEventListener("click", closeM);
    mm.addEventListener("click", function (e) {
      if (e.target === mm) closeM();
    });
    mm.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeM);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeM();
    });

    /* ---- top shadow on scroll ---- */
    function onScroll() {
      header.classList.toggle("scrolled", window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    /* ---- fade reveal ---- */
    function reveal(els) {
      els.forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight - 60) {
          el.classList.add("in");
        }
      });
    }
    var fades = document.querySelectorAll(".fade");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              en.target.classList.add("in");
              io.unobserve(en.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      fades.forEach(function (el) { io.observe(el); });
    } else {
      fades.forEach(function (el) { el.classList.add("in"); });
    }

    /* ---- Calculator logic ---- */
    var API = "https://data.calgary.ca/resource/c2es-76ed.json";
    var BIZ = /\b(LTD|INC|CORP|LP|ULC|HOMES|GROUP|CONSTRUCTION|BUILD|DEVELOP|PARTNERSHIP|LIMITED|COMPANY|RENOVAT|DESIGN|CONTRACT|PROPERT|ROOFING|ELECTRIC|PLUMB|MECHANICAL|SOLAR|\d{6,})/i;

    var $ = function (id) { return document.getElementById(id); };
    var money = function (n) {
      if (n >= 1e6) return "$" + (n / 1e6).toFixed(1) + "M";
      if (n >= 1e3) return "$" + Math.round(n / 1e3) + "K";
      return "$" + Math.round(n);
    };
    var tidy = function (s) { return (s || "").replace(/^\d+\s*-\s*/, ""); };
    var fuzz = function (v) { return Math.round(parseFloat(v) * 100) / 100; };

    var RESI = /Residential Improvement|Single Family|Semi-Detached|Rowhouse|Townhouse|Secondary Suite|Detached Garage|Duplex/i;
    var MULTI = /Multi-Family|Multi Residential|Multi Family|Apartment|Rowhouse|Townhouse|Semi-Detached/i;
    var COMM = /Commercial|Industrial|Institutional|Assembly|Office|Retail|Restaurant|Warehouse|Hotel|Church|School/i;

    var cls = function (r) {
      var t = r.permittype || "", c = r.permitclass || "", code = parseInt(c, 10) || 0;
      if (/Commercial \/ Multi Family/i.test(t)) {
        if (/Townhouse|Rowhouse|\bThs\b|\bRhs\b/i.test(c) || (code >= 1600 && code < 1800)) return "townhome";
        if (/Apartment|\bApt\b|Semi Detached \(2 Unit\)|Senior Citizen|Multi/i.test(c) || (code >= 1400 && code < 1600) || code === 5302) return "multifamily";
        return "commercial";
      }
      return "residential";
    };

    var isOpen = function (r) { return !r.contractorname; };
    var who = function (r) { return !r.applicantname ? "" : BIZ.test(r.applicantname) ? "Via designer" : "Homeowner"; };
    var isHome = isOpen;
    var cost = function (r) { return parseFloat(r.estprojectcost || 0); };

    var ALL = [];
    var loading = false;

    var areaSelect = $("areaSelect");
    var tradeSelect = $("tradeSelect");
    var runCalc = $("runCalc");
    var results = $("results");
    var resultsSummary = $("resultsSummary");
    var statsGrid = $("statsGrid");
    var missedNumber = $("missedNumber");
    var postcardTrigger = $("postcardTrigger");
    var postcardPreview = $("postcardPreview");
    var showPostcard = $("showPostcard");
    var heroCta = $("heroCta");

    /* ---- URL params ---- */
    function readParams() {
      var params = new URLSearchParams(location.search);
      var area = params.get("area");
      var trade = params.get("trade");
      if (area) areaSelect.value = area;
      if (trade) tradeSelect.value = trade;
      updateRunButton();
    }
    function writeParams() {
      var params = new URLSearchParams();
      if (areaSelect.value) params.set("area", areaSelect.value);
      if (tradeSelect.value) params.set("trade", tradeSelect.value);
      var newUrl = location.pathname + (params.toString() ? "?" + params.toString() : "") + location.hash;
      history.replaceState(null, "", newUrl);
    }

    function updateRunButton() {
      runCalc.disabled = !(areaSelect.value && tradeSelect.value);
    }

    function onSelectChange() { updateRunButton(); writeParams(); }
    areaSelect.addEventListener("change", onSelectChange);
    areaSelect.addEventListener("input", onSelectChange);
    tradeSelect.addEventListener("change", onSelectChange);
    tradeSelect.addEventListener("input", onSelectChange);
    // Fallback: check button state periodically
    setInterval(updateRunButton, 500);

    runCalc.addEventListener("click", function () {
      if (runCalc.disabled) return;
      runCalc.textContent = "Calculating…";
      runCalc.disabled = true;
      calculate();
    });

    showPostcard.addEventListener("click", function () {
      renderPostcard();
    });

    /* ---- Data loading ---- */
    async function loadData() {
      if (ALL.length) return ALL;
      loading = true;
      var since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
      var q = API + "?$limit=10000&$order=applieddate DESC&$where=applieddate>'" + since + "'";
      try {
        var resp = await fetch(encodeURI(q));
        ALL = await resp.json();
        console.log("Loaded " + ALL.length + " permits from last 30 days");
      } catch (e) {
        console.error("Failed to load permit data", e);
        ALL = [];
      }
      loading = false;
      return ALL;
    }

    /* ---- Categorization ---- */
    function categorizePermit(r) {
      var permitclass = r.permitclass || "";
      var workclass = r.workclass || "";
      var permittype = r.permittype || "";

      // Infill: new single family house
      if (workclass === "New" && /Single Family/.test(permitclass)) return "infill";

      // Townhome: rowhouse/townhouse
      if (/Rowhouse|Townhouse|\bRhs\b|\bThs\b/i.test(permitclass)) return "townhome";

      // Multi-family: apartment, multi-family
      if (/Apartment|Multi-Family|Multi Family|Multi Residential/i.test(permitclass) || /Multi-Family|Multi Family/i.test(permittype)) return "multifamily";

      // Reno: alteration/addition on residential
      if ((workclass === "Alteration" || workclass === "Addition") && /Residential|Single Family|Two Family|Secondary Suite/.test(permittype)) return "reno";
      if ((workclass === "Alteration" || workclass === "Addition") && /Single Family|Two Family|Secondary Suite|Basement|Deck|Garage|Improvement/.test(permitclass)) return "reno";

      return "other";
    }

    function tradeMatches(r, trade) {
      var permitclass = r.permitclass || "";
      var workclass = r.workclass || "";
      var permittype = r.permittype || "";
      var desc = (r.description || "").toLowerCase();

      switch (trade) {
        case "framing":
          return workclass === "New" || /Addition|Deck|Garage|Garage Dwelling/.test(permitclass);
        case "electrical":
          return true; // Every permit needs electrical
        case "plumbing":
          return /Basement|Suite|Bathroom|Kitchen|Plumbing/.test(permitclass) || /plumb/.test(desc);
        case "hvac":
          return /Basement|Suite|Furnace|HVAC/.test(permitclass) || /hvac|furnace/.test(desc);
        case "insulation":
          return workclass === "New" || workclass === "Addition" || /Basement|Suite/.test(permitclass);
        case "drywall":
          return workclass === "New" || workclass === "Alteration" || workclass === "Addition";
        case "concrete":
          return workclass === "New" || /Foundation|Basement|Garage|Deck/.test(permitclass);
        case "roofing":
          return /Roof|Shingle/.test(permitclass) || /roof/.test(desc);
        case "excavation":
          return workclass === "New" || /Demolition|Excavat/.test(permitclass) || /excavat/.test(desc);
        case "general":
          return true; // GC oversees everything
        default:
          return true;
      }
    }

    function areaMatches(r, area) {
      if (!area) return true;

      var community = r.communityname || "";
      var addr = (r.originaladdress || "").toUpperCase();

      if (area === "calgary-nw") return addr.endsWith(" NW") || addr.includes(" NW ");
      if (area === "calgary-ne") return addr.endsWith(" NE") || addr.includes(" NE ");
      if (area === "calgary-sw") return addr.endsWith(" SW") || addr.includes(" SW ");
      if (area === "calgary-se") return addr.endsWith(" SE") || addr.includes(" SE ");

      if (area.startsWith("calgary-")) {
        var commName = area.replace("calgary-", "");
        return community.toUpperCase() === commName;
      }

      if (area === "airdrie") {
        // Airdrie addresses would need separate data source
        // For now, return false since we only have Calgary data
        return false;
      }

      return false;
    }

    /* ---- Calculation ---- */
    async function calculate() {
      await loadData();

      var area = areaSelect.value;
      var trade = tradeSelect.value;

      if (!area || !trade) return;

      var filtered = ALL.filter(function (r) {
        return areaMatches(r, area) && tradeMatches(r, trade);
      });

      // Count by category
      var counts = { infill: 0, townhome: 0, multifamily: 0, reno: 0, other: 0 };
      var noContractor = { infill: 0, townhome: 0, multifamily: 0, reno: 0, other: 0 };
      var totalValue = { infill: 0, townhome: 0, multifamily: 0, reno: 0, other: 0 };

      filtered.forEach(function (r) {
        var cat = categorizePermit(r);
        counts[cat]++;
        var c = cost(r);
        if (c > 0) totalValue[cat] += c;
        if (isHome(r)) noContractor[cat]++;
      });

      var totalPermits = filtered.length;
      var totalLeads = noContractor.infill + noContractor.townhome + noContractor.multifamily + noContractor.reno;
      var missed = totalPermits - totalLeads;

      renderResults(area, trade, counts, noContractor, totalValue, totalPermits, totalLeads, missed);
    }

    function renderResults(area, trade, counts, noContractor, totalValue, totalPermits, totalLeads, missed) {
      results.hidden = false;
      heroCta.hidden = false;

      // Summary text
      var areaLabel = getAreaLabel(area);
      var tradeLabel = getTradeLabel(trade);
      resultsSummary.textContent = "Showing " + totalPermits.toLocaleString() + " permits in " + areaLabel + " for " + tradeLabel + " — last 30 days. " + totalLeads.toLocaleString() + " have no contractor listed.";

      // Stats grid
      statsGrid.innerHTML = "";
      var categories = [
        { key: "infill", label: "Infill", icon: "🏠" },
        { key: "townhome", label: "Townhomes", icon: "🏘️" },
        { key: "multifamily", label: "Multi-family", icon: "🏢" },
        { key: "reno", label: "Renovations", icon: "🔨" }
      ];

      categories.forEach(function (cat) {
        var count = counts[cat.key] || 0;
        var leads = noContractor[cat.key] || 0;
        var value = totalValue[cat.key] || 0;
        var div = document.createElement("div");
        div.className = "stat " + cat.key;
        div.innerHTML =
          '<b>' + count.toLocaleString() + '</b>' +
          '<span>' + cat.label + ' permits</span>' +
          (leads > 0 ? '<span style="margin-top:.5rem;font-size:.75rem;color:var(--ok);font-weight:500">' + leads.toLocaleString() + ' homeowner leads</span>' : '') +
          (value > 0 ? '<span style="margin-top:.25rem;font-size:.75rem;color:var(--dim)">' + money(value) + ' total value</span>' : '');
        statsGrid.appendChild(div);
      });

      // Missed number
      missedNumber.textContent = missed.toLocaleString();

      // Show postcard trigger
      postcardTrigger.hidden = false;
      postcardPreview.hidden = true;

      // Scroll to results
      results.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function getAreaLabel(val) {
      var opt = areaSelect.querySelector('option[value="' + esc(val) + '"]');
      return opt ? opt.textContent : val;
    }
    function getTradeLabel(val) {
      var opt = tradeSelect.querySelector('option[value="' + esc(val) + '"]');
      return opt ? opt.textContent : val;
    }

    function renderPostcard() {
      var area = areaSelect.value;
      var trade = tradeSelect.value;
      var areaLabel = getAreaLabel(area);
      var tradeLabel = getTradeLabel(trade);

      var code = "PW-" + Math.random().toString(36).substr(2, 6).toUpperCase();
      var link = "https://ari-builds.github.io/permit-watch-demo/#" + encodeURIComponent(code);
      var qrUrl = "https://api.qrserver.com/v1/create-qr-code/?size=124x124&data=" + encodeURIComponent(link);

      var html =
        '<div class="pcwrap">' +
        '<div class="pc dark">' +
        '<div class="eyeb">A note from your builder · ' + esc(areaLabel) + '</div>' +
        '<h3>Hi neighbour, I saw your permit come through.</h3>' +
        '<p>I specialize in ' + esc(tradeLabel.toLowerCase()) + ' work across ' + esc(areaLabel) + '. If you haven\'t picked a ' + esc(tradeLabel.toLowerCase()) + ' contractor yet, I\'d be happy to grab a coffee and walk through the plans with you.</p>' +
        '<div class="foot"><b>Your Builder</b>' + phone + '</div>' +
        '<div class="qrb"><img alt="QR" width="62" height="62" src="' + qrUrl + '" onerror="this.style.display=\'none\'"></div>' +
        '</div>' +
        '<div class="pc light">' +
        '<div class="msg"><b>A quick hello</b>' +
        'Building permits in Calgary are public, which is how your project crossed my desk. I handle ' + esc(tradeLabel.toLowerCase()) + ' for ' + esc(tradeLabel === "General Contractor" ? "full builds" : tradeLabel + " projects") + ' start to finish with clear pricing and no markup on materials.' +
        '<br><br>No pressure at all. Scan the code to see some of my work, or just give me a call. Already have a ' + esc(tradeLabel.toLowerCase()) + ' contractor? Pass this to a neighbour who might need one.' +
        '<br><br>Your Builder' +
        '</div>' +
        '<div class="stamp">postage</div>' +
        '<div class="addr">' +
        '<span><b>Homeowner</b></span>' +
        '<span>' + esc(areaLabel) + '</span>' +
        '<i></i><i></i><i></i>' +
        '<span style="margin-top:6px;font-size:9px">Permit ' + code + ' · ' + new Date().toLocaleDateString() + '</span>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '<p class="note" style="margin-top:12px">Addresses stay masked until the Client Acquisition agreement is signed. This is what the postcard looks like — your logo, your phone, your message.</p>';

      postcardPreview.innerHTML = html;
      postcardPreview.hidden = false;
      postcardPreview.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    /* ---- Init ---- */
    readParams();
    updateRunButton();

    // Auto-run if both params present
    if (areaSelect.value && tradeSelect.value) {
      runCalc.click();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", go);
  } else {
    go();
  }
})();