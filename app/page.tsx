"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { scroll } from "../components/scroll";
import BinaryTrail from "../components/BinaryTrail";
import Details from "../components/Details";

const Scene = dynamic(() => import("../components/Scene"), { ssr: false });
const chapters = [
  ["Demand", 1],
  ["Proof", 4],
  ["Position zero", 12],
  ["Calculator", 14],
  ["Method", 16],
  ["Services", 19],
] as const;
const projects = [
  ["Cognexa", "AI business automation", "Work smarter.", "#7266ff"],
  ["Tiny Homes SA", "Online quotes", "Small houses and big dreams.", "#bb692f"],
  ["Otaku Kulture", "Online orders", "OTAKU KULTURE", "#cb3898"],
  ["Cape Bites", "WhatsApp bookings", "Fresh from the Cape.", "#ea5940"],
  ["Viral Socks", "Online store", "STEP LOUD.", "#2055ff"],
  ["Austek Engineering", "Quote requests", "Built for industry.", "#d59026"],
  ["Peak Leads", "Booked calls", "Welds that hold.", "#1363de"],
];
const services = [
  [
    "Web development",
    "Websites built for leads",
    "Fast, hand-built websites and landing pages. See which pages bring in calls, quote requests and bookings.",
  ],
  [
    "Search",
    "Search & AI visibility",
    "Reach people searching for your service on Google, ChatGPT and Perplexity. Give each location and service a clear page.",
  ],
  [
    "Lead systems",
    "Cognexa",
    "Connect your website, WhatsApp and sales pipeline. Route enquiries to the right person and follow up while the lead is warm.",
  ],
];
function Calculator() {
  const [values, set] = useState([2500, 30, 15]);
  const [price, count, rate] = values;
  const money = (n: number) => "R" + Math.round(n).toLocaleString("en-US");
  const annual = price * count * rate * 0.12;
  return (
    <div className="calc">
      <small>Free tool</small>
      <h2>
        How much revenue are
        <br />
        missed leads costing you?
      </h2>
      <p>
        Set your own three numbers to see what a month of qualified leads would
        be worth to your business.
      </p>
      {[
        "What’s a new customer worth to you?",
        "How many qualified leads a month?",
        "What share of those do you close?",
      ].map((label, i) => {
        const max = [20000, 100, 50][i],
          min = [500, 1, 1][i];
        const format = (n: number) =>
          i === 0 ? money(n) : n + (i === 2 ? "%" : "");
        return (
          <label key={label}>
            {label}
            <b>{format(values[i])}</b>
            <input
              style={
                {
                  "--amount": ((values[i] - min) * 100) / (max - min) + "%",
                } as React.CSSProperties
              }
              type="range"
              min={min}
              max={max}
              step={i === 0 ? 100 : 1}
              value={values[i]}
              onChange={(e) =>
                set(values.map((v, j) => (i === j ? +e.target.value : v)))
              }
            />
            <span>
              {format(min)} <i>{format(max)}</i>
            </span>
          </label>
        );
      })}
      <output>
        <strong>{money(annual)}</strong> /year
      </output>
      <p>
        {money(annual / 12)} a month at the close rate you entered. This is an
        estimate.
      </p>
      <a href="#contact">Talk through your numbers ↗</a>
    </div>
  );
}
export default function Page() {
  const track = useRef<HTMLDivElement>(null);
  const [open, toggle] = useState(false);
  const [active, setActive] = useState(-1);
  const [paused, pause] = useState(false);
  const [running, run] = useState(true);
  useEffect(() => {
    const root = track.current!;
    const stage = root.firstElementChild as HTMLElement;
    const layers = Array.from(
      root.querySelectorAll<HTMLElement>("[data-start]"),
    );
    const cards = Array.from(root.querySelectorAll<HTMLElement>(".screen"));
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const world = stage.querySelector<HTMLElement>(".world")!;
    const labels = Array.from(stage.querySelectorAll<HTMLElement>(".caption"));
    let eased = -1,
      last = 0;
    function draw() {
      frame = 0;
      const rect = root.getBoundingClientRect();
      const target = Math.max(
        0,
        Math.min(25, (-rect.top * 25) / (rect.height - stage.offsetHeight)),
      );
      const now = performance.now();
      const dt = Math.min(55, now - last);
      last = now;
      if (
        motion.matches ||
        eased < 0 ||
        Math.abs(target - eased) > 1.5 ||
        Math.abs(target - eased) < 0.001
      )
        eased = target;
      else {
        eased += (target - eased) * (1 - Math.exp(-dt / 85));
        frame = requestAnimationFrame(draw);
      }
      const p = (scroll.p = eased);
      const clamp = (v: number) => Math.min(1, Math.max(0, v));
      const demand = clamp((p - 0.52) / 0.33) * clamp((2.83 - p) / 0.45);
      const mask = stage.clientWidth > 900 ? demand : 0;
      world.style.opacity = String(1 - mask);
      world.style.setProperty("--word-opacity", String(clamp(1 - p * 3)));
      pause(mask === 1);
      stage.style.backgroundColor = "#06080a";
      run(rect.bottom > 0 && (p < 11.8 || p > 17.6) && !motion.matches);
      setActive(
        chapters.reduce<number>((a, c, i) => (p >= c[1] - 0.35 ? i : a), -1),
      );
      stage.classList.toggle("light", p >= 11.55 && p < 18.05);
      for (const el of layers) {
        const d = Math.min(
          p - Number(el.dataset.start),
          Number(el.dataset.end) - p,
        );
        const a = Math.min(1, Math.max(0, (d + 0.34) / 0.68));
        el.style.opacity = String(a);
        el.inert = a < 0.5;
        el.style.visibility = a === 0 ? "hidden" : "visible";
        if (!motion.matches)
          el.style.translate =
            "0 " + (1 - a) * (p < Number(el.dataset.start) ? 32 : -32) + "px";
      }
      cards.forEach((el, i) => {
        const d = i - Math.min(6, Math.max(0, (p - 4) * 0.94));
        const distance = Math.abs(d);
        const angle = Math.max(-1.4, Math.min(1.4, d)) * 1.26;
        const x = Math.sin(angle) * 92;
        const z = (Math.cos(angle) - 1) * 65;
        el.style.transform = motion.matches
          ? "none"
          : "translate3d(" +
            x +
            "%,0," +
            z +
            "vw) rotateY(" +
            -angle * 52 +
            "deg)";
        el.style.opacity = String(
          motion.matches
            ? Number(distance < 0.5)
            : clamp(1.52 - distance) * clamp((p - 2.96) * 1.7),
        );
        el.style.zIndex = String(Math.round(100 - distance * 10));
        labels[i].style.opacity = String(clamp((0.55 - distance) * 5));
        labels[i].inert = distance > 0.5;
        el.inert = Math.abs(d) > 0.5;
      });
    }
    const update = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false);
    };
    draw();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("keydown", close);
    motion.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("keydown", close);
      motion.removeEventListener("change", update);
    };
  }, []);
  return (
    <main id="top">
      <div className="track" ref={track}>
        <div className="stage">
          <div className="world">{running && <Scene paused={paused} />}</div>
          <BinaryTrail />
          <div className="wash" data-start="11.55" data-end="18.05" />
          <header>
            <a href="#top" className="brand">
              <b>X</b> POSITION XERO
            </a>
            <nav className={open ? "open" : ""} onClick={() => toggle(false)}>
              {[
                ["Packages", "contact"],
                ["Blog", "blog"],
                ["Work", "proof"],
                ["About", "about"],
                ["Cognexa", "cognexa"],
              ].map(([title, id]) => (
                <a key={id} href={"#" + id}>
                  {title}
                </a>
              ))}
            </nav>
            <a className="pill" href="#contact">
              WhatsApp us
            </a>
            <button
              aria-label="Menu"
              aria-expanded={open}
              onClick={() => toggle(!open)}
            >
              {open ? (
                "×"
              ) : (
                <>
                  <i />
                  <i />
                </>
              )}
            </button>
          </header>
          <section className="hero layer" data-start="-1" data-end=".58">
            <small>Specialists in</small>
            <h1>
              Web design
              <br />
              <em>and SEO.</em>
            </h1>
            <p>
              Websites that bring in enquiries, and search work that gets you
              found.
            </p>
            <a className="pill" href="#contact">
              See the packages
            </a>
          </section>
          <a
            className="cue layer"
            data-start="-1"
            data-end=".58"
            href="#demand"
          >
            Scroll to explore
          </a>
          <section className="demand layer" data-start=".58" data-end="2.85">
            <h2>
              Right now, someone within{" "}
              <span style={{ whiteSpace: "nowrap" }}>16 km</span> of you is
              searching for exactly what you do.
            </h2>
            <h2>They’ll call whoever looks like the answer.</h2>
            <h2>
              Today that’s an ad, a map pin, and increasingly a sentence an AI
              wrote about your competitor.
            </h2>
            <small>Position zero is where that decision gets made</small>
          </section>
          <section className="gallery layer" data-start="2.85" data-end="11.55">
            {projects.map(([name, label, title, color], i) => (
              <article key={name} className="screen">
                <div style={{ "--ink": color } as React.CSSProperties}>
                  <small>
                    {name} <b>Home　 Work　 About　 Contact</b>
                  </small>
                  <strong>
                    {i === 0 ? (
                      <>
                        AI business <br />
                        automation for <em>South African companies</em>
                      </>
                    ) : (
                      title
                    )}
                  </strong>
                  <p>
                    {
                      [
                        "AI receptionists, WhatsApp chatbots and automated workflows that work around the clock.",
                        "Beautiful modular living, designed around you.",
                        "Discover the latest drops and collections.",
                        "Fresh flavours. Local ingredients.",
                        "Colour for every step.",
                        "Precision fabrication for demanding projects.",
                        "Industrial welding and fabrication.",
                      ][i]
                    }
                  </p>
                  <span>{i === 0 ? "Start your build" : "Explore ↗"}</span>
                  <i style={{ transform: "rotate(" + i * 36 + "deg)" }} />
                </div>
              </article>
            ))}
          </section>
          <div className="captions layer" data-start="3.24" data-end="11.4">
            {projects.map(([name, label]) => (
              <div key={name} className="caption">
                <small>Selected work ↗</small>
                <p>{label}</p>
                <h2>{name}</h2>
              </div>
            ))}
          </div>
          <section className="paper layer" data-start="11.55" data-end="13.15">
            <h2>Position zero</h2>
            {[
              "Every enquiry is tracked.",
              "Reports show cost per lead.",
              "We judge the work by enquiries.",
            ].map((t, i) => (
              <h3 key={t}>
                <small>0{i + 1}</small>
                {t}
              </h3>
            ))}
            <p>
              Position zero is the answer above the answers. That’s where we put
              service businesses.
            </p>
          </section>
          <section className="layer tool" data-start="13.15" data-end="15.25">
            <Calculator />
          </section>
          <section
            className="paper method layer"
            data-start="15.25"
            data-end="18.05"
          >
            <h2>The first 90 days</h2>
            <div>
              {["Audit", "Build", "Compound"].map((t, i) => (
                <article key={t}>
                  <small>
                    0{i + 1} / {t}
                  </small>
                  <p>
                    {
                      [
                        "We review your search visibility, ad accounts and the places enquiries drop off. You keep the findings.",
                        "Tracking, landing pages and campaigns go live week by week. You approve every rand before it goes out.",
                        "Search and AI visibility build over time. Ads can bring in leads while they do.",
                      ][i]
                    }
                  </p>
                </article>
              ))}
            </div>
            <p>Written down before you sign. No twelve-month lock-in.</p>
          </section>
          {services.map(([label, title, text], i) => (
            <section
              key={title}
              className="layer service"
              data-start={18.05 + i * 2.35}
              data-end={18.05 + (i + 1) * 2.35}
            >
              <div aria-hidden>{["HAND-BUILT", "SEARCH", "COGNEXA"][i]}</div>
              <figure aria-hidden>
                <small>{["Peak Leads", "Position Xero", "Cognexa"][i]}</small>
                <strong>
                  {
                    [
                      "Welds that hold.",
                      "Find the answer.",
                      "Automate your workflow.",
                    ][i]
                  }
                </strong>
                <span>{i === 0 ? "Start your build" : "Explore ↗"}</span>
              </figure>
              <small>
                0{i + 1} / {label}
              </small>
              <h2>{title}</h2>
              <p>{text}</p>
            </section>
          ))}
          <aside className="layer" data-start=".58" data-end="26">
            {chapters.map(([name], i) => (
              <a
                key={name}
                aria-current={i === active ? "step" : undefined}
                href={"#" + name.split(" ")[0].toLowerCase()}
              >
                {name}
              </a>
            ))}
          </aside>
          <div className="intro" aria-hidden>
            <b>X</b>
            <p>Web development &amp; SEO for service businesses.</p>
          </div>
        </div>
        {chapters.map(([name, n]) => (
          <span
            key={name}
            className="target"
            id={name.split(" ")[0].toLowerCase()}
            style={{ top: n * 100 + "svh" }}
          />
        ))}
        <span className="target" id="cognexa" style={{ top: "2350svh" }} />
      </div>
      <Details />
    </main>
  );
}

