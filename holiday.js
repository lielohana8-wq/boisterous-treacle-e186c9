/* Northmark holiday layer — Dec 2026 → Jan 15 2027. Removes itself after UNTIL. */
(function () {
  var UNTIL = new Date("2027-01-16T00:00:00");
  var bar = document.getElementById("xmas");
  if (new Date() >= UNTIL) { if (bar) bar.remove(); return; }
  var root = document.documentElement;
  root.classList.add("xmas-on");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var COLORS = ["#FF5A3C", "#FFC53D", "#45C97A", "#5AB0FF", "#FFF1C9"];
  var NS = "http://www.w3.org/2000/svg";

  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  /* A string of lights: sagging cable with bulbs hanging along it. */
  function garland(host, opt) {
    opt = opt || {};
    var W = host.clientWidth || host.getBoundingClientRect().width;
    if (!W) return;
    var seg = opt.seg || (W < 760 ? 120 : 168), sag = opt.sag || (W < 760 ? 12 : 16), top = 3, H = top + sag + 30;
    var n = Math.max(2, Math.round(W / seg)); seg = W / n;
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, "aria-hidden": "true", "class": "gl-svg" });
    var d = "M0 " + top;
    for (var i = 0; i < n; i++) d += " Q" + ((i + .5) * seg) + " " + (top + sag * 2) + " " + ((i + 1) * seg) + " " + top;
    el("path", { d: d, fill: "none", stroke: opt.cable || "#2E3B34", "stroke-width": 2, "stroke-linecap": "round" }, svg);
    var c = 0;
    for (var s = 0; s < n; s++) {
      for (var j = 0; j < 3; j++) {
        var t = [0.22, 0.5, 0.78][j], x0 = s * seg, x1 = (s + 1) * seg, cx = (s + .5) * seg, cy = top + sag * 2;
        var x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
        var y = (1 - t) * (1 - t) * top + 2 * (1 - t) * t * cy + t * t * top;
        var dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * (1 - t) * (cy - top) + 2 * t * (top - cy);
        var ang = Math.atan2(dy, dx) * 180 / Math.PI;
        var col = COLORS[c % COLORS.length];
        var g = el("g", { transform: "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + ang.toFixed(1) + ")", "class": "gl-b" }, svg);
        g.style.setProperty("--c", col);
        g.style.animationDelay = (-(c * 0.37) % 2.4).toFixed(2) + "s";
        g.style.animationDuration = (1.9 + (c % 3) * 0.45).toFixed(2) + "s";
        el("rect", { x: -3, y: 0, width: 6, height: 6, rx: 1.2, fill: "#3A4A42" }, g);
        el("ellipse", { cx: 0, cy: 14, rx: 5, ry: 8.5, fill: col, "class": "gl-glass" }, g);
        el("ellipse", { cx: -1.6, cy: 11, rx: 1.4, ry: 2.6, fill: "#fff", opacity: .55 }, g);
        c++;
      }
    }
    host.innerHTML = "";
    host.appendChild(svg);
  }

  function garlands() {
    var hosts = document.querySelectorAll(".gl");
    for (var i = 0; i < hosts.length; i++) garland(hosts[i], { cable: hosts[i].getAttribute("data-cable") || undefined });
  }
  /* The promo bar carries its own host; dark sections get one injected at their top edge. */
  if (bar) { var xl = bar.querySelector(".xl"); if (xl) { xl.classList.add("gl"); } }
  var dark = document.querySelectorAll("section.cta, section.quick, footer.ftr");
  for (var i = 0; i < dark.length; i++) {
    if (dark[i].querySelector(":scope > .gl")) continue;
    var h = document.createElement("div"); h.className = "gl gl-sec"; h.setAttribute("aria-hidden", "true");
    dark[i].insertBefore(h, dark[i].firstChild);
  }
  garlands();
  var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(garlands, 150); });

  /* Soft snowfall over the hero (canvas, paused off-screen, skipped for reduced motion). */
  var hero = document.querySelector(".hero.photo");
  if (hero && !reduce) {
    var cv = document.createElement("canvas"); cv.className = "xsnow-cv"; cv.setAttribute("aria-hidden", "true");
    hero.appendChild(cv);
    var ctx = cv.getContext("2d"), flakes = [], run = false, W, H;
    function size() {
      W = cv.width = hero.clientWidth; H = cv.height = hero.clientHeight;
      var N = W < 760 ? 38 : 80; flakes = [];
      for (var i = 0; i < N; i++) flakes.push(mk(true));
    }
    function mk(any) { return { x: Math.random() * W, y: any ? Math.random() * H : -10, r: 1 + Math.random() * 2.4, v: .35 + Math.random() * .8, d: Math.random() * 6.28, a: .35 + Math.random() * .5 }; }
    function tick() {
      if (!run) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i]; f.y += f.v; f.d += .01; f.x += Math.sin(f.d) * .4;
        if (f.y > H + 6) flakes[i] = f = mk(false);
        ctx.globalAlpha = f.a; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.28); ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    size(); addEventListener("resize", size);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { var on = e[0].isIntersecting; if (on && !run) { run = true; tick(); } else if (!on) run = false; }).observe(hero);
    } else { run = true; tick(); }
  }
})();
