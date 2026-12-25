(() => {
  const $ = (id) => document.getElementById(id),
    canvas = $("toys"),
    c = canvas.getContext("2d");
  const { Engine, Composite, Bodies, Body, Constraint, Query, Vector } = Matter,
    engine = Engine.create({ enableSleeping: true }),
    world = engine.world;
  const { PI, sin, cos } = Math,
    tau = 2 * PI,
    ink = "#121217",
    lime = "#d8ff23",
    purple = "#b3a1ff",
    pink = "#ffadcf",
    white = "#fffefa",
    orange = "#ff7445";
  let w,
    h,
    started = false,
    releaseY = 0,
    drag = null,
    items = [],
    queue = [],
    clock = 0,
    last = 0,
    acc = 0,
    awake = 0;
  function fit(el, ctx) {
    const d = Math.min(1.6, devicePixelRatio);
    el.width = el.clientWidth * d;
    el.height = el.clientHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  function resize() {
    const target = Math.ceil(
      $("playground").getBoundingClientRect().bottom + scrollY,
    );
    canvas.style.height = target + "px";
    canvas.style.width = document.documentElement.clientWidth + "px";

    if (canvas.clientWidth !== w || canvas.clientHeight !== h) {
      const oldW = w, oldH = h;
      fit(canvas, c);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!started) return reset();
      Composite.clear(world, false);
      Engine.clear(engine);
      addWalls();
      for (const b of items) {
        Body.setPosition(b, {x: b.position.x * w / oldW, y: b.position.y + h - oldH});
        Matter.Sleeping.set(b, false);
      }
      for (const b of queue) Body.setPosition(b, {x: b.position.x * w / oldW,y:b.position.y});
      releaseY = Math.max(0, releaseY + h - oldH);
      Composite.add(world, items);
      if (drag) Composite.add(world, drag);
      awake = 250;
    }
  }

  const sprites = {};
  for (const key of [
    "fruit1",
    "fruit4",
    "fruit5",
    "fruit6",
    "fruit7",
    "fruit8",
    "fruit9",
    "fruit11",
    "cat1",
    "cat2",
    "cat3",
    "tile",
    "yx_long_tou",
    "my_shengti",
    "my_yanjing",
    "hajimi",
  ]) {
    const img = new Image();
    img.onload = () => (awake = 100);
    img.src = key === "hajimi" ? "cat.svg" : "stickers/" + key + ".png";
    sprites[key] = img;
  }
  const designs = [
    ["fruit4"],
    ["cat2"],
    ["yx_long_tou"],
    ["tile"],
    ["my_shengti"],
    ["hajimi"],
    ["fruit5"],
    ["cat1"],
    ["fruit7"],
    ["fruit6"],

    ["smile", lime],
    ["阿旭的小站", ink, white],
    ["spark", purple],
    ["fruit9"],
    ["flower", pink],
    ["GAME", lime],
    ["star", orange],
    ["cat3"],
    ["fruit8"],
    ["paw", ink, lime],
    ["spark", lime],
    ["fruit11"],
    ["smile", white],
    ["fruit1"],
    ["PLAY ▶", ink, lime],
    ["star", purple],
    ["paw", lime],
    ["orbit", pink],
    ["✦ BLOG", white],
    ["smile", orange],
  ];
  function addWalls() {
    const wall = { isStatic: true, friction: 0.5 };
    Composite.add(world, [
      Bodies.rectangle(w / 2, h + 50, w + 200, 100, wall),
      Bodies.rectangle(-50, 0, 100, h * 4, wall),
      Bodies.rectangle(w + 50, 0, 100, h * 4, wall),
    ]);
  }
  function reset() {
    drag = null;
    document.body.classList.remove("grabbing");
    Composite.clear(world, false);
    Engine.clear(engine);
    c.clearRect(0, 0, w, h);
    acc = 0;
    items = [];
    clock = 0;
    awake = 400;
    addWalls();
    const size = Math.min(116, Math.max(52, w * 0.084)),
      count = Math.min(
        designs.length,
        Math.max(12, Math.round((w / size) * 1.75)),
      ),
      cols = Math.max(1, Math.floor(w / (size * 1.6)));
    queue = designs.slice(0, count).map(([name, color, fg], i) => {
      const round =
          !!sprites[name] ||
          ["smile", "spark", "flower", "star", "orbit", "paw"].includes(name),
        r = size * (0.38 + Math.random() * 0.15),
        width = round ? 2 * r : r * 3.55,
        height = round ? 2 * r : r * 1.34;
      const px = (((i % cols) + 0.5) * w) / cols,
        py = -size * (1 + Math.floor(i / cols) * 1.65);
      const opt = {
        restitution: 0.55,
        friction: 0.52,
        frictionAir: 0.009,
        angle: (Math.random() - 0.5) * 0.95,
        density: 0.0007,
      };
      const body = round
        ? Bodies.circle(px, py, r, opt)
        : Bodies.rectangle(px, py, width, height, {
            ...opt,
            chamfer: { radius: height * 0.47 },
          });
      body.art = { name, color, fg: fg || ink, r, width, height, round };
      Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.09);
      Body.setVelocity(body, { x: Math.random() * 5 - 2.5, y: 3 });
      return body;
    });
  }
  function draw(b) {
    const { name, color, fg, r, width, height, round } = b.art;
    c.save();
    c.translate(b.position.x, b.position.y);
    c.rotate(b.angle);
    c.scale(r, r);
    const img = sprites[name];
    if (img && img.naturalWidth) {
      if (name === "tile") {
        c.fillStyle = "#2f9965";
        c.beginPath();
        c.roundRect(-0.8, -1, 1.6, 2, 0.18);
        c.fill();
        c.fillStyle = "white";
        c.beginPath();
        c.roundRect(-0.8, -1, 1.6, 1.8, 0.18);
        c.fill();
      }
      const factor = 2.1 / Math.max(img.naturalWidth, img.naturalHeight);
      const dx = img.naturalWidth * factor,
        dy = img.naturalHeight * factor;
      c.drawImage(img, -dx / 2, -dy / 2, dx, dy);
      if (name === "my_shengti" && sprites.my_yanjing.naturalWidth)
        c.drawImage(sprites.my_yanjing, -0.41, -0.48, 0.82, 0.39);
      c.restore();
      return;
    }
    if (img) {
      c.restore();
      return;
    }
    c.lineWidth = 0.046;
    c.strokeStyle = ink;
    c.lineJoin = "round";
    c.lineCap = "round";
    c.fillStyle = color;
    function ellipse(x, y, rx, ry = rx, angle = 0, stroke = false) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, angle, 0, tau);
      stroke ? c.stroke() : c.fill();
    }
    c.beginPath();
    if (!round)
      c.roundRect(-width / r / 2, -height / r / 2, width / r, height / r, 0.67);
    else if (name === "star" || name === "spark" || name === "flower") {
      const n = name === "star" ? 5 : name === "flower" ? 8 : 12;
      for (let j = 0; j < 240; j++) {
        const q = (j * tau) / 240,
          phase = ((j * n) / 240) % 1;
        const radius =
          name === "flower"
            ? 0.844 + 0.153 * cos(n * q)
            : 1 -
              (name === "spark" ? 0.55 : 0.52) * (1 - Math.abs(phase * 2 - 1));
        c.lineTo(radius * sin(q), -radius * cos(q));
      }
      c.closePath();
    } else c.arc(0, 0, 0.974, 0, tau);
    c.fill();
    c.stroke();
    c.fillStyle = c.strokeStyle = fg;
    if (!round) {
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "bold .74px Arial, Microsoft YaHei";
      c.fillText(name, 0, 0.055, 2.92);
    }
    if (name === "smile" || name === "flower") {
      if (name === "flower") {
        c.scale(0.56, 0.56);
        c.fillStyle = lime;
        ellipse(0, 0, 0.92);
        ellipse(0, 0, 0.92, 0.92, 0, true);
        c.fillStyle = ink;
      }
      ellipse(-0.25, -0.22, 0.09, 0.21);
      ellipse(0.25, -0.22, 0.09, 0.21);
      c.lineWidth = 0.08;
      c.beginPath();
      c.arc(0, -0.03, 0.57, 0.32, PI - 0.32);
      c.stroke();
    }
    if (name === "orbit") {
      c.lineWidth = 0.09;
      ellipse(0, 0, 0.51, 0.51, 0, true);
      c.lineWidth = 0.05;
      ellipse(0, 0, 0.85, 0.14, -0.52, true);
    }
    if (name === "paw") {
      ellipse(0, 0.25, 0.46, 0.33);
      ellipse(0, 0.07, 0.31, 0.24);
      for (let j = 0; j < 4; j++)
        ellipse(
          (j - 1.5) * 0.32,
          j === 0 || j === 3 ? -0.17 : -0.45,
          0.125,
          0.19,
          (j - 1.5) * 0.35,
        );
    }
    c.restore();
  }
  function pos(e) {
    const box = canvas.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  }
  document.addEventListener("pointerdown", (e) => {
    if (!started) return;
    if (e.target.closest("button,a,dialog,input,select") || $("game").open)
      return;
    if (drag) return;
    const p = pos(e),
      b = Query.point(items, p).pop();
    if (!b) return;
    e.preventDefault();
    document.body.classList.add("grabbing");
    canvas.setPointerCapture(e.pointerId);
    Matter.Sleeping.set(b, false);
    drag = Constraint.create({
      pointA: p,
      bodyB: b,
      pointB: Vector.sub(p, b.position),
      stiffness: 0.14,
      damping: 0.12,
      length: 0,
    });
    drag.pointer = e.pointerId;
    Composite.add(world, drag);
  });
  document.addEventListener(
    "touchmove",
    (e) => {
      if (drag) e.preventDefault();
    },
    { passive: false },
  );
  canvas.onpointermove = (e) => {
    if (drag?.pointer === e.pointerId) {
      drag.pointA = pos(e);
      Matter.Sleeping.set(drag.bodyB, false);
    }
  };
  canvas.onlostpointercapture = () => {
    if (drag) {
      document.body.classList.remove("grabbing");
      Composite.remove(world, drag);
      drag = null;
      document.body.classList.remove("grabbing");
      awake = 250;
    }
  };
  function startDrop() {
    releaseY = Math.max(0, -canvas.getBoundingClientRect().top);
    started = true;
    observer.disconnect();
  }
  $("resetToys").onclick = () => {
    reset();
    startDrop();
  };
  document.addEventListener("pointermove", (e) => {
    if (!drag)
      document.body.classList.toggle(
        "grab",
        !!Query.point(items, pos(e)).length,
      );
  });
  new ResizeObserver(resize).observe(document.body);
  addEventListener("hashchange", () => requestAnimationFrame(resize));
  const observer = new IntersectionObserver((entries) => {
    if (!started && entries.some(e => e.isIntersecting && e.intersectionRatio >= 0.15)) startDrop();
  }, {threshold: 0.15});
  observer.observe($("playground"));
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(45, now - last);
    last = now;
    if ($("game").open) return;
    if (!started || (!drag && awake <= 0 && items.every((o) => o.isSleeping)))
      return;
    acc += dt;
    while (acc >= 1000 / 60) {
      if (queue.length && clock++ % 5 === 0) {
        let b = queue.shift();
        // Release each toy just above the current viewport.
        Body.setPosition(b, {
          x: b.position.x,
          y: releaseY - b.art.r * 1.2,
        });
        Composite.add(world, b);
        items.push(b);
      }
      for (const b of items) {
        if (b.speed > 28) Body.setSpeed(b, 28);
        if (
          b.position.y < -h * 2 ||
          b.position.y > h + 100 ||
          b.position.x < -50 ||
          b.position.x > w + 50
        ) {
          Body.setPosition(b, { x: w / 2, y: -60 });
          Body.setVelocity(b, { x: 0, y: 2 });
        }
      }
      Engine.update(engine, 1000 / 60);
      acc -= 1000 / 60;
      awake--;
    }
    c.clearRect(0, 0, w, h);
    items.forEach(draw);
  }
  resize();
  addEventListener("resize", resize);
  requestAnimationFrame(tick);
})();
