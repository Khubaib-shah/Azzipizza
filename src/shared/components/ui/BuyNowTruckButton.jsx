import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

/* ---- easing ------------------------------------------------------------ */
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t;
  const sy = (t) => ((ay * t + by) * t + cy) * t;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 22; i++) {
      const v = sx(t);
      if (Math.abs(v - x) < 1e-5) break;
      if (v < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return sy(t);
  };
}

const OUT = bezier(0.22, 1, 0.36, 1);
const IN_OUT = bezier(0.45, 0, 0.25, 1);
const LAUNCH = bezier(0.55, 0, 0.8, 0.35);
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, k) => a + (b - a) * k;
const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- the beats, in ms -------------------------------------------------- */
const T = {
  labelOut: [0, 240],
  square: [60, 520],
  livery: [300, 640],
  cab: [160, 660],
  wheels: [420, 820],
  lamp: [760, 940],
  drive: [1000, 2100],
};

/* ---- geometry, px ------------------------------------------------------ */
const H = 52;
const CAB_W = 62;
const CAB_H = 46;
const CAB_TUCK = 16;
const WHEEL_R = 10;
const LIFT = 6;
const WHEEL_HIDDEN = -15;

const CSS = `
.ck-root{
  --ck-lit:color-mix(in srgb, var(--ck-livery), #fff 16%);
  --ck-deep:color-mix(in srgb, var(--ck-livery), #000 28%);
  --ck-cream:#f3ead6; --ck-cream-lo:#d9ccb0; --ck-brass:#f59e0b; --ck-brass-lo:#b45309;
  --ck-tyre:#1c1e1f; --ck-tyre-edge:rgb(255 255 255 / .08); --ck-glass:#1f2d2c;
  --ck-ease:cubic-bezier(.22,1,.36,1);
  display:flex; flex-direction:column; align-items:center; width:100%;
  -webkit-font-smoothing:antialiased;
}
.ck-slot{ position:relative; width:100%; height:${H}px; }

.ck-rig{ position:absolute; inset:0; z-index:2; will-change:transform; }
.ck-shadow{
  position:absolute; left:6%; right:-14%; top:calc(100% + ${LIFT + 4}px); height:10px; z-index:0;
  border-radius:50%; background:radial-gradient(closest-side, rgb(10 25 24 / .28), transparent);
  opacity:0;
}

.ck-cab{ position:absolute; z-index:1; left:calc(100% - ${CAB_TUCK}px); top:${H - CAB_H}px; width:${CAB_W}px; height:${CAB_H}px; opacity:0; overflow:visible; }
.ck-wheel{ position:absolute; z-index:2; width:${WHEEL_R * 2}px; height:${WHEEL_R * 2}px; top:${H - WHEEL_R + 3}px; opacity:0; }
.ck-wheel svg{ display:block; width:100%; height:100%; }
.ck-spin{ transform-box:fill-box; transform-origin:center; }

.ck-box{
  position:absolute; inset:0; z-index:3; display:block; width:100%; height:100%;
  padding:0; border:0; border-radius:12px; overflow:hidden; cursor:pointer;
  font:inherit; color:#ffffff;
  background:
    linear-gradient(180deg, rgb(255 255 255 / .14), rgb(255 255 255 / 0) 46%),
    linear-gradient(180deg, var(--ck-lit), var(--ck-livery) 52%, var(--ck-deep));
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / .24),
    inset 0 -2px 0 rgb(0 0 0 / .16),
    0 0 0 1px color-mix(in srgb, var(--ck-deep), transparent 35%),
    0 12px 22px -14px color-mix(in srgb, var(--ck-deep), #000 30%);
  -webkit-tap-highlight-color:transparent; touch-action:manipulation;
  transition:transform .35s var(--ck-ease), box-shadow .35s var(--ck-ease), opacity .2s ease;
}
@media (hover:hover){
  .ck-root[data-phase="idle"] .ck-box:not(:disabled):hover{
    transform:translateY(-1px);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / .32),
      inset 0 -2px 0 rgb(0 0 0 / .16),
      0 0 0 1px color-mix(in srgb, var(--ck-deep), transparent 30%),
      0 16px 26px -14px color-mix(in srgb, var(--ck-deep), #000 30%);
  }
  .ck-root[data-phase="idle"] .ck-box:not(:disabled):hover .ck-glyph-lid{ transform:translateY(-1.5px); }
}
.ck-root[data-phase="idle"] .ck-box:not(:disabled):active{ transform:translateY(0) scale(.985); transition-duration:.12s; }
.ck-box:focus-visible{ outline:2px solid var(--ck-livery); outline-offset:3px; }
.ck-box:disabled, .ck-box[aria-disabled="true"]{ cursor:not-allowed; }
.ck-box:disabled{ opacity:0.55; }

.ck-label{
  position:absolute; inset:0; display:flex; align-items:center; justify-content:center; gap:10px;
  font-size:14px; font-weight:600; letter-spacing:-.006em; white-space:nowrap;
}
.ck-label-main{ display:inline-flex; align-items:center; gap:8px; }
.ck-rule{ width:1px; height:16px; background:rgb(255 255 255 / .35); }
.ck-price{ font-weight:600; font-variant-numeric:tabular-nums; letter-spacing:.005em; color:rgb(255 255 255 / .92); }
.ck-glyph{ width:17px; height:17px; overflow:visible; }
.ck-glyph-lid{ transition:transform .35s var(--ck-ease); }

.ck-livery{ position:absolute; inset:0; opacity:0; pointer-events:none; }
.ck-door{ position:absolute; top:6px; bottom:8px; width:1px; background:rgb(0 0 0 / .22); box-shadow:1px 0 0 rgb(255 255 255 / .1); }
.ck-stripe{ position:absolute; left:24px; right:24px; bottom:13px; height:2px; border-radius:2px; background:linear-gradient(90deg, var(--ck-brass-lo), var(--ck-brass) 30%, var(--ck-brass)); }
.ck-stripe::after{ content:""; position:absolute; left:0; right:0; top:4px; height:1px; background:color-mix(in srgb, var(--ck-brass), transparent 55%); }
.ck-plate{
  position:absolute; left:26px; top:11px; display:flex; align-items:baseline; gap:6px;
  font-size:10px; font-weight:700; letter-spacing:.09em; text-transform:uppercase; color:var(--ck-cream);
}

.ck-kerb{
  position:absolute; z-index:1; left:-8%; right:-8%; top:calc(100% + ${LIFT + 8}px); height:1px; opacity:0;
  background:linear-gradient(90deg, transparent, currentColor 22%, currentColor 78%, transparent);
}
.ck-lines{ position:absolute; z-index:0; right:calc(100% + 8px); top:10px; width:50px; height:32px; opacity:0; }
.ck-lines i{ position:absolute; right:0; height:1.5px; border-radius:2px; background:linear-gradient(90deg, transparent, currentColor); }

.ck-sr{ position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; border:0; }

@media (prefers-reduced-motion: reduce){
  .ck-box, .ck-glyph-lid{ transition-duration:.01ms !important; }
}
`;

/* ---- art ---------------------------------------------------------------- */
function Cab({ uid }) {
  return (
    <svg
      viewBox={`0 0 ${CAB_W} ${CAB_H}`}
      width={CAB_W}
      height={CAB_H}
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", overflow: "visible" }}
    >
      <defs>
        <linearGradient id={`${uid}cab`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf5e8" />
          <stop offset=".6" stopColor="var(--ck-cream)" />
          <stop offset="1" stopColor="var(--ck-cream-lo)" />
        </linearGradient>
        <linearGradient id={`${uid}glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b5350" />
          <stop offset="1" stopColor="var(--ck-glass)" />
        </linearGradient>
        <radialGradient id={`${uid}lamp`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff4cf" />
          <stop offset="1" stopColor="var(--ck-brass)" />
        </radialGradient>
      </defs>
      <path
        d="M0 4 H32 Q37 4 40 8 L48 20.5 Q59 22 60 28.5 V41 Q60 43.5 57.5 43.5 H52 A12 12 0 0 0 30.5 43.5 H0 Z"
        fill={`url(#${uid}cab)`}
        stroke="rgb(60 48 28 / .28)"
        strokeWidth=".8"
      />
      <path
        d="M1 5 H31.5 Q36 5 38.5 8.5"
        fill="none"
        stroke="#fff"
        strokeOpacity=".7"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path d="M0 33 H60 V37 H0 Z" fill="var(--ck-livery)" />
      <path d="M0 37 H60 V38 H0 Z" fill="var(--ck-brass)" opacity=".85" />
      <path
        d="M27 8.5 H35 Q37.3 8.5 38.6 10.3 L44.8 20 H27 Z"
        fill={`url(#${uid}glass)`}
      />
      <path d="M32 9 L38.5 19.5" stroke="#fff" strokeOpacity=".22" strokeWidth="2" />
      <path d="M24 5.5 V41" stroke="rgb(60 48 28 / .3)" strokeWidth=".8" />
      <path
        d="M27.5 25 H32"
        stroke="rgb(60 48 28 / .45)"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M44.5 14.5 L48.5 11.5 V16.8"
        fill="none"
        stroke="var(--ck-glass)"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M56.8 24.5 V30.5 M58.5 25 V30.5"
        stroke="rgb(60 48 28 / .35)"
        strokeWidth=".8"
      />
      <rect x="41.5" y="41" width="20" height="3.8" rx="1.9" fill="#2a2b2a" />
      <circle className="ck-lamp-glow" cx="59" cy="28" r="6.5" fill="#ffe6a3" opacity="0" />
      <circle cx="57.8" cy="28" r="2.1" fill={`url(#${uid}lamp)`} />
      <rect x="0" y="11" width="2" height="4.5" rx="1" fill="#c8553a" opacity=".85" />
    </svg>
  );
}

function Wheel({ uid }) {
  return (
    <svg viewBox="0 0 22 22" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${uid}rim`} cx=".38" cy=".34" r=".8">
          <stop offset="0" stopColor="#f0dcaa" />
          <stop offset=".55" stopColor="var(--ck-brass)" />
          <stop offset="1" stopColor="var(--ck-brass-lo)" />
        </radialGradient>
      </defs>
      <circle
        cx="11"
        cy="11"
        r="10.6"
        fill="var(--ck-tyre)"
        stroke="var(--ck-tyre-edge)"
        strokeWidth=".8"
      />
      <circle cx="11" cy="11" r="8.6" fill="none" stroke="#33373a" strokeWidth=".8" />
      <g className="ck-spin">
        <circle cx="11" cy="11" r="6" fill={`url(#${uid}rim)`} />
        {[0, 72, 144, 216, 288].map((a) => (
          <circle
            key={a}
            cx={11 + 3.6 * Math.cos((a * Math.PI) / 180)}
            cy={11 + 3.6 * Math.sin((a * Math.PI) / 180)}
            r=".75"
            fill="#5d4824"
          />
        ))}
        <circle cx="11" cy="11" r="1.6" fill="#3a2e18" />
      </g>
    </svg>
  );
}

function Glyph() {
  return (
    <svg
      className="ck-glyph"
      viewBox="0 0 18 18"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path d="M3 7.5 H15 V15 Q15 16 14 16 H4 Q3 16 3 15 Z" />
      <path d="M9 7.5 V16" strokeOpacity=".55" />
      <g className="ck-glyph-lid">
        <path d="M2 4.5 H16 V7.5 H2 Z" />
        <path
          d="M9 4.5 Q7.4 1.6 5.6 2.6 Q4.6 3.6 9 4.5 Q13.4 3.6 12.4 2.6 Q10.6 1.6 9 4.5"
          strokeWidth="1.2"
        />
      </g>
    </svg>
  );
}

/**
 * Animated "Place Order" button that transforms into a delivery truck and drives off.
 * Silent (no Web Audio), no built-in tracking slip or reset UI.
 * Calls `beforeOrder()` synchronously before animating; if it returns false, animation is skipped.
 * Runs `onOrder()` in parallel with the truck animation, then calls `onComplete(result)` once both succeed.
 */
const BuyNowTruckButton = forwardRef(function BuyNowTruckButton(
  {
    label = "Place Order",
    price = "",
    plateText = "AZZIPIZZA",
    accent = "#dc2626",
    disabled = false,
    beforeOrder,
    onOrder,
    onComplete,
    className = "",
  },
  ref
) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [phase, setPhase] = useState("idle");
  const [live, setLive] = useState("");

  const rigRef = useRef(null);
  const kerbRef = useRef(null);
  const runRef = useRef(0);
  const rafRef = useRef(0);

  const paint = useCallback((t, travel) => {
    const rig = rigRef.current;
    if (!rig) return;
    const seg = (r, e = OUT) => e(clamp((t - r[0]) / (r[1] - r[0])));
    const labelK = seg(T.labelOut, IN_OUT);
    const squareK = seg(T.square);
    const liveryK = seg(T.livery);
    const cabK = seg(T.cab);
    const wheelK = seg(T.wheels);
    const lampK = seg(T.lamp, IN_OUT);
    const driveK = seg(T.drive, LAUNCH);
    const runX = driveK * travel;
    const linesK =
      clamp((t - T.drive[0]) / 160) *
      (1 - clamp((t - T.drive[0] - 260) / 360));

    const box = rig.querySelector(".ck-box");
    const lbl = rig.querySelector(".ck-label");
    const livery = rig.querySelector(".ck-livery");
    const cab = rig.querySelector(".ck-cab");
    const glow = rig.querySelector(".ck-lamp-glow");
    const shadow = rig.querySelector(".ck-shadow");
    const lines = rig.querySelector(".ck-lines");

    rig.style.transform = `translate3d(${lerp(0, -(CAB_W - CAB_TUCK) / 2, cabK) + runX}px, ${-LIFT * wheelK}px, 0)`;
    if (box) {
      box.style.borderRadius = `${lerp(12, 8, squareK)}px ${lerp(12, 5, squareK)}px ${lerp(12, 5, squareK)}px ${lerp(12, 8, squareK)}px`;
    }
    if (lbl) {
      lbl.style.opacity = String(1 - labelK);
      lbl.style.transform = `translateY(${-10 * labelK}px)`;
    }
    if (livery) livery.style.opacity = String(liveryK);
    const cabX = lerp(-CAB_W + 6, 0, cabK);
    if (cab) {
      cab.style.opacity = String(clamp(cabK * 3));
      cab.style.transform = `translateX(${cabX}px)`;
    }
    if (glow) glow.setAttribute("opacity", String(0.55 * lampK));
    if (shadow) shadow.style.opacity = String(wheelK);
    if (lines) lines.style.opacity = String(0.55 * linesK);

    const spin = ((runX / WHEEL_R) * 180) / Math.PI;
    rig.querySelectorAll(".ck-wheel").forEach((w) => {
      const front = w.dataset.front === "1";
      w.style.opacity = String(clamp(wheelK * 4));
      w.style.transform = `translate(${front ? cabX : 0}px, ${lerp(WHEEL_HIDDEN, LIFT, wheelK)}px)`;
      const s = w.querySelector(".ck-spin");
      if (s) s.style.transform = `rotate(${spin}deg)`;
    });
  }, []);

  const resetVisuals = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    paint(0, 0);
    if (kerbRef.current) {
      kerbRef.current.style.transition = "none";
      kerbRef.current.style.opacity = "0";
    }
    setPhase("idle");
    setLive("");
  }, [paint]);

  const triggerOrder = useCallback(async () => {
    if (disabled || phase !== "idle") return;

    if (beforeOrder && beforeOrder() === false) {
      return;
    }

    const run = ++runRef.current;
    const alive = () => runRef.current === run;

    setLive("Placing your order");

    const work = Promise.resolve(onOrder?.()).catch(() => null);

    if (reducedMotion()) {
      setPhase("driving");
      const result = await work;
      if (!alive()) return;
      if (result) {
        setPhase("done");
        onComplete?.(result);
      } else {
        resetVisuals();
      }
      return;
    }

    setPhase("fitting");
    const slot = rigRef.current?.parentElement;
    const rect = slot?.getBoundingClientRect();
    const travel = rect ? window.innerWidth - rect.left + 80 : 900;

    if (kerbRef.current) {
      kerbRef.current.style.transition = "opacity .6s cubic-bezier(.22,1,.36,1) .4s";
      kerbRef.current.style.opacity = ".18";
    }

    window.setTimeout(() => {
      if (alive()) setPhase("driving");
    }, T.drive[0]);

    const start = performance.now();
    await new Promise((resolve) => {
      const frame = (now) => {
        if (!alive()) return resolve();
        const t = now - start;
        paint(t, travel);
        if (t < T.drive[1]) {
          rafRef.current = requestAnimationFrame(frame);
        } else {
          resolve();
        }
      };
      rafRef.current = requestAnimationFrame(frame);
    });

    if (!alive()) return;
    if (kerbRef.current) kerbRef.current.style.opacity = "0";

    const result = await work;
    if (!alive()) return;

    if (result) {
      setPhase("done");
      onComplete?.(result);
    } else {
      resetVisuals();
    }
  }, [beforeOrder, disabled, onComplete, onOrder, paint, phase, resetVisuals]);

  useImperativeHandle(
    ref,
    () => ({
      trigger: triggerOrder,
      reset: resetVisuals,
    }),
    [resetVisuals, triggerOrder]
  );

  useEffect(
    () => () => {
      runRef.current++;
      cancelAnimationFrame(rafRef.current);
    },
    []
  );

  const busy = phase !== "idle";
  const gone = phase === "done";

  return (
    <div
      className={`ck-root ${className}`}
      data-phase={phase}
      style={{ "--ck-livery": accent }}
    >
      <style>{CSS}</style>

      <div className="ck-slot">
        <span ref={kerbRef} className="ck-kerb text-slate-400" aria-hidden="true" />

        <div
          ref={rigRef}
          className="ck-rig"
          style={{ visibility: gone ? "hidden" : undefined }}
        >
          <span className="ck-shadow" aria-hidden="true" />
          <span className="ck-lines text-slate-400" aria-hidden="true">
            <i style={{ top: 4, width: 34 }} />
            <i style={{ top: 14, width: 50 }} />
            <i style={{ top: 24, width: 28 }} />
          </span>
          <span className="ck-cab" aria-hidden="true">
            <Cab uid={uid} />
          </span>
          <span className="ck-wheel" style={{ left: 36 - WHEEL_R }} aria-hidden="true">
            <Wheel uid={`${uid}a`} />
          </span>
          <span className="ck-wheel" style={{ left: 60 - WHEEL_R }} aria-hidden="true">
            <Wheel uid={`${uid}b`} />
          </span>
          <span
            className="ck-wheel"
            data-front="1"
            style={{ left: `calc(100% - ${CAB_TUCK}px + ${41 - WHEEL_R}px)` }}
            aria-hidden="true"
          >
            <Wheel uid={`${uid}c`} />
          </span>

          <button
            type="button"
            className="ck-box"
            onClick={triggerOrder}
            disabled={disabled}
            aria-disabled={busy || disabled}
            aria-label={price ? `${label}, ${price}` : label}
            tabIndex={gone ? -1 : undefined}
          >
            <span className="ck-livery" aria-hidden="true">
              <span className="ck-door" style={{ left: 11 }} />
              <span className="ck-door" style={{ left: 17 }} />
              <span className="ck-plate">{plateText}</span>
              <span className="ck-stripe" />
            </span>
            <span className="ck-label" aria-hidden="true">
              <span className="ck-label-main">
                <Glyph />
                {label}
              </span>
              {price && (
                <>
                  <span className="ck-rule" />
                  <span className="ck-price">{price}</span>
                </>
              )}
            </span>
          </button>
        </div>
      </div>

      <p className="ck-sr" aria-live="polite">
        {live}
      </p>
    </div>
  );
});

export default BuyNowTruckButton;
