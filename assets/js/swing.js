// The "mood swing" on the home page.
// A real pendulum: click, tap or press Enter to push it, or brush the seat
// with the mouse. It slowly settles back to a gentle idle sway, and the
// small word under the caption follows how high it is swinging.
(function () {
  var widget = document.getElementById("swing-widget");
  var button = document.getElementById("swing-button");
  var group = document.getElementById("swing-group");
  var shadow = document.getElementById("swing-shadow");
  var moodEl = document.getElementById("swing-mood");
  if (!widget || !button || !group) return;

  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  var DEG = Math.PI / 180;

  // ---- Feel of the swing (tweak these) ----
  var period = 1.8;            // seconds for one full back-and-forth
  var damping = 0.5;           // higher = settles sooner
  var idleAmplitude = 4 * DEG; // the gentle sway it never drops below
  var pushStrength = 0.9;      // how much one click/tap adds
  var maxAmplitude = 45 * DEG; // never loops over the bar
  var moods = [                // [minimum swing in degrees, word]
    [32, "wheee!"],
    [22, "giddy"],
    [13, "cheerful"],
    [7, "content"]
  ];

  var ROPE = 66.5;             // pivot to seat centre, in SVG units
  var w2 = Math.pow((2 * Math.PI) / period, 2);

  var angle = 0;
  var vel = 0;
  var lastTime = null;
  var running = false;
  var greeted = false;
  var currentMood = "";

  function amplitude() {
    var energy = 0.5 * vel * vel + w2 * (1 - Math.cos(angle));
    return Math.acos(Math.max(-1, 1 - energy / w2));
  }

  function capEnergy() {
    if (amplitude() <= maxAmplitude) return;
    var room = 2 * w2 * (Math.cos(angle) - Math.cos(maxAmplitude));
    vel = (vel < 0 ? -1 : 1) * Math.sqrt(Math.max(0, room));
  }

  function push(direction) {
    if (Math.abs(vel) > 0.15) direction = vel > 0 ? 1 : -1;
    vel += direction * pushStrength;
    capEnergy();
    widget.classList.add("is-pushed");
    setTimeout(function () { widget.classList.remove("is-pushed"); }, 160);
    start();
  }

  function step(dt) {
    var amp = amplitude();
    // Like a child pumping their legs: a tiny push in the direction of motion
    // whenever the swing has died down below the idle sway.
    var pump = amp < idleAmplitude ? 0.6 * Math.tanh(vel / 0.05) * (1 - amp / idleAmplitude) : 0;
    if (Math.abs(vel) < 1e-4 && Math.abs(angle) < 1e-4) pump = 0.6;
    var acc = -w2 * Math.sin(angle) - damping * vel + pump;
    vel += acc * dt;
    angle += vel * dt;
  }

  function render() {
    group.style.transform = "rotate(" + (angle / DEG).toFixed(2) + "deg)";

    if (shadow) {
      var lift = 1 - Math.cos(angle); // 0 at the bottom, grows as the seat rises
      shadow.setAttribute("cx", (50 + ROPE * Math.sin(angle)).toFixed(2));
      shadow.setAttribute("rx", (16 * (1 - 0.35 * lift)).toFixed(2));
      shadow.style.opacity = (0.22 * (1 - 0.6 * lift)).toFixed(3);
    }

    if (moodEl) {
      var ampDeg = amplitude() / DEG;
      var word = "";
      for (var i = 0; i < moods.length; i++) {
        if (ampDeg >= moods[i][0]) { word = moods[i][1]; break; }
      }
      if (word !== currentMood) {
        if (word) moodEl.textContent = word;
        moodEl.classList.toggle("is-visible", !!word);
        currentMood = word;
      }
    }
  }

  function frame(now) {
    if (!running) return;
    if (lastTime === null) lastTime = now;
    var dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    for (var i = 0; i < 4; i++) step(dt / 4);
    render();
    requestAnimationFrame(frame);
  }

  function start() {
    if (running) return;
    running = true;
    lastTime = null;
    requestAnimationFrame(frame);
  }

  function stop() { running = false; }

  // Click, tap or keyboard (the button handles Enter and Space).
  button.addEventListener("click", function (e) {
    var dir = 1;
    if (e.detail > 0) { // a real pointer click: push away from where it landed
      var rect = button.getBoundingClientRect();
      dir = e.clientX < rect.left + rect.width / 2 ? 1 : -1;
    }
    push(dir);
  });

  // Brushing the seat with the mouse nudges it along.
  var svg = button.querySelector("svg");
  var lastPointer = null;
  button.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" || !svg) return;
    var rect = svg.getBoundingClientRect();
    var scale = 100 / rect.width;
    var x = (e.clientX - rect.left) * scale;
    var y = (e.clientY - rect.top) * scale;
    var t = e.timeStamp;
    if (lastPointer && t > lastPointer.t) {
      var vx = (x - lastPointer.x) / ((t - lastPointer.t) / 1000);
      var seatX = 50 + ROPE * Math.sin(angle);
      var seatY = 10 + ROPE * Math.cos(angle);
      if (Math.abs(x - seatX) < 22 && Math.abs(y - seatY) < 12) {
        var nudge = 0.12 * (vx / ROPE - vel);
        vel += Math.max(-0.5, Math.min(0.5, nudge));
        capEnergy();
      }
    }
    lastPointer = { x: x, y: y, t: t };
  });
  button.addEventListener("pointerleave", function () { lastPointer = null; });

  // Only animate while it's on screen; give it a little hello the first time.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        if (!greeted) { greeted = true; vel += 0.6; }
        start();
      } else {
        stop();
      }
    }).observe(widget);
  } else {
    start();
  }
})();
