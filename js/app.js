/* ============ Сканави.решу — логика приложения ============ */
(function () {
  "use strict";

  var TOPICS = window.SKANAVI_TOPICS || [];

  // ---------- Индексы ----------
  var topicById = {};
  var problemById = {};
  var allProblems = [];

  TOPICS.forEach(function (topic, ti) {
    topic.num = ti + 1;
    topicById[topic.id] = topic;
    topic.problems.forEach(function (p, pi) {
      p.topic = topic;
      p.indexInTopic = pi;
      p.num = pi + 1;
      problemById[p.id] = p;
      allProblems.push(p);
    });
  });

  var LEVEL_LABEL = { A: "А", B: "Б", C: "В" };
  var LEVEL_NAME = { A: "базовый уровень", B: "средний уровень", C: "сложный уровень" };

  // ---------- Хранилище (решённые задачи, тема) ----------
  function loadJSON(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) { return fallback; }
  }
  function saveJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* noop */ }
  }

  var solved = loadJSON("skanavi-solved", []);
  function isSolved(id) { return solved.indexOf(id) !== -1; }
  function toggleSolved(id) {
    var i = solved.indexOf(id);
    if (i === -1) solved.push(id); else solved.splice(i, 1);
    saveJSON("skanavi-solved", solved);
  }

  // ---------- Тема ----------
  var themeBtn = document.getElementById("theme-toggle");
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    themeBtn.textContent = t === "dark" ? "☀️" : "🌙";
    saveJSON("skanavi-theme", t);
  }
  var urlTheme = new URLSearchParams(location.search).get("theme");
  applyTheme((urlTheme === "dark" || urlTheme === "light") ? urlTheme : loadJSON("skanavi-theme", "light"));
  themeBtn.addEventListener("click", function () {
    var cur = document.documentElement.getAttribute("data-theme");
    applyTheme(cur === "dark" ? "light" : "dark");
  });

  // ---------- Утилиты ----------
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function stripTags(html) {
    return String(html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }
  function preview(statement, len) {
    len = len || 110;
    var t = stripTags(statement);
    return t.length > len ? t.slice(0, len) + "…" : t;
  }

  // Подсветка совпадений в поисковой выдаче
  function highlight(text, query) {
    var safe = esc(text);
    if (!query) return safe;
    var q = esc(query).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    try {
      return safe.replace(new RegExp("(" + q + ")", "gi"), "<mark>$1</mark>");
    } catch (e) { return safe; }
  }

  var MATH_DELIMS = [
    { left: "$$", right: "$$", display: true },
    { left: "$", right: "$", display: false }
  ];
  function renderMath(el) {
    if (window.renderMathInElement) {
      try {
        window.renderMathInElement(el, {
          delimiters: MATH_DELIMS,
          throwOnError: false,
          ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"]
        });
      } catch (e) { /* noop */ }
    } else {
      var warn = document.getElementById("katex-warning");
      if (warn) warn.hidden = false;
    }
  }

  function levelBadge(lvl) {
    return '<span class="lvl lvl-' + lvl + '" title="' + LEVEL_NAME[lvl] + '">' + LEVEL_LABEL[lvl] + "</span>";
  }

  // ---------- Рендер: главная ----------
  function renderHome(app) {
    var total = allProblems.length;
    var solvedCount = solved.filter(function (id) { return problemById[id]; }).length;

    var html = "" +
      '<section class="hero">' +
      "<h1>Задачи Сканави — с решениями, которые понятны школьнику</h1>" +
      "<p>Авторские задачи в духе классического сборника М.&nbsp;И.&nbsp;Сканави. " +
      "К каждой задаче — подсказка, ответ и полное пошаговое решение с объяснениями для школьника.</p>" +
      '<div class="stats">' +
      '<div class="stat"><b>' + total + "</b><span>задач в коллекции</span></div>" +
      '<div class="stat"><b>' + TOPICS.length + "</b><span>тем</span></div>" +
      '<div class="stat"><b>' + solvedCount + "</b><span>решено вами</span></div>" +
      "</div></section>" +
      '<h2 class="section-title">Темы</h2><div class=\"topics-grid\">';

    TOPICS.forEach(function (t) {
      var done = t.problems.filter(function (p) { return isSolved(p.id); }).length;
      var pct = t.problems.length ? Math.round(done / t.problems.length * 100) : 0;
      html += "" +
        '<a class="topic-card" href="#/topic/' + t.id + '">' +
        '<span class="num">Тема ' + t.num + "</span>" +
        "<h3>" + esc(t.title) + "</h3>" +
        "<p>" + esc(t.description) + "</p>" +
        '<div class="meta">' +
        levelBadge("A") + " " + levelBadge("B") + " " + levelBadge("C") +
        "<span>" + t.problems.length + " задач" + (done ? " · решено " + done : "") + "</span>" +
        "</div>" +
        '<div class="progress"><i style="width:' + pct + '%"></i></div>' +
        "</a>";
    });

    html += "</div>";
    app.innerHTML = html;
    document.title = "Сканави: задачи с подробными решениями";
  }

  // ---------- Рендер: страница темы ----------
  var levelFilter = "all";

  function renderTopic(app, topic) {
    var html = "" +
      '<nav class="crumbs"><a href="#/">Главная</a> → Тема ' + topic.num + "</nav>" +
      '<section class="problem-head">' +
      "<h1>" + esc(topic.title) + "</h1>" +
      '<p style="color:var(--muted);margin:0">' + esc(topic.description) + "</p>" +
      "</section>" +
      '<div class="filters" id="lvl-filters">' +
      chip("all", "Все") + chip("A", "А — базовые") + chip("B", "Б — средние") + chip("C", "В — сложные") +
      "</div>" +
      '<div class="problem-list" id="problem-list"></div>';

    app.innerHTML = html;
    document.title = topic.title + " — Сканави.решу";

    var filtersEl = document.getElementById("lvl-filters");
    filtersEl.addEventListener("click", function (e) {
      var chipEl = e.target.closest(".chip");
      if (!chipEl) return;
      levelFilter = chipEl.getAttribute("data-lvl");
      Array.prototype.forEach.call(filtersEl.children, function (c) {
        c.classList.toggle("active", c === chipEl);
      });
      fillList(topic);
    });
    // активный чип по умолчанию
    var first = filtersEl.querySelector('[data-lvl="' + levelFilter + '"]');
    (first || filtersEl.children[0]).classList.add("active");

    fillList(topic);

    function fillList(t) {
      var list = document.getElementById("problem-list");
      var items = t.problems.filter(function (p) {
        return levelFilter === "all" || p.level === levelFilter;
      });
      if (!items.length) {
        list.innerHTML = '<div class="empty-state"><div class="big">🤷</div>В этой категории пока нет задач.</div>';
        return;
      }
      list.innerHTML = items.map(function (p) { return problemRow(p); }).join("");
      renderMath(list);
    }
  }

  function chip(lvl, label) {
    return '<button type="button" class="chip' + (levelFilter === lvl ? " active" : "") + '" data-lvl="' + lvl + '">' + label + "</button>";
  }

  function problemRow(p) {
    var solvedMark = isSolved(p.id) ? '<span class="solved-mark" title="Задача решена">✓</span>' : "";
    return "" +
      '<a class="problem-row" href="#/problem/' + p.id + '">' +
      levelBadge(p.level) +
      '<span class="body"><b>Задача ' + p.num + ". " + esc(p.title) + "</b>" +
      "<span>" + esc(preview(p.statement)) + "</span></span>" +
      solvedMark +
      '<span class="arrow">→</span>' +
      "</a>";
  }

  // ---------- Рендер: страница задачи ----------
  function renderProblem(app, p, qs) {
    var prev = p.indexInTopic > 0 ? p.topic.problems[p.indexInTopic - 1] : null;
    var next = p.indexInTopic < p.topic.problems.length - 1 ? p.topic.problems[p.indexInTopic + 1] : null;

    var stepsHtml = p.steps.map(function (s) {
      return "<li><h4>" + esc(s.title) + "</h4>" + s.html + "</li>";
    }).join("");

    var html = "" +
      '<nav class="crumbs"><a href="#/">Главная</a> → <a href="#/topic/' + p.topic.id + '">' + esc(p.topic.title) + "</a> → Задача " + p.num + "</nav>" +
      '<section class="problem-head">' +
      '<div class="lvl-line">' + levelBadge(p.level) + " " + LEVEL_NAME[p.level] + " · Тема " + p.topic.num + "</div>" +
      "<h1>" + esc(p.title) + "</h1>" +
      "</section>" +
      '<div class="card statement"><h2>Условие</h2>' + p.statement + "</div>" +
      '<div class="actions">' +
      (p.hint ? '<button class="btn" id="hint-btn" type="button">💡 Подсказка</button>' : "") +
      '<button class="btn primary" id="solution-btn" type="button">📖 Показать решение</button>' +
      '<button class="btn' + (isSolved(p.id) ? " solved-on" : "") + '" id="solved-btn" type="button">' +
      (isSolved(p.id) ? "✓ Решено" : "Отметить решённой") + "</button>" +
      "</div>" +
      (p.hint ? '<div class="hint-box" id="hint-box" hidden>💡 ' + p.hint + "</div>" : "") +
      '<div id="solution-wrap" hidden>' +
      '<div class="card"><h2>Пошаговое решение</h2><ol class="steps">' + stepsHtml + "</ol></div>" +
      '<div class="answer-box"><span class="label">Ответ</span>' + p.answer + "</div>" +
      "</div>" +
      '<nav class="pager">' +
      (prev ? '<a href="#/problem/' + prev.id + '">← ' + esc(prev.title) + "</a>" : '<a class="disabled" href="#/topic/' + p.topic.id + '">← Назад к темам</a>') +
      (next ? '<a href="#/problem/' + next.id + '">' + esc(next.title) + " →</a>" : '<a class="disabled" href="#/topic/' + p.topic.id + '">К концу темы</a>') +
      "</nav>";

    app.innerHTML = html;
    document.title = p.title + " — Сканави.решу";

    renderMath(app);

    var hintBtn = document.getElementById("hint-btn");
    if (hintBtn) {
      hintBtn.addEventListener("click", function () {
        var box = document.getElementById("hint-box");
        box.hidden = !box.hidden;
        if (!box.hidden) renderMath(box);
      });
    }

    var solBtn = document.getElementById("solution-btn");
    solBtn.addEventListener("click", function () {
      var wrap = document.getElementById("solution-wrap");
      wrap.hidden = !wrap.hidden;
      solBtn.textContent = wrap.hidden ? "📖 Показать решение" : "🙈 Скрыть решение";
      if (!wrap.hidden) {
        renderMath(wrap);
        wrap.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    document.getElementById("solved-btn").addEventListener("click", function () {
      toggleSolved(p.id);
      this.classList.toggle("solved-on");
      this.textContent = isSolved(p.id) ? "✓ Решено" : "Отметить решённой";
    });

    // Поддержка ссылки вида #/problem/id?sol=1 — решение открыто сразу
    if (new URLSearchParams(qs || "").get("sol") === "1") {
      var wrap = document.getElementById("solution-wrap");
      wrap.hidden = false;
      solBtn.textContent = "🙈 Скрыть решение";
      renderMath(wrap);
    }
  }

  // ---------- Рендер: поиск ----------
  function renderSearch(app, query) {
    query = (query || "").trim();
    var html = '<nav class="crumbs"><a href="#/">Главная</a> → Поиск</nav>';

    if (!query) {
      html += '<div class="empty-state"><div class="big">🔍</div>Введите запрос в строку поиска сверху.</div>';
      app.innerHTML = html;
      document.title = "Поиск — Сканави.решу";
      return;
    }

    var q = query.toLowerCase();
    var found = allProblems.filter(function (p) {
      return p._search.indexOf(q) !== -1;
    });

    html += '<section class="problem-head"><h1>Поиск: «' + esc(query) + "»</h1>" +
      '<p style="color:var(--muted);margin:0">Найдено задач: ' + found.length + "</p></section>" +
      '<div class="problem-list search-results">';

    if (!found.length) {
      html += '<div class="empty-state"><div class="big">🤷</div>Ничего не нашлось. Попробуйте другой запрос — например, «проценты», «логарифм» или «треугольник».</div>';
    } else {
      html += found.map(function (p) {
        return "" +
          '<a class="problem-row" href="#/problem/' + p.id + '">' +
          levelBadge(p.level) +
          '<span class="body"><b>' + highlight(p.topic.title, query) + " · Задача " + p.num + ". " + highlight(p.title, query) + "</b>" +
          "<span>" + highlight(preview(p.statement, 140), query) + "</span></span>" +
          '<span class="arrow">→</span></a>';
      }).join("");
    }
    html += "</div>";

    app.innerHTML = html;
    document.title = "Поиск: " + query + " — Сканави.решу";
    renderMath(app);
  }

  // ---------- Индекс для поиска (строим до первого рендера) ----------
  allProblems.forEach(function (p) {
    var text = [
      p.title, p.statement, p.hint || "", p.answer || "",
      p.topic.title,
      (p.steps || []).map(function (s) { return s.title + " " + stripTags(s.html); }).join(" ")
    ].join(" ");
    p._search = stripTags(text).toLowerCase();
  });

  // ---------- Маршрутизация ----------
  var app = document.getElementById("app");
  var searchInput = document.getElementById("search-input");

  function route() {
    var hash = location.hash.replace(/^#\/?/, "");
    var parts = hash.split("?")[0].split("/").filter(Boolean);
    var qs = hash.split("?")[1] || "";

    if (!parts.length) {
      renderHome(app);
    } else if (parts[0] === "topic" && topicById[parts[1]]) {
      levelFilter = "all";
      renderTopic(app, topicById[parts[1]]);
    } else if (parts[0] === "problem" && problemById[parts[1]]) {
      renderProblem(app, problemById[parts[1]], qs);
    } else if (parts[0] === "search") {
      var params = new URLSearchParams(qs);
      renderSearch(app, params.get("q") || "");
    } else {
      renderHome(app);
    }
    window.scrollTo({ top: 0 });
  }

  document.getElementById("search-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var q = searchInput.value.trim();
    location.hash = "#/search?q=" + encodeURIComponent(q);
  });

  window.addEventListener("hashchange", route);
  route();
})();