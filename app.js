// Buscador, filtros por estado, "hace cuanto" y boton de copiar. Sin esto la pagina se lee igual.
(function () {
  var AVISO_DIAS = 30;

  function dias(iso) {
    var p = (iso || "").split("-");
    if (p.length < 3) return null;
    var f = new Date(+p[0], +p[1] - 1, +p[2]);
    var hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return Math.round((hoy - f) / 86400000);
  }

  function hace(n) {
    if (n === null || n < 0) return "";
    if (n === 0) return "hoy";
    if (n === 1) return "ayer";
    if (n < 60) return "hace " + n + " días";
    return "hace " + Math.round(n / 30) + " meses";
  }

  document.querySelectorAll("[data-fecha]").forEach(function (caja) {
    var n = dias(caja.getAttribute("data-fecha"));
    var hueco = caja.querySelector(".hace");
    if (!hueco || n === null) return;
    // la luz de cada ficha del panel: verde si se toco esta semana, ambar este mes, roja si lleva mas parado
    caja.setAttribute("data-frescura", n <= 7 ? "fresco" : (n < AVISO_DIAS ? "tibio" : "frio"));
    var activo = caja.getAttribute("data-estado") === "activo";
    if (activo && n >= AVISO_DIAS) {
      hueco.textContent = "· sin tocar " + hace(n);
      hueco.classList.add("aviso");
    } else {
      hueco.textContent = "· " + hace(n);
    }
  });

  var tarjetas = Array.prototype.slice.call(document.querySelectorAll(".tarjeta"));
  var buscar = document.getElementById("buscar");
  var cuantos = document.getElementById("cuantos");
  var botones = Array.prototype.slice.call(document.querySelectorAll(".filtro"));
  var estado = "";

  function sinTildes(t) {
    return t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function aplicar() {
    var q = sinTildes(buscar ? buscar.value.trim() : "");
    var n = 0;
    tarjetas.forEach(function (t) {
      var ve = (!estado || t.getAttribute("data-estado") === estado) &&
               (!q || sinTildes(t.getAttribute("data-texto") || "").indexOf(q) !== -1);
      t.hidden = !ve;
      if (ve) n++;
    });
    if (cuantos) {
      cuantos.textContent = n === tarjetas.length
        ? ""
        : (n === 0 ? "Ningún proyecto coincide." : "Se ven " + n + " de " + tarjetas.length + " proyectos.");
    }
  }

  if (buscar) buscar.addEventListener("input", aplicar);
  botones.forEach(function (b) {
    b.addEventListener("click", function () {
      estado = b.getAttribute("data-estado");
      botones.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
      aplicar();
    });
  });

  document.querySelectorAll("[data-copiar]").forEach(function (b) {
    b.addEventListener("click", function () {
      var origen = document.getElementById(b.getAttribute("data-copiar"));
      var aviso = document.getElementById("copiado");
      if (!origen) return;
      function dicho(t) { if (aviso) aviso.textContent = t; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(origen.textContent).then(
          function () { dicho("Copiado."); },
          function () { dicho("No se pudo copiar. Selecciona el texto a mano."); });
      } else {
        dicho("Este navegador no deja copiar. Selecciona el texto a mano.");
      }
    });
  });
})();

// La muestra de ejecucion: sin esto se lee entera; con esto, un boton la reproduce linea a linea.
(function () {
  var mandos = document.querySelector(".muestra-mandos");
  var lineas = Array.prototype.slice.call(document.querySelectorAll(".muestra .linea"));
  if (!mandos || !lineas.length) return;
  var reproducir = mandos.querySelector('[data-muestra="reproducir"]');
  var todo = mandos.querySelector('[data-muestra="todo"]');
  var estado = mandos.querySelector('[data-muestra="estado"]');
  var reloj = null;
  mandos.hidden = false;

  function parar(mensaje) {
    clearTimeout(reloj);
    reloj = null;
    reproducir.textContent = "Reproducir paso a paso";
    estado.textContent = mensaje || "";
  }
  function verTodo() {
    lineas.forEach(function (l) { l.hidden = false; l.classList.remove("recien"); });
    parar("");
  }
  function paso(i) {
    if (i >= lineas.length) { parar("Fin de la muestra."); return; }
    var l = lineas[i];
    l.hidden = false;
    l.classList.add("recien");
    if (l.scrollIntoView) l.scrollIntoView({ block: "nearest", behavior: "smooth" });
    // Cada linea se queda a la vista un rato segun lo larga que es.
    var espera = Math.min(4200, 700 + l.textContent.length * 22);
    reloj = setTimeout(function () { paso(i + 1); }, espera);
  }
  reproducir.addEventListener("click", function () {
    if (reloj) { verTodo(); return; }
    lineas.forEach(function (l) { l.hidden = true; });
    reproducir.textContent = "Parar";
    estado.textContent = "Reproduciendo…";
    paso(0);
  });
  todo.addEventListener("click", verTodo);
})();

// En el movil no hay VS Code: el boton lleva a Claude Code, donde se programa hablando.
(function () {
  if (!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "")) return;
  document.querySelectorAll('a[href^="vscode://"]').forEach(function (a) {
    a.href = "https://claude.ai/code";
    a.textContent = "Programar desde el móvil";
  });
})();

// Lo plegado de la portada: un enlace a algo que esta dentro (Proyectos, Como trabajo, Tecnologias) lo abre antes de ir.
(function () {
  function abrirPlegado() {
    var id = decodeURIComponent((location.hash || "").slice(1));
    var destino = id ? document.getElementById(id) : null;
    if (!destino) return;
    var caja = destino.closest ? destino.closest("details") : null;
    if (caja && !caja.open) {
      caja.open = true;
      destino.scrollIntoView();
    }
  }
  window.addEventListener("hashchange", abrirPlegado);
  abrirPlegado();
})();
