/* ResolveAI — menu, números que contam, conversa animada e mapa da equipe digital. Sem bibliotecas.
   Lê #equipe-dados: {deps:[{n,r,a:[[nome,funcao],...]}], mani:[[nome,funcao],...], total}. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var calmo = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var bt = document.querySelector(".menu-botao"), menu = document.getElementById("menu");
  if (bt && menu) bt.addEventListener("click", function () {
    var a = menu.classList.toggle("aberto"); bt.setAttribute("aria-expanded", a ? "true" : "false");
  });

  function aoVer(el, fn) {
    if (!("IntersectionObserver" in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); fn(); } });
    }, { threshold: 0.3 });
    io.observe(el);
  }

  if (!calmo) document.querySelectorAll("[data-n]").forEach(function (el) {
    var alvo = +el.getAttribute("data-n"), suf = el.getAttribute("data-suf") || "";
    if (alvo < 5) return;
    aoVer(el, function () {
      var t0 = performance.now();
      (function passo(t) {
        var p = Math.min(1, (t - t0) / 1200), v = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
        el.textContent = v + suf; if (p < 1) requestAnimationFrame(passo);
      })(t0);
    });
  });

  document.querySelectorAll(".whats-demo").forEach(function (w) {
    if (!calmo) aoVer(w, function () { w.classList.add("anima"); });
  });

  function abreAncora() { var d = location.hash && document.getElementById(location.hash.slice(1)); if (d && d.tagName === "DETAILS") d.open = true; }
  abreAncora(); window.addEventListener("hashchange", abreAncora);

  var dadosEl = document.getElementById("equipe-dados");
  if (!dadosEl) return;
  var dados; try { dados = JSON.parse(dadosEl.textContent); } catch (e) { return; }
  var NS = "http://www.w3.org/2000/svg";
  function mk(tag, at, pai) {
    var e = document.createElementNS(NS, tag);
    for (var k in at) e.setAttribute(k, at[k]);
    if (pai) pai.appendChild(e); return e;
  }
  function iniciais(n) {
    var p = n.split(" ").filter(function (x) { return x.length > 2; });
    return ((p[0] || n)[0] + (p[1] ? p[1][0] : "")).toUpperCase();
  }

  function perto(el, fn) {
    if (!("IntersectionObserver" in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { io.disconnect(); fn(); }
    }, { rootMargin: "400px 0px" });
    io.observe(el);
  }
  document.querySelectorAll("[data-equipe]").forEach(function (raiz) { perto(raiz, function () { montar(raiz); }); });
  function montar(raiz) {
    var svg = raiz.querySelector(".ceu-svg");
    var pNome = raiz.querySelector(".p-nome"), pQt = raiz.querySelector(".p-qt"),
        pRes = raiz.querySelector(".p-resumo"), pLista = raiz.querySelector(".p-lista");
    var peq = window.matchMedia("(max-width:620px)").matches;
    var C = 300, R = peq ? 218 : 205, deps = dados.deps, hubs = [], fios = [], pontos = [];
    var chipEls = {};
    raiz.querySelectorAll(".chips button").forEach(function (b) {
      var i = +b.getAttribute("data-i"); chipEls[i] = b;
      b.addEventListener("click", function () { abrir(i); if (peq) pNome.scrollIntoView({ block: "start", behavior: calmo ? "auto" : "smooth" }); });
    });
    function chip(txt, i) { return chipEls[i]; }
    var gFios = mk("g", {}, svg), gPul = mk("g", {}, svg), gAg = mk("g", {}, svg), gHub = mk("g", {}, svg);

    deps.forEach(function (d, i) {
      var ang = -Math.PI / 2 + i * 2 * Math.PI / deps.length;
      var x = C + R * Math.cos(ang), y = C + R * Math.sin(ang);
      var cx = C + (R * 0.45) * Math.cos(ang + 0.5), cy = C + (R * 0.45) * Math.sin(ang + 0.5);
      fios.push(mk("path", { "class": "fio", d: "M" + C + " " + C + " Q" + cx + " " + cy + " " + x + " " + y }, gFios));
      var lista = [{ nome: "Coordenação de " + d.n, cargo: "Coordenação", funcao: "Distribui as tarefas do departamento e entrega o resultado revisado" }]
        .concat(d.a.map(function (a) { return { nome: a[0], cargo: "Especialista", funcao: a[1] }; }));
      var n1 = Math.min(12, lista.length);
      lista.forEach(function (a, j) {
        var anel = j < 12 ? 0 : 1, k = anel ? j - 12 : j, tot = anel ? lista.length - 12 : n1;
        var rr = (peq ? 56 : 44) + anel * (peq ? 15 : 14), aa;
        aa = ang + (k - (tot - 1) / 2) * (anel ? 0.27 : 0.3);
        var c = mk("circle", { "class": "ag", cx: (x + rr * Math.cos(aa)).toFixed(1), cy: (y + rr * Math.sin(aa)).toFixed(1), r: 4.2 }, gAg);
        mk("title", {}, c).textContent = a.nome + " · " + a.cargo;
        c.addEventListener("click", function (ev) { ev.stopPropagation(); abrir(i, j); });
        pontos.push({ el: c, dep: i, idx: j });
      });
      var g = mk("g", { "class": "hub" }, gHub);
      var rh = peq ? 40 : 30;
      mk("circle", { "class": "aura", cx: x, cy: y, r: rh }, g);
      mk("circle", { "class": "n", cx: x, cy: y, r: rh }, g);
      mk("text", { x: x, y: y - 1 }, g).textContent = d.n.split(" ")[0];
      mk("text", { "class": "q", x: x, y: y + (peq ? 17 : 13) }, g).textContent = lista.length;
      g.addEventListener("click", function () { abrir(i); if (peq) pNome.scrollIntoView({ block: "start", behavior: calmo ? "auto" : "smooth" }); });
      g.addEventListener("mouseenter", function () { if (window.matchMedia("(hover:hover)").matches) abrir(i); });
      hubs.push({ g: g, lista: lista, d: d, chip: chip(d.n.split(" ")[0] + " · " + lista.length, i) });
    });

    var chipMani = chip("Mani · 3", -1);
    var cg = mk("g", { "class": "centro" }, gHub);
    mk("circle", { cx: C, cy: C, r: 46, fill: "url(#gm)" }, cg);
    mk("text", { x: C, y: C - 2 }, cg).textContent = "Mani";
    var tq = mk("text", { x: C, y: C + 16 }, cg); tq.textContent = "3 unidades";
    tq.setAttribute("style", "font-size:10.5px;font-weight:700;fill:#5CF2E2");
    cg.addEventListener("click", function () { abrir(-1); if (peq) pNome.scrollIntoView({ block: "start", behavior: calmo ? "auto" : "smooth" }); });

    var atual = null;
    function render(titulo, qt, resumo, lista, sel) {
      pNome.textContent = titulo; pQt.textContent = qt; pRes.textContent = resumo;
      pLista.innerHTML = "";
      lista.forEach(function (a, j) {
        var li = document.createElement("li"); if (j === sel) li.className = "sel";
        li.style.animationDelay = Math.min(j, 12) * 25 + "ms";
        var av = document.createElement("span"); av.className = "av"; av.textContent = iniciais(a.nome);
        var tx = document.createElement("div");
        var b = document.createElement("b"); b.textContent = a.nome;
        var em = document.createElement("em"); em.textContent = a.cargo;
        var sp = document.createElement("span"); sp.textContent = a.funcao;
        tx.appendChild(b); tx.appendChild(em); tx.appendChild(sp);
        li.appendChild(av); li.appendChild(tx); pLista.appendChild(li);
        if (j === sel) setTimeout(function () { pLista.scrollTop = li.offsetTop - 8; }, 30);
      });
    }
    function abrir(i, sel) {
      if (i === atual && sel == null) return; atual = i;
      hubs.forEach(function (h, k) { h.g.classList.toggle("ativo", k === i); if (h.chip) h.chip.setAttribute("aria-pressed", k === i ? "true" : "false"); });
      if (chipMani) chipMani.setAttribute("aria-pressed", i < 0 ? "true" : "false");
      pontos.forEach(function (p) {
        p.el.classList.toggle("on", p.dep === i);
        p.el.classList.toggle("sel", p.dep === i && p.idx === sel);
      });
      if (i < 0) {
        render("Mani", "3 unidades", "A assistente que conversa com as clientes, por mensagem e por voz.",
          dados.mani.map(function (a) { return { nome: a[0], cargo: "Assistente", funcao: a[1] }; }));
        return;
      }
      var h = hubs[i];
      render(h.d.n, h.lista.length + " agentes", h.d.r, h.lista, sel);
    }
    abrir(1);

    if (calmo) return;
    var vivos = 0;
    function pulso() {
      if (document.hidden || !visivel || vivos > 5) return;
      var f = fios[Math.floor(Math.random() * fios.length)], L = f.getTotalLength(), ida = Math.random() < 0.5;
      var c = mk("circle", { "class": "pulso", r: 3 }, gPul), t0 = performance.now(), dur = 1600 + Math.random() * 900;
      vivos++;
      (function anda(t) {
        var p = (t - t0) / dur; if (p >= 1) { c.remove(); vivos--; return; }
        var pt = f.getPointAtLength((ida ? p : 1 - p) * L);
        c.setAttribute("cx", pt.x); c.setAttribute("cy", pt.y); c.setAttribute("opacity", Math.sin(p * Math.PI));
        requestAnimationFrame(anda);
      })(t0);
    }
    var visivel = false;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visivel = es[0].isIntersecting; }).observe(raiz); else visivel = true;
    setInterval(pulso, 420);
  }
})();
