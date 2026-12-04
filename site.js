/* Investonium – lädt TradingView-Widgets erst nach Einwilligung */
(function () {
  var KEY = "investonium_tradingview_ok";

  function hasConsent() {
    try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  }
  function setConsent(on) {
    try {
      if (on) { localStorage.setItem(KEY, "1"); } else { localStorage.removeItem(KEY); }
    } catch (e) { /* Speicher nicht verfügbar */ }
  }

  var BASE = "https://s3.tradingview.com/external-embedding/";

  var WIDGETS = {
    /* Kursleiste ganz oben */
    ticker: {
      src: BASE + "embed-widget-ticker-tape.js",
      options: {
        symbols: [
          { proName: "FOREXCOM:SPXUSD", title: "S&P 500" },
          { proName: "FOREXCOM:NSXUSD", title: "Nasdaq 100" },
          { proName: "FOREXCOM:DJI", title: "Dow Jones" },
          { proName: "XETR:DAX", title: "DAX" },
          { proName: "TVC:US10Y", title: "US 10J-Rendite" },
          { proName: "TVC:VIX", title: "VIX" },
          { proName: "TVC:GOLD", title: "Gold" },
          { proName: "BITSTAMP:BTCUSD", title: "Bitcoin" },
          { proName: "FX_IDC:EURUSD", title: "EUR/USD" }
        ],
        showSymbolLogo: false,
        isTransparent: false,
        displayMode: "adaptive",
        colorTheme: "light",
        locale: "de_DE"
      }
    },
    /* Reiter-Widget in der linken Spalte */
    markets: {
      src: BASE + "embed-widget-market-overview.js",
      height: 520,
      options: {
        colorTheme: "light",
        dateRange: "12M",
        showChart: false,
        locale: "de_DE",
        width: "100%",
        height: "520",
        isTransparent: false,
        showSymbolLogo: false,
        showFloatingTooltip: false,
        tabs: [
          {
            title: "Indizes",
            originalTitle: "Indices",
            symbols: [
              { s: "FOREXCOM:SPXUSD", d: "S&P 500" },
              { s: "FOREXCOM:NSXUSD", d: "Nasdaq 100" },
              { s: "FOREXCOM:DJI", d: "Dow Jones" },
              { s: "XETR:DAX", d: "DAX" },
              { s: "INDEX:NKY", d: "Nikkei 225" }
            ]
          },
          {
            title: "Rohstoffe",
            originalTitle: "Commodities",
            symbols: [
              { s: "TVC:GOLD", d: "Gold" },
              { s: "TVC:SILVER", d: "Silber" },
              { s: "TVC:USOIL", d: "Rohöl (WTI)" }
            ]
          },
          {
            title: "Währungen & Krypto",
            originalTitle: "Forex",
            symbols: [
              { s: "FX_IDC:EURUSD", d: "EUR/USD" },
              { s: "FX_IDC:EURCHF", d: "EUR/CHF" },
              { s: "BITSTAMP:BTCUSD", d: "Bitcoin" },
              { s: "BITSTAMP:ETHUSD", d: "Ethereum" }
            ]
          },
          {
            title: "Anleihen & Risiko",
            originalTitle: "Bonds",
            symbols: [
              { s: "TVC:US10Y", d: "US 10J-Rendite" },
              { s: "TVC:DE10Y", d: "Dt. 10J-Rendite" },
              { s: "TVC:VIX", d: "VIX" }
            ]
          }
        ]
      }
    }
  };

  function mount(el) {
    var cfg = WIDGETS[el.getAttribute("data-widget")];
    if (!cfg) { return; }
    el.innerHTML = "";
    if (cfg.height) { el.style.minHeight = cfg.height + "px"; }

    var wrap = document.createElement("div");
    wrap.className = "tradingview-widget-container";
    var inner = document.createElement("div");
    inner.className = "tradingview-widget-container__widget";
    wrap.appendChild(inner);

    var s = document.createElement("script");
    s.src = cfg.src;
    s.async = true;
    s.innerHTML = JSON.stringify(cfg.options);
    wrap.appendChild(s);
    el.appendChild(wrap);
  }

  function showConsent(el) {
    var isTicker = el.getAttribute("data-widget") === "ticker";
    var box = document.createElement("div");
    box.className = "consent";

    var text = document.createElement("span");
    text.innerHTML = isTicker
      ? "Aktuelle Kurse werden von TradingView geladen. Dabei werden Daten wie Ihre IP-Adresse an TradingView übertragen (<a href=\"datenschutz.html\">Datenschutz</a>)."
      : "Die Marktübersicht wird von TradingView geladen. Dabei werden Daten wie Ihre IP-Adresse an TradingView übertragen (<a href=\"datenschutz.html\">Datenschutz</a>).";

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "button";
    btn.textContent = "Kurse laden";
    btn.addEventListener("click", function () {
      setConsent(true);
      init();
    });

    box.appendChild(text);
    if (!isTicker) { box.appendChild(document.createElement("br")); }
    box.appendChild(btn);
    el.innerHTML = "";
    el.appendChild(box);
  }

  function init() {
    var nodes = document.querySelectorAll("[data-widget]");
    for (var i = 0; i < nodes.length; i++) {
      if (hasConsent()) { mount(nodes[i]); } else { showConsent(nodes[i]); }
    }
  }

  /* Einwilligung widerrufen (Button auf der Datenschutzseite) */
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t && t.hasAttribute && t.hasAttribute("data-revoke-consent")) {
      setConsent(false);
      window.location.reload();
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
