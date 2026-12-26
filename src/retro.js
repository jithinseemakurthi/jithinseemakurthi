import { landscape } from "./night.js";
landscape(document.getElementById("sky"));
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { projects, skillGroups, publishedProjects } from "./data.js";
const $ = (id) => document.getElementById(id);

function art(i) {
  let paths = "";
  for (let j = 0; j < 24; j++) {
    let d = "";
    for (let x = 0; x <= 360; x += 2) {
      let y = 45 + j * 4;
      if (!i)
        y -=
          Math.exp(-(((x - 175 - j * 1.8) / 60) ** 2)) *
            (44 + 16 * Math.cos(x / 18 + j * 0.23)) +
          6 * Math.sin(x / 21 + j * 0.13);
      if (i === 1)
        y =
          72 +
          Math.sin(x / 49 + j * 0.08) * (12 + j * 1.8) * Math.sin(x / 90 + 0.4);
      if (i === 2)
        y =
          75 +
          j * 1.6 -
          22 +
          Math.sin(x * 0.095 + j * 0.16) *
            (8 + 46 * Math.exp(-(((x - 180) / 48) ** 2)));
      d += (x ? "L" : "M") + x + " " + y.toFixed(1);
    }
    paths += '<path d="' + d + '"/>';
  }
  return (
    '<svg viewBox="0 0 360 142" preserveAspectRatio="none" stroke="currentColor" stroke-width=".9" fill="none">' +
    paths +
    "</svg>"
  );
}
const featured = publishedProjects.slice(0, 3).map((p, i) => ({
  ...p,
  title: ["GeoSentinel-NER", "Vibe Guider", "Predictronics AI"][i],
  accent: ["#ff8045", "#ba9dff", "#70e6ca"][i],
  summary: [
    "Maps landslide risk across Northeast India.",
    "Runs AI workflows locally with Ollama.",
    "Charts equipment readings from CSV files or a live gateway.",
  ][i],
  description: [
    "Weather reports, satellite observations, sensors and local reports feed into a single map. The platform combines these signals to flag areas at risk and send alerts.",
    "A React workspace for working with language models on your own computer. Ollama handles local inference, so you can use a model running on your machine.",
    "Upload a CSV or connect a REST gateway to inspect equipment health over time. The charts use the timestamps in each reading, so you can trace a change back to its source.",
  ][i],
}));
const dialog = document.querySelector("dialog");
const artwork = (i) =>
  `<div class="art" style="color:${featured[i].accent}" aria-hidden="true">${art(i)}</div>`;
function showProject(i) {
  const p = featured[i];
  $("content").innerHTML =
    `${artwork(i)}<h3 id="projectTitle">${p.title}</h3><p>${p.description}</p><div class="tags">${p.stack}</div>
 <div class="actions"><a class="btn primary" href="${p.url}">View code ↗</a>${p.demo ? '<a class="btn" href="' + p.demo + '">Live demo ↗</a>' : ""}</div>`;
  dialog.showModal();
}
$("close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
$("cards").innerHTML = featured
  .map(
    (p, i) =>
      `<button class="card" aria-haspopup="dialog">${artwork(i)}<strong>${p.title} <span>↗</span></strong><span class="description">${p.summary}</span><span class="tags">${p.stack}</span></button>`,
  )
  .join("");
document
  .querySelectorAll(".card")
  .forEach((el, i) => (el.onclick = () => showProject(i)));
$("extra").innerHTML = [
  ...publishedProjects.slice(4),
  publishedProjects[3],
  {
    name: "Lavanya Bangles",
    detail: "A 3D storefront for handcrafted jewellery",
    url: "https://github.com/jithinseemakurthi/lavanya-bangles",
  },
  ...projects,
]
  .map(
    (p) =>
      `<article>${p.url ? '<a href="' + p.url + '">' + p.name + " ↗</a>" : p.title + " <small>Concept</small>"}<p>${p.description || p.detail}</p></article>`,
  )
  .join("");
$("skills").innerHTML = skillGroups
  .map(
    (g, i) =>
      `<article><h4>${["Web development", "AI & data", "Electronics"][i]}</h4><div>${[...g.skills, ...[["Three.js"], ["FastAPI", "PostGIS"], ["Circuit design"]][i]].map((s) => "<code>" + s + "</code>").join("")}</div></article>`,
  )
  .join("");
function menu(open) {
  $("links").classList.toggle("expanded", open);
  $("menu").setAttribute("aria-expanded", String(open));
}
$("menu").onclick = () => menu(!$("links").classList.contains("expanded"));
document.addEventListener("click", (e) => {
  if (!e.target.closest("#menu")) menu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("links").classList.contains("expanded")) {
    menu(false);
    $("menu").focus();
  }
});

$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(
      document.querySelector(".email").textContent.trim(),
    );
    $("copy").nextElementSibling.textContent = " Copied!";
  } catch {
    window.prompt(
      "Copy email",
      document.querySelector(".email").textContent.trim(),
    );
  }
};
const stage = $("stage"),
  scene = new T.Scene(),
  cam = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 100);
cam.position.set(0, 3.5, 13);
cam.lookAt(0, 0, 0);
let renderer;
try {
  renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
} catch {}
if (renderer) boot();
else {
  stage.querySelector("img").hidden = false;
  stage.removeAttribute("tabindex");
  stage.removeAttribute("aria-label");
  stage.style.touchAction = "auto";
  document.querySelector(".controls").hidden = true;
  document.querySelector(".controls").style.display = "none";
}
function boot() {
  stage.append(renderer.domElement);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const group = new T.Group();
  scene.add(group);
  const cream = 0xede0c8,
    trim = 0xb4a995,
    ink = 0x28252a,
    orange = 0xff5816;
  function mesh(geo, color, x, y, z, parent = group) {
    let m = new T.Mesh(
      geo,
      color.isMaterial
        ? color
        : new T.MeshStandardMaterial({ color, roughness: 0.61 }),
    );
    m.position.set(x, y, z);
    parent.add(m);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
  function box(w, h, d, x, y, z, c, r = 0.025, parent) {
    return mesh(new RoundedBoxGeometry(w, h, d, 3, r), c, x, y, z, parent);
  }
  const cabinet = new T.Group();
  group.add(cabinet);
  cabinet.position.set(0, 0.28, -0.63);
  const part = (w, h, d, x, y, z, c, r) => box(w, h, d, x, y, z, c, r, cabinet);
  part(3.55, 3.85, 2.6, 0, 0, 0, 0xcdbfa9, 0.18);
  part(3.59, 3.9, 0.12, 0, 0, 1.09, 0x685e53, 0.055);
  part(3.68, 3.96, 0.56, 0, 0, 1.4, cream, 0.19);
  part(3.22, 2.68, 0.15, 0, 0.37, 1.69, trim, 0.075);
  part(3.08, 2.54, 0.16, 0, 0.37, 1.76, 0x51483e, 0.08);
  part(2.94, 2.4, 0.2, 0, 0.37, 1.83, 0x19171a, 0.1);
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 512;
  const ctx = c.getContext("2d"),
    tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  let mode = 0,
    dirty = true;
  function draw(blink = false) {
    const grad = ctx.createRadialGradient(320, 245, 5, 320, 245, 390);
    grad.addColorStop(0, "#482619");
    grad.addColorStop(1, "#110f11");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 512);
    ctx.fillStyle = "#ff8b42";
    ctx.shadowColor = "#ff580b";
    ctx.shadowBlur = 24;
    if (mode === 0) {
      for (let x of [213, 385])
        ctx.fillRect(x, blink ? 212 : 153, 42, blink ? 16 : 91);
      for (let [x, y, w] of [
        [210, 294, 31],
        [240, 324, 31],
        [270, 350, 100],
        [369, 324, 31],
        [399, 294, 31],
      ])
        ctx.fillRect(x, y, w, 30);
    } else {
      ctx.textAlign = "center";
      const color = featured[mode - 1].accent;
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.font = "bold 61px monospace";
      ctx.fillText(
        ["", "GeoSentinel", "Vibe Guider", "Predictronics"][mode],
        320,
        311,
      );
      ctx.font = "30px monospace";
      ctx.fillText(
        ["", "LANDSLIDE ALERTS", "LOCAL AI", "TELEMETRY"][mode],
        320,
        369,
      );
      const glyph = [
        "",
        [
          "0000000100000",
          "0000001110000",
          "0001001011000",
          "0011010001100",
          "0111110000110",
          "1100000000011",
          "1111111111111",
        ],
        [
          "0001000001000",
          "0000111110000",
          "0011111111100",
          "0110011100110",
          "1111111111111",
          "1011111111101",
          "1001000001001",
        ],
        [
          "0000010000000",
          "0000010000000",
          "0000101001000",
          "1111101010111",
          "0000001010000",
          "0000000100000",
          "0000000100000",
        ],
      ][mode];
      glyph.forEach((row, j) =>
        [...row].forEach((v, k) => {
          if (v === "1") ctx.fillRect(216 + k * 16, 106 + j * 16, 16, 16);
        }),
      );
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#0c080a44";
    for (let y = 0; y < 512; y += 6) ctx.fillRect(0, y, 640, 2);
    tex.needsUpdate = true;
    dirty = true;
  }
  draw();
  const screen = new T.PlaneGeometry(2.77, 2.22, 48, 40),
    pos = screen.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i),
      y = pos.getY(i);
    pos.setXYZ(
      i,
      x * (1 - 0.038 * y * y),
      y * (1 - 0.024 * x * x),
      0.13 * (1 - (x / 1.4) ** 2) * (1 - (y / 1.12) ** 2),
    );
  }
  mesh(screen, new T.MeshBasicMaterial({ map: tex }), 0, 0.37, 1.94, cabinet);
  part(1.36, 0.14, 0.04, 0.76, -1.38, 1.687, 0x81786a);
  part(1.25, 0.068, 0.04, 0.76, -1.38, 1.71, ink);
  part(0.33, 0.33, 0.06, -1.3, -1.38, 1.69, orange, 0.04);
  for (let j = 0; j < 3; j++)
    part(0.032, 0.18, 0.02, -1.38 + j * 0.08, -1.38, 1.729, ink).rotation.z =
      -0.35;
  part(
    0.16,
    0.056,
    0.04,
    -0.87,
    -1.42,
    1.7,
    new T.MeshBasicMaterial({ color: 0xff6821 }),
  );
  for (let k of [-1, 1]) {
    for (let j = 0; j < 10; j++)
      part(0.04, 0.7, 0.073, 1.771 * k, 1.23, -0.91 + j * 0.149, 0x49433c);
    for (let j = 0; j < 5; j++)
      part(0.04, 0.065, 1.35, 1.771 * k, -1.4 + j * 0.14, -0.22, 0x6c6154);
  }
  part(3.26, 0.32, 2.55, 0, -2, 0.2, 0x9b907d, 0.08);
  part(3.45, 0.19, 2.66, 0, -2.19, 0.2, cream, 0.06);
  const kb = new T.Group();
  group.add(kb);
  kb.position.set(-0.12, -1.86, 2.11);
  kb.rotation.x = 0.13;
  box(3.64, 0.22, 1.35, 0, 0, 0, cream, 0.08, kb);
  box(3.43, 0.06, 1.17, 0, 0.115, 0, ink, 0.03, kb);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 12; i++) {
      if (j === 3 && i > 2 && i < 9) continue;
      let wide = j === 3 && i === 2;
      box(
        wide ? 1.94 : 0.255,
        0.17,
        0.247,
        (i - 5.5 + (wide ? 3 : 0)) * 0.28,
        0.2,
        (j - 1.5) * 0.28,
        (i === 0 && j === 0) || (i === 11 && j === 2)
          ? orange
          : i === 0 || i === 11 || (j === 3 && !wide)
            ? trim
            : 0xfff2da,
        0.038,
        kb,
      );
    }
  box(0.63, 0.34, 0.98, 2.39, -1.87, 1.81, cream, 0.16).rotation.y = -0.14;
  box(0.57, 0.03, 0.025, 2.41, -1.697, 1.62, ink);
  function cable(arr) {
    mesh(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(arr.map((v) => new T.Vector3(...v))),
        64,
        0.044,
        10,
        false,
      ),
      0x87817b,
      0,
      0,
      0,
    );
  }
  cable([
    [2.45, -1.9, 1.44],
    [2.8, -1.95, 0.46],
    [2.63, -1.94, -0.54],
    [1.44, -1.84, -1],
  ]);
  cable([
    [-1.5, -1.85, 1.55],
    [-2.28, -1.92, 1.04],
    [-2.25, -1.92, 0.12],
    [-1.47, -1.9, -0.4],
  ]);
  scene.add(new T.HemisphereLight(0xfff7ec, 0x9674ff, 1.36));
  const sun = new T.DirectionalLight(0xffede0, 2.05);
  sun.position.set(-4, 7, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.014;
  scene.add(sun);
  const rim = new T.DirectionalLight(0xfb66c7, 2.3);
  rim.position.set(3, 4, -4);
  scene.add(rim);
  const floor = mesh(
    new T.PlaneGeometry(18, 18),
    new T.ShadowMaterial({ opacity: 0.19 }),
    0,
    -2.04,
    0,
    scene,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  let yaw = -0.49,
    pitch = 0.048,
    drag = null;
  group.rotation.order = "YXZ";
  group.rotation.y = yaw;
  group.rotation.x = pitch;
  let game = null;
  function resize() {
    let a = stage.clientWidth / stage.clientHeight,
      h = game ? Math.max(3.36, 3.5 / a) / 2 : Math.max(6.77, 7.35 / a) / 2;
    Object.assign(cam, { left: -h * a, right: h * a, top: h, bottom: -h });
    cam.updateProjectionMatrix();
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  }
  new ResizeObserver(resize).observe(stage);
  resize();
  function select(modeIndex) {
    mode = modeIndex;
    yaw = -0.49 + Math.round(yaw / (Math.PI * 2)) * Math.PI * 2;
    pitch = 0.048;
    draw();
    $("hint").hidden = !!mode;
    $("open").hidden = !mode;
    $("open").textContent = mode ? featured[mode - 1].title + " ↗" : "";
  }
  function swap() {
    select((mode + 1) % 4);
  }
  $("swap").onclick = swap;
  $("open").onclick = () => showProject(mode - 1);
  $("reset").onclick = () => select(0);

  const basePosition = cam.position.clone();
  function play() {
    drag = null;
    game = {
      score: 0,
      x: 320,
      star: 320,
      y: 55,
      miss: 0,
      time: 0,
      over: false,
    };
    group.position.y = 0;
    group.rotation.set(0, 0, 0);
    yaw = pitch = 0;
    cam.position.set(0, 0.65, 13);
    cam.lookAt(0, 0.65, 0);
    $("gamebar").hidden = false;
    $("again").hidden = true;
    $("status").textContent = "Drag or use ← →";
    document.querySelector(".controls").hidden = true;
    stage.parentElement.classList.add("playing");
    stage.focus({ preventScroll: true });
    if (innerWidth <= 760 || stage.getBoundingClientRect().top < 0)
      stage.scrollIntoView({ block: "center", behavior: "instant" });
    resize();
  }
  function leave() {
    game = null;
    cam.position.copy(basePosition);
    cam.lookAt(0, 0, 0);
    $("gamebar").hidden = true;
    document.querySelector(".controls").hidden = false;
    stage.parentElement.classList.remove("playing");
    select(0);
    resize();
    stage.focus({ preventScroll: true });
  }
  $("play").hidden = false;
  $("play").onclick = play;
  $("again").onclick = play;
  $("exit").onclick = leave;
  document.addEventListener("keydown", (e) => {
    if (!game) return;
    if (e.key === "Escape") leave();
    else if (e.key === "Enter" && game.over && e.target === stage) play();
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      game.x = T.MathUtils.clamp(
        game.x + (e.key === "ArrowLeft" ? -44 : 44),
        60,
        580,
      );
    }
  });
  function steer(e) {
    const bounds = stage.getBoundingClientRect();
    game.x = T.MathUtils.clamp(
      320 +
        ((((e.clientX - bounds.left) / bounds.width - 0.5) * cam.right * 2) /
          2.77) *
          640,
      60,
      580,
    );
  }
  function tick(t) {
    const g = game;
    if (!g || g.over) return;
    const dt = Math.min(0.05, (t - g.time) / 1000);
    g.time = t;
    g.y += dt * Math.min(480, 190 + g.score * 17);
    if (g.y >= 407) {
      if (Math.abs(g.x - g.star) < 75) g.score++;
      else g.miss++;
      g.star = 64 + Math.random() * 512;
      g.y = 68;
      if (g.miss >= 3) {
        g.over = true;
        $("again").hidden = false;
        $("status").textContent = "Score " + g.score;
      }
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#100921";
    ctx.fillRect(0, 0, 640, 512);
    ctx.fillStyle = "#8259ab";
    for (let i = 0; i < 64; i++)
      ctx.fillRect((i * 173) % 640, (i * 97 + t * 0.045) % 512, 3, 3);
    ctx.fillStyle = "#ffe0a1";
    ctx.font = "bold 30px monospace";
    ctx.textAlign = "center";
    ctx.fillText("SCORE " + g.score + "    LIVES " + (3 - g.miss), 320, 54);
    ctx.shadowBlur = 18;
    ctx.shadowColor = "#ff7d34";
    ctx.fillStyle = "#ffd164";
    if (g.over) {
      ctx.font = "bold 60px monospace";
      ctx.fillText("GAME OVER", 320, 262);
    } else {
      [
        "0001000",
        "0011100",
        "1111111",
        "0111110",
        "0111110",
        "0100010",
      ].forEach((line, j) =>
        [...line].forEach((b, i) => {
          if (b === "1")
            ctx.fillRect(g.star - 21 + i * 6, g.y - 18 + j * 6, 6, 6);
        }),
      );
      ctx.fillStyle = "#86ffef";
      ctx.shadowColor = "#3aeaff";
      ctx.fillRect(g.x - 58, 430, 116, 14);
      ctx.fillRect(g.x - 58, 412, 12, 19);
      ctx.fillRect(g.x + 46, 412, 12, 19);
    }
    ctx.shadowBlur = 0;
    tex.needsUpdate = true;
    dirty = true;
  }
  const params = new URLSearchParams(location.search);
  const slot = Number(params.get("project"));
  if (slot >= 1 && slot <= 3 && Number.isInteger(slot)) select(slot);
  if (params.has("play")) play();

  stage.onpointerdown = (e) => {
    if (game) {
      stage.setPointerCapture(e.pointerId);
      return steer(e);
    }
    drag = [e.clientX, e.clientY, yaw, pitch];
    stage.setPointerCapture(e.pointerId);
  };
  stage.onpointermove = (e) => {
    if (game) return steer(e);
    if (drag) {
      yaw = drag[2] + (e.clientX - drag[0]) * 0.012;
      pitch = T.MathUtils.clamp(
        drag[3] + (e.clientY - drag[1]) * 0.009,
        -0.27,
        0.39,
      );
    }
  };
  stage.onpointerup = (e) => {
    if (game) return;
    if (drag && Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 5)
      swap();
    drag = null;
  };
  stage.onpointercancel = () => (drag = null);
  stage.onkeydown = (e) => {
    if (game) return;
    if (e.key === "Enter") swap();
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      yaw += { ArrowLeft: -0.25, ArrowRight: 0.25 }[e.key] || 0;
      pitch = T.MathUtils.clamp(
        pitch + ({ ArrowUp: 0.15, ArrowDown: -0.15 }[e.key] || 0),
        -0.27,
        0.39,
      );
    }
  };
  const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (!reduced)
    setInterval(() => {
      if (!game && !mode && !document.hidden) {
        draw(true);
        setTimeout(() => {
          if (!game) draw();
        }, 140);
      }
    }, 4700);
  let last = -40;
  let visible = true;
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    dirty = true;
  }).observe(stage);
  new ResizeObserver(() => {
    dirty = true;
  }).observe(stage);
  function animate(t) {
    if (
      !visible ||
      document.querySelector("dialog").open ||
      (!game &&
        reduced &&
        !dirty &&
        group.rotation.y === yaw &&
        group.rotation.x === pitch)
    ) {
      requestAnimationFrame(animate);
      return;
    }

    if (t - last < 32 && !drag) {
      requestAnimationFrame(animate);
      return;
    }
    dirty = false;
    last = t;
    group.rotation.y += (yaw - group.rotation.y) * (reduced ? 1 : 0.24);
    group.rotation.x += (pitch - group.rotation.x) * (reduced ? 1 : 0.24);
    if (game) tick(t);
    else if (!reduced) group.position.y = 0.035 * Math.sin(t * 0.0016);
    if (reduced) {
      group.rotation.y = yaw;
      group.rotation.x = pitch;
    }
    renderer.render(scene, cam);
    requestAnimationFrame(animate);
  }
  animate(0);
}
