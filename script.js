(function () {
  var c = window.BIRTHDAY;
  var $ = function (id) { return document.getElementById(id); };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  document.title = "A surprise for you";
  $("headline").textContent = c.headline;
  $("name").textContent = c.name;
  $("subtitle").textContent = c.subtitle;
  $("from").textContent = c.from;
  $("gift-title").textContent = c.giftTitle;
  $("gift-message").textContent = c.giftMessage;
  $("final-message").textContent = c.finalMessage;

  c.letter.forEach(function (line) { $("letter-body").appendChild(el("p", "", line)); });

  c.reasons.forEach(function (reason, i) {
    var btn = el("button", "flip");
    btn.type = "button";
    btn.setAttribute("aria-label", "Reason " + (i + 1) + ", tap to flip");
    var inner = el("div", "flip-inner");
    inner.appendChild(el("div", "face front", String(i + 1)));
    inner.appendChild(el("div", "face back", reason));
    btn.appendChild(inner);
    btn.addEventListener("click", function () { btn.classList.toggle("flipped"); });
    $("reasons").appendChild(btn);
  });

  c.timeline.forEach(function (item) {
    var li = el("li");
    li.appendChild(el("strong", "", item.date));
    li.appendChild(el("span", "", item.text));
    $("timeline").appendChild(li);
  });

  c.photos.forEach(function (p) {
    var fig = el("figure", "photo");
    if (p.src) {
      var img = el("img");
      img.src = p.src;
      img.alt = p.caption;
      img.loading = "lazy";
      fig.appendChild(img);
    } else {
      fig.appendChild(el("div", "placeholder", "📷"));
    }
    fig.appendChild(el("figcaption", "", p.caption));
    $("gallery").appendChild(fig);
  });

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("visible"); observer.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach(function (n) { observer.observe(n); });

  var symbols = ["💖", "💗", "💕", "✨", "🌸"];
  setInterval(function () {
    var h = el("span", "heart-float", symbols[Math.floor(Math.random() * symbols.length)]);
    h.style.left = Math.random() * 100 + "%";
    h.style.fontSize = 14 + Math.random() * 22 + "px";
    var dur = 7 + Math.random() * 6;
    h.style.animationDuration = dur + "s";
    $("hearts").appendChild(h);
    setTimeout(function () { h.remove(); }, dur * 1000);
  }, 700);

  var canvas = $("confetti");
  var ctx = canvas.getContext("2d");
  var pieces = [];
  var running = false;
  var colors = ["#ff6fa5", "#ffd36e", "#7cf5ff", "#c471ed", "#ffffff", "#8affb0"];

  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  window.addEventListener("resize", resize);
  resize();

  function burst(count) {
    for (var i = 0; i < count; i++) {
      pieces.push({
        x: Math.random() * canvas.width, y: -20 - Math.random() * canvas.height * 0.4,
        w: 6 + Math.random() * 8, h: 8 + Math.random() * 10,
        vx: -2 + Math.random() * 4, vy: 2 + Math.random() * 4,
        rot: Math.random() * Math.PI, vr: -0.2 + Math.random() * 0.4,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces = pieces.filter(function (p) { return p.y < canvas.height + 30; });
    pieces.forEach(function (p) {
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (pieces.length) requestAnimationFrame(tick);
    else running = false;
  }

  $("celebrate").addEventListener("click", function () { burst(220); });

  var gift = $("gift");
  gift.addEventListener("click", function () {
    var open = gift.classList.toggle("open");
    gift.setAttribute("aria-expanded", String(open));
    $("gift-message").hidden = !open;
    gift.querySelector(".gift-box").textContent = open ? "🎉" : "🎁";
    gift.querySelector(".gift-label").textContent = open ? "Tap to close" : "Tap to open";
    if (open) burst(160);
  });

  var teases = ["Nope.", "Try again.", "That button is shy.", "You know the answer.", "Yes is right there."];
  var teaseCount = 0;
  var noBtn = $("love-no");
  var pointer = { x: -1000, y: -1000 };

  window.addEventListener("pointermove", function (event) {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });

  function moveNo(event) {
    if (event && typeof event.clientX === "number") {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    }
    var pad = 12;
    var rect = noBtn.getBoundingClientRect();
    var maxX = Math.max(pad, window.innerWidth - rect.width - pad);
    var maxY = Math.max(pad, window.innerHeight - rect.height - pad);
    var x = pad;
    var y = pad;
    for (var attempt = 0; attempt < 12; attempt++) {
      x = pad + Math.random() * (maxX - pad);
      y = pad + Math.random() * (maxY - pad);
      var clear = pointer.x < x - 28 || pointer.x > x + rect.width + 28 || pointer.y < y - 28 || pointer.y > y + rect.height + 28;
      if (clear) break;
    }
    if (noBtn.parentNode !== document.body) document.body.appendChild(noBtn);
    noBtn.style.position = "fixed";
    noBtn.style.left = x + "px";
    noBtn.style.top = y + "px";
    noBtn.style.margin = "0";
    $("love-tease").textContent = teases[teaseCount % teases.length];
    teaseCount++;
  }

  $("open-yes").addEventListener("click", function () {
    $("gate-open").hidden = true;
    $("gate-love").hidden = false;
    $("love-yes").focus();
  });

  noBtn.addEventListener("mouseenter", moveNo);
  noBtn.addEventListener("click", function (event) {
    event.preventDefault();
    moveNo();
  });

  var unlockAt = new Date(c.unlockAt).getTime();
  var countdownTimer = null;
  var savedKey = "birthday-said-yes";

  function pad2(n) { return n < 10 ? "0" + n : String(n); }

  function enterSite() {
    clearInterval(countdownTimer);
    noBtn.remove();
    $("gate").hidden = true;
    $("site").hidden = false;
    document.title = c.headline + ", " + c.name + "!";
    window.scrollTo(0, 0);
    burst(180);
  }

  function renderCountdown() {
    var left = unlockAt - Date.now();
    if (left <= 0) {
      enterSite();
      return;
    }
    var total = Math.floor(left / 1000);
    $("cd-days").textContent = String(Math.floor(total / 86400));
    $("cd-hours").textContent = pad2(Math.floor((total % 86400) / 3600));
    $("cd-minutes").textContent = pad2(Math.floor((total % 3600) / 60));
    $("cd-seconds").textContent = pad2(total % 60);
  }

  function showCountdown() {
    noBtn.remove();
    $("gate-open").hidden = true;
    $("gate-love").hidden = true;
    $("gate-wait").hidden = false;
    document.title = "Something special is coming";
    renderCountdown();
    clearInterval(countdownTimer);
    countdownTimer = setInterval(renderCountdown, 1000);
  }

  $("wait-date").textContent = new Date(c.unlockAt).toLocaleString(undefined, {
    day: "numeric", month: "long", hour: "numeric", minute: "2-digit"
  });

  $("love-yes").addEventListener("click", function () {
    try { localStorage.setItem(savedKey, "1"); } catch (e) {}
    if (Date.now() >= unlockAt) enterSite();
    else {
      burst(120);
      showCountdown();
    }
  });

  var alreadyYes = false;
  try { alreadyYes = localStorage.getItem(savedKey) === "1"; } catch (e) {}
  if (alreadyYes) {
    if (Date.now() >= unlockAt) enterSite();
    else showCountdown();
  }

  document.querySelectorAll(".game-tabs button").forEach(function (tab) {
    tab.addEventListener("click", function () {
      document.querySelectorAll(".game-tabs button").forEach(function (b) {
        var on = b === tab;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", String(on));
      });
      document.querySelectorAll(".game-panel").forEach(function (panel) {
        panel.hidden = panel.id !== "game-" + tab.dataset.game;
      });
      stopBalloons();
    });
  });

  var quizIndex = 0;
  var quizScore = 0;
  var quizLocked = false;

  function renderQuiz() {
    var total = c.quiz.length;
    var box = $("quiz-box");
    box.innerHTML = "";
    if (!total) {
      box.appendChild(el("p", "", "No questions yet."));
      return;
    }
    var q = c.quiz[quizIndex];
    box.appendChild(el("p", "quiz-progress", "Question " + (quizIndex + 1) + " of " + total));
    box.appendChild(el("p", "quiz-q", q.q));
    var opts = el("div", "quiz-options");
    q.options.forEach(function (opt, i) {
      var b = el("button", "quiz-opt", opt);
      b.type = "button";
      b.addEventListener("click", function () { answerQuiz(i, b, opts); });
      opts.appendChild(b);
    });
    box.appendChild(opts);
  }

  function answerQuiz(i, btn, opts) {
    if (quizLocked) return;
    quizLocked = true;
    var q = c.quiz[quizIndex];
    Array.prototype.forEach.call(opts.children, function (b, idx) {
      b.disabled = true;
      if (idx === q.answer) b.classList.add("correct");
    });
    if (i === q.answer) quizScore++;
    else btn.classList.add("wrong");
    setTimeout(function () {
      quizLocked = false;
      quizIndex++;
      if (quizIndex < c.quiz.length) renderQuiz();
      else finishQuiz();
    }, 650);
  }

  function finishQuiz() {
    var total = c.quiz.length;
    var box = $("quiz-box");
    box.innerHTML = "";
    box.appendChild(el("p", "quiz-score", quizScore + " / " + total));
    var msg = "The score doesn't matter. I love you anyway.";
    if (quizScore === total) msg = "A perfect score. You really do know us.";
    else if (quizScore >= Math.ceil(total * 0.6)) msg = "So close, and still completely loved.";
    box.appendChild(el("p", "game-result", msg));
    var again = el("button", "btn", "Play again");
    again.type = "button";
    again.addEventListener("click", function () {
      quizIndex = 0;
      quizScore = 0;
      renderQuiz();
    });
    box.appendChild(again);
    burst(quizScore === total ? 180 : 80);
  }

  if (c.quiz) renderQuiz();

  var memorySymbols = ["🎂", "💖", "🎁", "🌸", "🎈", "🍰"];
  var memoryLock = false;

  function shuffle(list) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  function setupMemory() {
    memoryLock = false;
    var grid = $("memory-grid");
    grid.innerHTML = "";
    $("memory-result").textContent = "";
    $("memory-again").hidden = true;
    var deck = shuffle(memorySymbols.concat(memorySymbols));
    var moves = 0;
    var pairs = 0;
    var open = [];
    function status() {
      $("memory-stat").textContent = "Moves: " + moves + "  ·  Pairs: " + pairs + " / " + memorySymbols.length;
    }
    status();
    deck.forEach(function (symbol) {
      var card = el("button", "mem-card", "?");
      card.type = "button";
      card.setAttribute("aria-label", "Hidden card");
      card.dataset.symbol = symbol;
      card.addEventListener("click", function () {
        if (memoryLock || card.classList.contains("up") || card.classList.contains("matched")) return;
        card.classList.add("up");
        card.textContent = symbol;
        card.setAttribute("aria-label", symbol);
        open.push(card);
        if (open.length < 2) return;
        moves++;
        var a = open[0];
        var b = open[1];
        open = [];
        if (a.dataset.symbol === b.dataset.symbol) {
          a.classList.add("matched");
          b.classList.add("matched");
          pairs++;
          status();
          if (pairs === memorySymbols.length) {
            $("memory-result").textContent = "Every pair found in " + moves + " moves.";
            $("memory-again").hidden = false;
            burst(140);
          }
          return;
        }
        status();
        memoryLock = true;
        setTimeout(function () {
          [a, b].forEach(function (cardEl) {
            cardEl.classList.remove("up");
            cardEl.textContent = "?";
            cardEl.setAttribute("aria-label", "Hidden card");
          });
          memoryLock = false;
        }, 700);
      });
      grid.appendChild(card);
    });
  }

  $("memory-again").addEventListener("click", setupMemory);
  setupMemory();

  var balloonState = null;
  var balloonColors = ["#ff6fa5", "#ffd36e", "#7ad7ff", "#c471ed", "#ff9a6b", "#8affb0"];

  function stopBalloons() {
    if (!balloonState) return;
    clearInterval(balloonState.timer);
    cancelAnimationFrame(balloonState.raf);
    balloonState = null;
    $("balloon-board").innerHTML = "";
    $("balloon-start").hidden = false;
    $("balloon-start").textContent = "Start";
    $("balloon-status").textContent = "";
    $("balloon-score").textContent = "0";
    $("balloon-time").textContent = "20";
  }

  function startBalloons() {
    stopBalloons();
    var board = $("balloon-board");
    var score = 0;
    var left = 20;
    var ended = false;
    $("balloon-score").textContent = "0";
    $("balloon-time").textContent = "20";
    $("balloon-status").textContent = "";
    $("balloon-start").hidden = true;
    var items = [];
    var last = performance.now();
    var sinceSpawn = 1;

    function finish() {
      if (ended) return;
      ended = true;
      clearInterval(balloonState.timer);
      cancelAnimationFrame(balloonState.raf);
      balloonState = null;
      items.forEach(function (item) { if (item.el.parentNode) item.el.remove(); });
      $("balloon-status").textContent = "You popped " + score + (score === 1 ? " balloon." : " balloons.");
      $("balloon-start").hidden = false;
      $("balloon-start").textContent = "Play again";
      if (score > 0) burst(Math.min(200, 40 + score * 8));
    }

    function spawn() {
      var b = el("button", "balloon");
      b.type = "button";
      b.setAttribute("aria-label", "Pop balloon");
      b.style.background = balloonColors[Math.floor(Math.random() * balloonColors.length)];
      b.style.left = (8 + Math.random() * 78) + "%";
      var item = { el: b, y: board.clientHeight + 10, speed: 50 + Math.random() * 80, gone: false };
      b.style.transform = "translate(-50%, " + item.y + "px)";
      b.addEventListener("click", function () {
        if (item.gone || ended) return;
        item.gone = true;
        score++;
        $("balloon-score").textContent = String(score);
        b.classList.add("popped");
        setTimeout(function () { b.remove(); }, 160);
      });
      board.appendChild(b);
      items.push(item);
    }

    function frame(now) {
      if (!balloonState || ended) return;
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      sinceSpawn += dt;
      if (sinceSpawn > 0.48) { sinceSpawn = 0; spawn(); }
      items.forEach(function (item) {
        if (item.gone) return;
        item.y -= item.speed * dt;
        item.el.style.transform = "translate(-50%, " + item.y + "px)";
        if (item.y < -100) { item.gone = true; item.el.remove(); }
      });
      balloonState.raf = requestAnimationFrame(frame);
    }

    balloonState = { raf: 0, timer: 0 };
    balloonState.timer = setInterval(function () {
      left--;
      $("balloon-time").textContent = String(Math.max(left, 0));
      if (left <= 0) finish();
    }, 1000);
    balloonState.raf = requestAnimationFrame(frame);
  }

  $("balloon-start").addEventListener("click", startBalloons);
})();
