import { useEffect, useRef } from "react";
import { scroll } from "./scroll";

type Stream = {
  x: number;
  y: number;
  born: number;
  digits: string;
  orange: boolean;
};

export default function BinaryTrail() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      previous: { x: number; y: number; t: number } | null = null;
    let columns: Stream[] = [];
    function resize() {
      const dpr = Math.min(2, devicePixelRatio);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.font = "bold 14px monospace";
      previous = null;
    }
    function draw(now: number) {
      frame = 0;
      ctx!.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      if (scroll.p < 0.54 || scroll.p > 2.96 || motion.matches) columns = [];
      columns = columns.filter((c) => now - c.born < 1750);
      for (const c of columns) {
        const age = (now - c.born) / 1750;
        const y = c.y + age * 132;
        for (let j = 0; j < c.digits.length; j++) {
          ctx!.globalAlpha =
            Math.max(0, Math.min(1, (1 - age) * 2.1)) * (0.62 - j * 0.025);
          ctx!.fillStyle =
            j === 0 ? "#c6cbd2" : c.orange ? "#db5a13" : "#00c7e1";
          ctx!.fillText(c.digits[j], c.x, y + j * 13);
        }
      }
      if (columns.length) frame = requestAnimationFrame(draw);
    }
    function move(e: PointerEvent) {
      if (
        e.pointerType !== "mouse" ||
        motion.matches ||
        scroll.p < 0.54 ||
        scroll.p > 2.96
      )
        return;
      const x = e.clientX,
        y = e.clientY,
        t = performance.now();
      const last = previous && t - previous.t < 180 ? previous : { x, y, t };
      const dist = Math.hypot(x - last.x, y - last.y);
      if (last === previous && dist < 7) return;
      const steps = Math.min(16, Math.max(1, Math.floor(dist / 10)));
      for (let i = 1; i <= steps; i++) {
        const digits = Array.from(
          { length: 5 + Math.floor(Math.random() * 9) },
          () => (Math.random() < 0.5 ? "1" : "0"),
        ).join("");
        columns.push({
          x: last.x + ((x - last.x) * i) / steps,
          y: last.y + ((y - last.y) * i) / steps - 16 + Math.random() * 35,
          born: t,
          digits,
          orange: Math.random() < 0.09,
        });
      }
      columns = columns.slice(-155);
      previous = { x, y, t };
      if (!frame) frame = requestAnimationFrame(draw);
    }
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return <canvas ref={ref} className="binary" aria-hidden />;
}
