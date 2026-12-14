/*
 * asterisk-badge.js: the Asterisk corner for pages built outside the main
 * Jekyll site (project sites under asterisk.coop/<name>/).
 *
 * Usage: add one line to the page, near the end of <body>:
 *   <script src="https://asterisk.coop/assets/asterisk-badge.js" defer></script>
 *
 * Draws the same three corner triangles as asterisk.coop (mint, purple,
 * yellow) in the bottom-right corner, a little smaller. Hover or focus them
 * and they grow slightly and show "asterisk labs tools"; they link to the
 * tools page. Rendered in a Shadow DOM so it can't clash with the host page.
 * Optional: data-href to change the target, data-origin for local testing.
 */
(function () {
  var ID = "asterisk-badge-host";
  if (document.getElementById(ID)) return; // never inject twice

  var script = document.currentScript;
  var ORIGIN = (script && script.dataset.origin) || "https://asterisk.coop";
  var HREF = (script && script.dataset.href) || "https://asterisk.coop/tools.html";

  if (!document.getElementById("asterisk-badge-font")) {
    var css = document.createElement("link");
    css.id = "asterisk-badge-font";
    css.rel = "stylesheet";
    css.href = "https://fonts.googleapis.com/css2?family=League+Spartan:wght@500&display=swap";
    document.head.appendChild(css);
  }

  var host = document.createElement("div");
  host.id = ID;
  var root = host.attachShadow({ mode: "open" });

  // Same geometry as the corners on asterisk.coop, in a 100 x 100 box whose
  // bottom-right point is the corner of the window.
  var svg =
    '<svg viewBox="0 0 100 100" aria-hidden="true">' +
    '<polygon points="100,50 100,100 0,100" fill="#c4ffc2"/>' +   // mint, 2:1
    '<polygon points="100,0 100,100 50,100" fill="#492ae8"/>' +   // purple, 1:2
    '<polygon points="100,50 100,100 50,100" fill="#f7cc09"/>' +  // yellow, 1:1
    "</svg>";

  root.innerHTML =
    "<style>" +
    ":host{all:initial}" +
    "a{position:fixed;right:0;bottom:0;z-index:2147483000;display:block;width:64px;height:64px;" +
    "text-decoration:none;outline:none}" +
    "svg{position:absolute;right:0;bottom:0;width:100%;height:100%;display:block;" +
    "transform-origin:100% 100%;transition:transform .3s cubic-bezier(.2,.7,.2,1)}" +
    "a:hover svg,a:focus-visible svg{transform:scale(1.3)}" +
    "span{position:absolute;right:92px;bottom:14px;padding:7px 12px 6px;border-radius:999px;" +
    "background:#fff;color:#111;white-space:nowrap;" +
    "box-shadow:0 4px 16px rgba(20,20,40,.14),0 0 0 1px rgba(20,20,40,.06);" +
    "font-family:'League Spartan',system-ui,sans-serif;font-weight:500;font-size:14px;line-height:1;" +
    "opacity:0;transform:translateX(6px);pointer-events:none;transition:opacity .2s ease,transform .2s ease}" +
    "a:hover span,a:focus-visible span{opacity:1;transform:none}" +
    "@media print{a{display:none}}" +
    "@media (prefers-reduced-motion:reduce){svg,span{transition:none}}" +
    "</style>" +
    '<a href="' + HREF + '" aria-label="asterisk labs tools" title="asterisk labs tools">' +
    svg + "<span>asterisk labs tools</span></a>";

  (document.body || document.documentElement).appendChild(host);
})();
