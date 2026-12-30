// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Low, high, hooked, and then the whole street
  const wy = (x, s) => 100 + s * (1 - ((x - 308) / 240) ** 2);
  function scene(p) {
    const arc = (a, b, x1, y1, h) => { const t = part(p, a, b); return [t, 236 + (x1 - 236) * t, 350 + (y1 - 350) * t - Math.sin(t * Math.PI) * h]; }; let q, rest = [214, 372], hook = false, sg = 26;
    if (p < 0.24) q = arc(0.06, 0.2, 440, 500, 130); else if (p < 0.48) { q = arc(0.28, 0.42, 520, 640, 420); } else { q = arc(0.52, 0.6, 316, 130, 60); hook = q[0] >= 1; }
    if (hook) sg = 48; const y = wy(316, sg), f = part(p, 0.78, 0.9); $("wi").setAttribute("d", `M-20 88Q40 104 68 100Q308 ${100 + sg * 2} 548 100Q580 104 620 88`); const sw = hook ? Math.sin(p * 90) * 13 * (1 - part(p, 0.6, 0.76)) : 0;
    if (q[0] <= 0) $("sh").setAttribute("transform", `translate(236 350) rotate(0)`); else if (hook) $("sh").setAttribute("transform", `translate(316 ${y}) rotate(${sw})`); else $("sh").setAttribute("transform", `translate(${q[1]} ${q[2]}) rotate(${q[0] * 500})`); $("sh").style.opacity = p > 0.21 && p < 0.25 ? 0 : p > 0.43 && p < 0.49 ? 0 : 1;
    const th = q[0] > 0 && q[0] < 0.3 ? -110 : q[0] <= 0 ? -40 : 0; $("ar").setAttribute("transform", `rotate(${th} 28 -154)`); $("kd").setAttribute("transform", `translate(176 ${560 - (hook && p < 0.77 ? Math.abs(Math.sin(p * 80)) * 26 : 0)}) scale(1.05)`);
    const fl = part(p, 0.32, 0.38) * (1 - part(p, 0.62, 0.72)); $("b1").setAttribute("transform", `translate(${400 + fl * 160} ${wy(400, sg) - 12 - fl * 150}) rotate(${fl * -20})`); $("b2").setAttribute("transform", `translate(${190 - fl * 60} ${wy(190, sg) - 10 - fl * 150})`); $("ot").setAttribute("transform", `translate(0 ${(1 - f) * -340 + 10})`); $("b1").style.opacity = 1 - f; $("ne").style.opacity = f; $("ne").setAttribute("transform", "translate(292 244)");
    if (f > 0) { $("b1").style.opacity = 1; $("b1").setAttribute("transform", `translate(${400 - f * 84} ${wy(316, sg) - 10})`); }
  }
  const AT = [0, 0.24, 0.5, 0.77]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
