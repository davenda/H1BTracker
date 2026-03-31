import { useState, useEffect, useContext, createContext } from "react";
import { Tooltip, ResponsiveContainer } from "recharts";

// ── Palettes ──────────────────────────────────────────────────────────────────
const DARK = {
  bg: "#13131f", card: "#1c1c2e", cardAlt: "#22223a",
  border: "#2e2e4a", purple: "#7c4dff", purpleLight: "#a78bfa",
  purpleGlow: "rgba(124,77,255,0.18)", text: "#f0f0ff", muted: "#7b7b9d",
  green: "#22d3a5", red: "#f87171", yellow: "#fbbf24",
  blue: "#60a5fa", orange: "#fb923c",
};
const LIGHT = {
  bg: "#f0f2fa", card: "#ffffff", cardAlt: "#f4f5fb",
  border: "#dde1f0", purple: "#6c3fff", purpleLight: "#5a2ed4",
  purpleGlow: "rgba(108,63,255,0.1)", text: "#1a1a2e", muted: "#6b7280",
  green: "#0fa37a", red: "#dc2626", yellow: "#b45309",
  blue: "#2563eb", orange: "#c2410c",
};
const ThemeCtx = createContext(DARK);
const BreakCtx = createContext({ isMobile: false, isTablet: false });
const C = DARK; // module-level fallback for STATUS_META init

// ── Responsive hook ───────────────────────────────────────────────────────────
function useWindowWidth() {
  const [w, setW] = useState(() => (typeof window !== "undefined" ? window.innerWidth : 900));
  useEffect(() => {
    const handler = () => setW(window.innerWidth);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return w;
}
const CHART_COLORS = ["#7c4dff","#22d3a5","#60a5fa","#fbbf24","#f87171","#fb923c","#ec4899","#a78bfa"];
const STATUS_META = {
  Selected:             { color: C.green,   bg: "rgba(34,211,165,0.12)" },
  Approved:             { color: C.green,   bg: "rgba(34,211,165,0.12)" },
  "Not Selected":       { color: C.red,     bg: "rgba(248,113,113,0.12)" },
  Denied:               { color: C.red,     bg: "rgba(248,113,113,0.12)" },
  Pending:              { color: C.yellow,  bg: "rgba(251,191,36,0.12)" },
  "In Progress":        { color: C.blue,    bg: "rgba(96,165,250,0.12)" },
  "Premium Processing": { color: C.purple,  bg: C.purpleGlow },
  "RFE Received":       { color: C.orange,  bg: "rgba(251,146,60,0.12)" },
  "RFE Responded":      { color: C.yellow,  bg: "rgba(251,191,36,0.12)" },
  "Not Started":        { color: C.muted,   bg: "rgba(123,123,157,0.1)" },
  Withdrawn:            { color: C.muted,   bg: "rgba(123,123,157,0.1)" },
};
const WAGE_LEVELS      = ["Level I","Level II","Level III","Level IV"];
const CAP_TYPES        = ["Regular Cap","Master's Cap"];
const LOTTERY_STATUSES = ["Pending","Selected","Not Selected"];
const PROCESSING_STATUSES = ["Not Started","In Progress","Premium Processing","RFE Received","RFE Responded"];
const FINAL_STATUSES   = ["Pending","Approved","Denied","Withdrawn"];

const STORAGE_KEY     = "h1b_community_v5";
const USER_ID_KEY     = "h1b_user_uuid_v5";

// ── Sample seed data ──────────────────────────────────────────────────────────
const SAMPLE_DATA = [
  { id:"s1",  userId:"seed-01", employer:"Google LLC",              consultant:"Fragomen Del Rey",         wageLevel:"Level IV",  capType:"Regular Cap",   lotteryStatus:"Selected",     processingStatus:"Approved",          finalStatus:"Approved",     notes:"Premium processing filed April 1.",         createdAt:"2026-03-01T10:00:00Z" },
  { id:"s2",  userId:"seed-02", employer:"Microsoft Corporation",   consultant:"Berry Appleman & Leiden",  wageLevel:"Level III", capType:"Master's Cap",  lotteryStatus:"Selected",     processingStatus:"In Progress",       finalStatus:"Pending",      notes:"Waiting on USCIS decision.",                createdAt:"2026-03-02T09:15:00Z" },
  { id:"s3",  userId:"seed-03", employer:"Amazon Web Services",     consultant:"Ogletree Deakins",         wageLevel:"Level II",  capType:"Regular Cap",   lotteryStatus:"Not Selected", processingStatus:"Not Started",       finalStatus:"Withdrawn",    notes:"Will try again next year.",                 createdAt:"2026-03-03T14:20:00Z" },
  { id:"s4",  userId:"seed-04", employer:"Apple Inc.",              consultant:"Fragomen Del Rey",         wageLevel:"Level IV",  capType:"Master's Cap",  lotteryStatus:"Selected",     processingStatus:"Premium Processing",finalStatus:"Approved",     notes:"Got premium processing approved in 10 days.",createdAt:"2026-03-04T08:30:00Z" },
  { id:"s5",  userId:"seed-05", employer:"Meta Platforms",          consultant:"Berry Appleman & Leiden",  wageLevel:"Level III", capType:"Regular Cap",   lotteryStatus:"Selected",     processingStatus:"RFE Received",      finalStatus:"Pending",      notes:"RFE on specialty occupation, responded.",   createdAt:"2026-03-05T11:45:00Z" },
  { id:"s6",  userId:"seed-06", employer:"Fidelity Investments",    consultant:"Greenberg Traurig",        wageLevel:"Level II",  capType:"Regular Cap",   lotteryStatus:"Pending",      processingStatus:"Not Started",       finalStatus:"Pending",      notes:"Registration submitted March 10.",          createdAt:"2026-03-06T16:00:00Z" },
  { id:"s7",  userId:"seed-07", employer:"Fidelity Investments",    consultant:"Greenberg Traurig",        wageLevel:"Level III", capType:"Master's Cap",  lotteryStatus:"Selected",     processingStatus:"In Progress",       finalStatus:"Pending",      notes:"Level III, hoping for approval by July.",   createdAt:"2026-03-07T09:00:00Z" },
  { id:"s8",  userId:"seed-08", employer:"JPMorgan Chase",          consultant:"Ogletree Deakins",         wageLevel:"Level II",  capType:"Regular Cap",   lotteryStatus:"Not Selected", processingStatus:"Not Started",       finalStatus:"Withdrawn",    notes:"Second year not selected.",                 createdAt:"2026-03-08T13:30:00Z" },
  { id:"s9",  userId:"seed-09", employer:"JPMorgan Chase",          consultant:"Ogletree Deakins",         wageLevel:"Level IV",  capType:"Master's Cap",  lotteryStatus:"Selected",     processingStatus:"Premium Processing",finalStatus:"Approved",     notes:"Smooth process with premium.",              createdAt:"2026-03-09T10:10:00Z" },
  { id:"s10", userId:"seed-10", employer:"Salesforce",              consultant:"Fragomen Del Rey",         wageLevel:"Level III", capType:"Regular Cap",   lotteryStatus:"Selected",     processingStatus:"In Progress",       finalStatus:"Pending",      notes:"",                                          createdAt:"2026-03-10T15:00:00Z" },
  { id:"s11", userId:"seed-11", employer:"Salesforce",              consultant:"Fragomen Del Rey",         wageLevel:"Level II",  capType:"Regular Cap",   lotteryStatus:"Pending",      processingStatus:"Not Started",       finalStatus:"Pending",      notes:"Awaiting lottery results.",                 createdAt:"2026-03-11T08:45:00Z" },
  { id:"s12", userId:"seed-12", employer:"Netflix",                 consultant:"Berry Appleman & Leiden",  wageLevel:"Level IV",  capType:"Regular Cap",   lotteryStatus:"Selected",     processingStatus:"In Progress",       finalStatus:"Pending",      notes:"Strong case, Level IV.",                    createdAt:"2026-03-12T12:00:00Z" },
  { id:"s13", userId:"seed-13", employer:"Tesla Inc.",              consultant:"None Listed",              wageLevel:"Level I",   capType:"Regular Cap",   lotteryStatus:"Not Selected", processingStatus:"Not Started",       finalStatus:"Withdrawn",    notes:"Level I is tough, exploring other options.", createdAt:"2026-03-13T09:30:00Z" },
  { id:"s14", userId:"seed-14", employer:"Tesla Inc.",              consultant:"Ogletree Deakins",         wageLevel:"Level II",  capType:"Master's Cap",  lotteryStatus:"Selected",     processingStatus:"In Progress",       finalStatus:"Pending",      notes:"Masters cap helped this year.",             createdAt:"2026-03-14T14:00:00Z" },
  { id:"s15", userId:"seed-15", employer:"Deloitte Consulting",     consultant:"Greenberg Traurig",        wageLevel:"Level III", capType:"Regular Cap",   lotteryStatus:"Selected",     processingStatus:"RFE Responded",     finalStatus:"Pending",      notes:"RFE on work location, responded with docs.", createdAt:"2026-03-15T10:20:00Z" },
  { id:"s16", userId:"seed-16", employer:"Deloitte Consulting",     consultant:"Greenberg Traurig",        wageLevel:"Level II",  capType:"Regular Cap",   lotteryStatus:"Not Selected", processingStatus:"Not Started",       finalStatus:"Withdrawn",    notes:"",                                          createdAt:"2026-03-16T11:00:00Z" },
  { id:"s17", userId:"seed-17", employer:"IBM Corporation",         consultant:"Fragomen Del Rey",         wageLevel:"Level II",  capType:"Regular Cap",   lotteryStatus:"Selected",     processingStatus:"In Progress",       finalStatus:"Pending",      notes:"Filed standard processing.",                createdAt:"2026-03-17T08:00:00Z" },
  { id:"s18", userId:"seed-18", employer:"IBM Corporation",         consultant:"Fragomen Del Rey",         wageLevel:"Level III", capType:"Master's Cap",  lotteryStatus:"Selected",     processingStatus:"Premium Processing",finalStatus:"Approved",     notes:"Approved within 2 weeks via premium.",      createdAt:"2026-03-18T15:30:00Z" },
  { id:"s19", userId:"seed-19", employer:"Uber Technologies",       consultant:"Berry Appleman & Leiden",  wageLevel:"Level II",  capType:"Regular Cap",   lotteryStatus:"Pending",      processingStatus:"Not Started",       finalStatus:"Pending",      notes:"",                                          createdAt:"2026-03-19T09:45:00Z" },
  { id:"s20", userId:"seed-20", employer:"Uber Technologies",       consultant:"Berry Appleman & Leiden",  wageLevel:"Level III", capType:"Master's Cap",  lotteryStatus:"Selected",     processingStatus:"In Progress",       finalStatus:"Pending",      notes:"MS from Carnegie Mellon.",                  createdAt:"2026-03-20T13:00:00Z" },
  { id:"s21", userId:"seed-21", employer:"Stripe Inc.",             consultant:"Ogletree Deakins",         wageLevel:"Level IV",  capType:"Regular Cap",   lotteryStatus:"Selected",     processingStatus:"Premium Processing",finalStatus:"Approved",     notes:"Quick turnaround.",                         createdAt:"2026-03-21T10:00:00Z" },
  { id:"s22", userId:"seed-22", employer:"Stripe Inc.",             consultant:"Ogletree Deakins",         wageLevel:"Level I",   capType:"Regular Cap",   lotteryStatus:"Not Selected", processingStatus:"Not Started",       finalStatus:"Withdrawn",    notes:"Level I denied, upgrading job duties.",     createdAt:"2026-03-22T09:00:00Z" },
  { id:"s23", userId:"seed-23", employer:"Accenture",               consultant:"Greenberg Traurig",        wageLevel:"Level II",  capType:"Regular Cap",   lotteryStatus:"Selected",     processingStatus:"RFE Received",      finalStatus:"Pending",      notes:"RFE on specialty occupation.",              createdAt:"2026-03-23T11:00:00Z" },
  { id:"s24", userId:"seed-24", employer:"Accenture",               consultant:"Greenberg Traurig",        wageLevel:"Level III", capType:"Master's Cap",  lotteryStatus:"Selected",     processingStatus:"In Progress",       finalStatus:"Pending",      notes:"PhD holder, strong case.",                  createdAt:"2026-03-24T14:15:00Z" },
  { id:"s25", userId:"seed-25", employer:"Goldman Sachs",           consultant:"Fragomen Del Rey",         wageLevel:"Level IV",  capType:"Master's Cap",  lotteryStatus:"Selected",     processingStatus:"Premium Processing",finalStatus:"Approved",     notes:"Finance role, approved fast.",              createdAt:"2026-03-25T10:30:00Z" },
  { id:"s26", userId:"seed-26", employer:"Goldman Sachs",           consultant:"Fragomen Del Rey",         wageLevel:"Level III", capType:"Regular Cap",   lotteryStatus:"Selected",     processingStatus:"In Progress",       finalStatus:"Pending",      notes:"",                                          createdAt:"2026-03-26T09:20:00Z" },
  { id:"s27", userId:"seed-27", employer:"Oracle Corporation",      consultant:"Berry Appleman & Leiden",  wageLevel:"Level II",  capType:"Regular Cap",   lotteryStatus:"Pending",      processingStatus:"Not Started",       finalStatus:"Pending",      notes:"Fingers crossed!",                          createdAt:"2026-03-27T08:00:00Z" },
  { id:"s28", userId:"seed-28", employer:"Oracle Corporation",      consultant:"Berry Appleman & Leiden",  wageLevel:"Level III", capType:"Master's Cap",  lotteryStatus:"Selected",     processingStatus:"In Progress",       finalStatus:"Pending",      notes:"",                                          createdAt:"2026-03-28T11:30:00Z" },
  { id:"s29", userId:"seed-29", employer:"Palantir Technologies",   consultant:"None Listed",              wageLevel:"Level IV",  capType:"Regular Cap",   lotteryStatus:"Selected",     processingStatus:"In Progress",       finalStatus:"Pending",      notes:"Self-represented, strong documentation.",   createdAt:"2026-03-29T14:00:00Z" },
  { id:"s30", userId:"seed-30", employer:"Palantir Technologies",   consultant:"None Listed",              wageLevel:"Level I",   capType:"Regular Cap",   lotteryStatus:"Not Selected", processingStatus:"Not Started",       finalStatus:"Denied",       notes:"Denied at lottery stage.",                  createdAt:"2026-03-30T09:00:00Z" },
];

function genUUID() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === "x" ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

// ── Reusable UI ───────────────────────────────────────────────────────────────
function Pill({ label }) {
  const C = useContext(ThemeCtx);
  const s = STATUS_META[label] || { color: C.muted, bg: "rgba(123,123,157,0.1)" };
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:5, background:s.bg, color:s.color, borderRadius:999, fontSize:10, fontWeight:700, padding:"3px 10px" }}>
      <span style={{ width:6, height:6, borderRadius:"50%", background:s.color, flexShrink:0 }} />{label}
    </span>
  );
}
function Avatar({ seed, size=40 }) {
  const C = useContext(ThemeCtx);
  const AV_COLORS = [C.purple,"#0ea5e9","#f59e0b",C.green,C.red,"#8b5cf6","#ec4899"];
  const i = seed ? seed.charCodeAt(0) % AV_COLORS.length : 0;
  return (
    <div style={{ width:size, height:size, borderRadius:"50%", background:`linear-gradient(135deg,${AV_COLORS[i]},${AV_COLORS[(i+2)%AV_COLORS.length]})`, color:"#fff", fontWeight:800, fontSize:size*0.38, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, boxShadow:`0 0 12px ${AV_COLORS[i]}55` }}>
      {seed ? seed[0].toUpperCase() : "?"}
    </div>
  );
}
function Card({ children, style, glow }) {
  const C = useContext(ThemeCtx);
  return (
    <div style={{ background:C.card, borderRadius:20, border:`1px solid ${glow?C.purple:C.border}`, boxShadow:glow?`0 0 24px ${C.purpleGlow}`:`0 2px 12px rgba(0,0,0,${C===LIGHT?'0.08':'0.3'})`, ...style }}>
      {children}
    </div>
  );
}
function StatCard({ label, value, color, icon }) {
  const C = useContext(ThemeCtx);
  return (
    <div style={{ background:C.card, borderRadius:18, padding:"18px 20px", border:`1px solid ${C.border}`, flex:1, minWidth:100, boxShadow:"0 2px 12px rgba(0,0,0,0.3)" }}>
      <div style={{ fontSize:11, color:C.muted, marginBottom:8, letterSpacing:0.5 }}>{icon} {label}</div>
      <div style={{ fontSize:28, fontWeight:800, color:color||C.text, lineHeight:1 }}>{value}</div>
    </div>
  );
}
function PurpleBtn({ children, onClick, disabled, full, small, danger }) {
  const C = useContext(ThemeCtx);
  return (
    <button onClick={onClick} disabled={disabled} style={{
      background: disabled ? C.cardAlt : danger ? "linear-gradient(135deg,#f87171,#fb923c)" : "linear-gradient(135deg,#7c4dff,#b47cff)",
      color: disabled ? C.muted : "#fff", border:"none", borderRadius:small?10:14,
      padding:small?"7px 16px":"13px 24px", fontSize:small?12:14, fontWeight:700,
      cursor:disabled?"not-allowed":"pointer", width:full?"100%":undefined,
      boxShadow:disabled?"none":danger?"0 4px 20px rgba(248,113,113,0.3)":"0 4px 20px rgba(124,77,255,0.4)",
      letterSpacing:0.3,
    }}>{children}</button>
  );
}
function ChipBtn({ active, onClick, children, accent }) {
  const C = useContext(ThemeCtx);
  const a = accent || C.purple;
  return (
    <button onClick={onClick} style={{ background:active?`${a}22`:"transparent", color:active?(accent?"#60d4f8":C.purpleLight):C.muted, border:`1px solid ${active?a:C.border}`, borderRadius:9, padding:"6px 14px", fontSize:12, fontWeight:600, cursor:"pointer" }}>
      {children}
    </button>
  );
}
function SegBtn({ active, onClick, children }) {
  const C = useContext(ThemeCtx);
  return (
    <button onClick={onClick} style={{ background:active?"linear-gradient(135deg,#7c4dff,#b47cff)":C.cardAlt, color:active?"#fff":C.muted, border:active?"none":`1px solid ${C.border}`, borderRadius:10, padding:"8px 16px", fontSize:13, fontWeight:600, cursor:"pointer", boxShadow:active?"0 4px 16px rgba(124,77,255,0.35)":"none" }}>
      {children}
    </button>
  );
}
function DarkInput({ placeholder, value, onChange }) {
  const C = useContext(ThemeCtx);
  return <input style={{ width:"100%", background:C.cardAlt, border:`1px solid ${C.border}`, borderRadius:12, padding:"11px 14px", fontSize:13, color:C.text, outline:"none", boxSizing:"border-box" }} placeholder={placeholder} value={value} onChange={e=>onChange(e.target.value)} />;
}
function FormField({ label, children, optional }) {
  const C = useContext(ThemeCtx);
  return (
    <div>
      <label style={{ display:"block", fontSize:11, fontWeight:700, color:C.muted, letterSpacing:0.8, textTransform:"uppercase", marginBottom:10 }}>
        {label}{optional&&<span style={{ fontWeight:400, marginLeft:6, color:C.border, textTransform:"none" }}>(optional)</span>}
      </label>
      {children}
    </div>
  );
}

// ── Chart helpers ─────────────────────────────────────────────────────────────
const DarkTooltip = ({ active, payload, label }) => {
  const C = useContext(ThemeCtx);
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:10, padding:"10px 14px", fontSize:12, color:C.text }}>
      {label && <div style={{ color:C.muted, marginBottom:4 }}>{label}</div>}
      {payload.map((p,i)=><div key={i} style={{ color:p.color||C.purpleLight, fontWeight:700 }}>{p.name}: {p.value}</div>)}
    </div>
  );
};
const DarkPieTooltip = ({ active, payload }) => {
  const C = useContext(ThemeCtx);
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:10, padding:"8px 14px", fontSize:12, color:C.text }}>
      <span style={{ color:p.payload.fill, fontWeight:700 }}>{p.name}</span>: {p.value}
    </div>
  );
};

// ── Horizontal Wave Funnel ────────────────────────────────────────────────────
function PipelineFunnel({ data }) {
  const C = useContext(ThemeCtx);
  if (!data || data.length === 0) return null;

  const W       = 700;
  const chartH  = 200;
  const labelH  = 64;
  const H       = chartH + labelH;
  const maxVal  = data[0].value;
  const colW    = W / data.length;
  const minHPct = 0.06; // thinnest bar is 6% of chart height

  // gradient stops per stage: purple → indigo → blue → cyan
  const gradStops = [
    ["#7c4dff", "#9c6fff"],
    ["#6655dd", "#7c7fff"],
    ["#5577cc", "#6699ee"],
    ["#22aaee", "#55ddff"],
  ];

  const convRate = data.length > 1
    ? Math.round((data[data.length - 1].value / data[0].value) * 100)
    : 100;

  return (
    <div style={{ position: "relative" }}>
      {/* Conversion rate badge */}
      <div style={{
        position: "absolute", top: 0, right: 0,
        background: C.cardAlt, border: `1px solid ${C.border}`,
        borderRadius: 14, padding: "12px 18px",
        display: "flex", alignItems: "center", gap: 10,
        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
      }}>
        <span style={{ fontSize: 28, fontWeight: 800, color: C.purpleLight, lineHeight: 1 }}>{convRate}<span style={{ fontSize: 16 }}>%</span></span>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: C.text }}>Conversion rate</div>
          <div style={{ fontSize: 11, color: C.muted, fontStyle: "italic" }}>registered → approved</div>
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", display: "block" }}>
        <defs>
          {data.map((d, i) => {
            const [c0, c1] = gradStops[i % gradStops.length];
            return (
              <linearGradient key={i} id={`wg${i}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor={c0} stopOpacity="1" />
                <stop offset="100%" stopColor={c1} stopOpacity="0.75" />
              </linearGradient>
            );
          })}
        </defs>

        {data.map((d, i) => {
          const pct     = minHPct + (1 - minHPct) * (d.value / maxVal);
          const barH    = chartH * pct;
          const x0      = i * colW;
          const x1      = x0 + colW - 2; // small gap between columns
          const topY    = chartH - barH;
          const botY    = chartH;

          // next column height for the wave curve
          const nextD   = data[i + 1];
          const nextPct = nextD ? minHPct + (1 - minHPct) * (nextD.value / maxVal) : pct * 0.5;
          const nextBarH = chartH * nextPct;
          const nextTopY = chartH - nextBarH;

          // Wave: flat top, then cubic bezier curve down to next column's top
          // path: start top-left, curve top-right down to next height, straight down, straight left, up
          const curveX  = x1;
          const cp1x    = x1 - colW * 0.15;
          const cp2x    = x1 - colW * 0.05;
          const wavePath = i < data.length - 1
            ? `M ${x0} ${topY} L ${curveX - colW * 0.55} ${topY} C ${cp1x} ${topY} ${cp2x} ${nextTopY} ${curveX} ${nextTopY} L ${x1} ${botY} L ${x0} ${botY} Z`
            : `M ${x0} ${topY} L ${x1} ${topY} L ${x1} ${botY} L ${x0} ${botY} Z`;

          const [c0] = gradStops[i % gradStops.length];
          const dropPct = i > 0 ? Math.round((1 - d.value / data[i - 1].value) * 100) : null;

          return (
            <g key={i}>
              <path d={wavePath} fill={`url(#wg${i})`} />

              {/* Vertical divider line */}
              {i > 0 && <line x1={x0} y1={0} x2={x0} y2={chartH} stroke={C.bg} strokeWidth={2} />}

              {/* Drop % badge at top of curve transition */}
              {dropPct !== null && dropPct > 0 && (
                <text x={x0 + 8} y={topY - 8} fill="#f87171" fontSize={10} fontWeight={700} fontFamily="Inter, sans-serif">
                  ▼ {dropPct}%
                </text>
              )}
            </g>
          );
        })}

        {/* Labels below chart */}
        {data.map((d, i) => {
          const x0   = i * colW;
          const midX = x0 + colW / 2 - 2;
          const [c0] = gradStops[i % gradStops.length];
          return (
            <g key={`lbl${i}`}>
              <text x={midX - 2} y={chartH + 26} textAnchor="middle" fill={c0} fontSize={22} fontWeight={800} fontFamily="Inter, sans-serif">
                {d.value}
              </text>
              <text x={midX - 2} y={chartH + 44} textAnchor="middle" fill={C.text} fontSize={12} fontWeight={700} fontFamily="Inter, sans-serif">
                {d.name}
              </text>
              <text x={midX - 2} y={chartH + 59} textAnchor="middle" fill={C.muted} fontSize={10} fontFamily="Inter, sans-serif">
                {Math.round((d.value / maxVal) * 100)}% of total
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ── Animated Counter + Arc — Cap Type ────────────────────────────────────────
function useCountUp(target, duration = 1200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!target) return;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const prog = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - prog, 3);
      setVal(Math.round(ease * target));
      if (prog < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target]);
  return val;
}

function ArcCounter({ label, total, selected, approved, color, icon }) {
  const C = useContext(ThemeCtx);
  const { isMobile } = useContext(BreakCtx);
  const dispTotal    = useCountUp(total);
  const dispSelected = useCountUp(selected);
  const dispApproved = useCountUp(approved);

  const selPct = total ? Math.round((selected / total) * 100) : 0;
  const appPct = total ? Math.round((approved / total) * 100) : 0;

  // SVG arc params — 3 concentric arcs
  const cx = 80, cy = 80;
  const arcs = [
    { r: 66, pct: 1,       col: C.border,      sw: 10, label: null },         // track
    { r: 66, pct: selPct/100, col: color,      sw: 10, label: null },         // selected
    { r: 50, pct: 1,       col: C.border,      sw: 10, label: null },         // track 2
    { r: 50, pct: appPct/100, col: C.green,    sw: 10, label: null },         // approved
    { r: 34, pct: 1,       col: C.border,      sw: 10, label: null },         // track 3
    { r: 34, pct: total ? 1 : 0, col: C.blue,  sw: 10, label: null },         // total filled
  ];

  function describeArc(r, pct) {
    const start = -Math.PI / 2;
    const end   = start + 2 * Math.PI * Math.min(pct, 0.9999);
    const x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
    const x2 = cx + r * Math.cos(end),   y2 = cy + r * Math.sin(end);
    const large = pct > 0.5 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
  }

  return (
    <div style={{ background: C.cardAlt, borderRadius: 20, padding: "24px 20px", border: `1px solid ${C.border}`, flex: 1 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: `${color}22`, border: `1px solid ${color}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{icon}</div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 800, color: C.text }}>{label}</div>
          <div style={{ fontSize: 11, color: C.muted }}>Cap category</div>
        </div>
      </div>

      {/* Arc diagram + center number */}
      <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "center" : "center", gap: 24 }}>
        <div style={{ position: "relative", flexShrink: 0 }}>
          <svg width={160} height={160} viewBox="0 0 160 160">
            <defs>
              <filter id={`glow_${label.replace(/\s/g,"")}`} x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>
            {/* Outer ring track */}
            <circle cx={cx} cy={cy} r={66} fill="none" stroke={C.border} strokeWidth={10} />
            {/* Outer ring — selected % */}
            <path d={describeArc(66, selPct / 100)} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round"
              filter={`url(#glow_${label.replace(/\s/g,"")})`}
              style={{ transition: "stroke-dashoffset 1s ease" }}
            />
            {/* Mid ring track */}
            <circle cx={cx} cy={cy} r={50} fill="none" stroke={C.border} strokeWidth={10} />
            {/* Mid ring — approved % */}
            <path d={describeArc(50, appPct / 100)} fill="none" stroke={C.green} strokeWidth={10} strokeLinecap="round"
              style={{ transition: "stroke-dashoffset 1s ease" }}
            />
            {/* Inner ring track */}
            <circle cx={cx} cy={cy} r={34} fill="none" stroke={C.border} strokeWidth={10} />
            {/* Inner ring — total fill (solid) */}
            {total > 0 && <circle cx={cx} cy={cy} r={34} fill="none" stroke={C.blue} strokeWidth={10} strokeOpacity={0.35} />}
            {/* Center: total count */}
            <text x={cx} y={cy - 4} textAnchor="middle" dominantBaseline="middle" fill={color} fontSize={24} fontWeight={900} fontFamily="Inter,sans-serif">{dispTotal}</text>
            <text x={cx} y={cy + 16} textAnchor="middle" dominantBaseline="middle" fill={C.muted} fontSize={10} fontFamily="Inter,sans-serif">total</text>
          </svg>
        </div>

        {/* Stat breakdown */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
          {[
            { label: "Total Cases", val: dispTotal, pct: 100, col: C.blue, ring: "inner" },
            { label: "Lottery Selected", val: dispSelected, pct: selPct, col: color, ring: "outer" },
            { label: "Approved", val: dispApproved, pct: appPct, col: C.green, ring: "mid" },
          ].map(s => (
            <div key={s.label}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: s.col }} />
                  <span style={{ fontSize: 11, color: C.muted }}>{s.label}</span>
                </div>
                <span style={{ fontSize: 13, fontWeight: 800, color: s.col }}>{s.val} <span style={{ fontSize: 10, color: C.muted, fontWeight: 400 }}>({s.pct}%)</span></span>
              </div>
              <div style={{ height: 5, background: C.border, borderRadius: 99, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${s.pct}%`, background: s.col, borderRadius: 99, opacity: 0.85, transition: "width 1s ease" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CapTypeCounters({ data }) {
  const C = useContext(ThemeCtx);
  const { isMobile } = useContext(BreakCtx);
  const capColors = { "Regular Cap": C.purple, "Master's Cap": C.purpleLight };
  const capIcons  = { "Regular Cap": "🎯", "Master's Cap": "🎓" };
  return (
    <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: 16 }}>
      {data.map(d => (
        <ArcCounter
          key={d.name}
          label={d.name}
          total={d.Total}
          selected={d.Selected}
          approved={d.Approved}
          color={capColors[d.name] || C.purple}
          icon={capIcons[d.name] || "📋"}
        />
      ))}
    </div>
  );
}

// ── Ranked Cards with Sparkbars ───────────────────────────────────────────────
function RankedCards({ data }) {
  const C = useContext(ThemeCtx);
  const { isMobile } = useContext(BreakCtx);
  const [hovered, setHovered] = useState(null);
  const maxTotal = data[0]?.Total || 1;

  const rankColors = [C.purple, C.blue, C.green, C.orange, C.yellow, C.purpleLight, C.muted, C.muted];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
      {/* Legend */}
      <div style={{ display:"flex", gap:14, marginBottom:6 }}>
        {[["Selected", C.purple], ["Approved", C.green], ["Pending/Other", C.muted]].map(([label, col]) => (
          <div key={label} style={{ display:"flex", alignItems:"center", gap:5 }}>
            <div style={{ width:8, height:8, borderRadius:2, background:col, flexShrink:0 }} />
            <span style={{ fontSize:10, color:C.muted }}>{label}</span>
          </div>
        ))}
      </div>

      {data.map((d, i) => {
        const selPct  = d.Total ? Math.round((d.Selected / d.Total) * 100) : 0;
        const appPct  = d.Total ? Math.round((d.Approved / d.Total) * 100) : 0;
        const notSelPct = d.Total ? Math.round(((d.Total - d.Selected) / d.Total) * 100) : 0;
        const widthPct  = Math.round((d.Total / maxTotal) * 100);
        const col = rankColors[i] || C.muted;
        const isHovered = hovered === i;

        return (
          <div
            key={i}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            style={{
              background: isHovered ? C.cardAlt : "transparent",
              border: `1px solid ${isHovered ? C.purple + "44" : C.border}`,
              borderRadius: 12,
              padding: "12px 14px",
              transition: "all 0.15s",
              cursor: "default",
            }}
          >
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              {/* Rank badge */}
              <div style={{
                width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                background: isHovered ? col + "22" : C.cardAlt,
                border: `1px solid ${isHovered ? col : C.border}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 800, color: col,
                transition: "all 0.15s",
              }}>
                {i + 1}
              </div>

              {/* Name + sparkbar */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:6 }}>
                  <span style={{
                    fontSize: 13, fontWeight: 700, color: C.text,
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    maxWidth: isMobile ? 120 : 240,
                  }}>{d.name}</span>
                  <span style={{ fontSize: 12, color: C.muted, flexShrink: 0, marginLeft: 8 }}>
                    {d.Total} case{d.Total !== 1 ? "s" : ""}
                  </span>
                </div>

                {/* Stacked sparkbar */}
                <div style={{ height: 7, borderRadius: 99, overflow: "hidden", background: C.border, width: `${widthPct}%`, minWidth: "15%", transition: "width 0.4s ease" }}>
                  <div style={{ display:"flex", height:"100%", width:`${Math.round((d.Total / maxTotal) * 100 / widthPct * 100)}%` }}>
                    <div style={{ width:`${selPct}%`, background: C.purple, transition:"width 0.4s" }} />
                    <div style={{ width:`${appPct}%`, background: C.green, transition:"width 0.4s" }} />
                    <div style={{ flex:1, background: C.muted, opacity:0.4 }} />
                  </div>
                </div>
              </div>

              {/* Mini stat pills — only on hover or desktop */}
              {(!isMobile || isHovered) && (
                <div style={{ display:"flex", gap:6, flexShrink:0 }}>
                  <div style={{ background: C.purple + "18", borderRadius:6, padding:"2px 8px", fontSize:10, fontWeight:700, color:C.purple }}>
                    {selPct}% sel
                  </div>
                  <div style={{ background: C.green + "18", borderRadius:6, padding:"2px 8px", fontSize:10, fontWeight:700, color:C.green }}>
                    {appPct}% app
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Waffle Chart ──────────────────────────────────────────────────────────────
function WaffleChart({ data, total }) {
  const C = useContext(ThemeCtx);
  const COLS = 10, ROWS = 10, CELLS = COLS * ROWS;

  // Build cell color array: fill proportionally from data, rest = track color
  const cells = [];
  let filled = 0;
  data.forEach(d => {
    const count = Math.round((d.value / Math.max(total, 1)) * CELLS);
    for (let i = 0; i < count && filled < CELLS; i++, filled++) cells.push(d.fill);
  });
  while (cells.length < CELLS) cells.push(C.border);

  // Hover state
  const [hovered, setHovered] = useState(null);

  return (
    <div>
      {/* Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: `repeat(${COLS}, 1fr)`,
        gap: 3,
        marginBottom: 16,
      }}>
        {cells.map((color, i) => (
          <div
            key={i}
            style={{
              aspectRatio: "1",
              borderRadius: 3,
              background: color,
              opacity: hovered !== null && hovered !== color ? 0.3 : 1,
              transition: "opacity 0.15s, transform 0.1s",
              transform: hovered === color ? "scale(1.15)" : "scale(1)",
              cursor: "default",
            }}
            onMouseEnter={() => setHovered(color)}
            onMouseLeave={() => setHovered(null)}
          />
        ))}
      </div>

      {/* Legend */}
      <div style={{ display:"flex", flexWrap:"wrap", gap:"8px 16px" }}>
        {data.map((d, i) => {
          const pct = total ? Math.round((d.value / total) * 100) : 0;
          return (
            <div key={i}
              style={{ display:"flex", alignItems:"center", gap:6, cursor:"default" }}
              onMouseEnter={() => setHovered(d.fill)}
              onMouseLeave={() => setHovered(null)}
            >
              <div style={{ width:10, height:10, borderRadius:2, background:d.fill, flexShrink:0 }} />
              <span style={{ fontSize:12, color: hovered === d.fill ? C.text : C.muted, fontWeight: hovered === d.fill ? 700 : 400, transition:"all 0.15s" }}>
                {d.name} <span style={{ color:d.fill, fontWeight:700 }}>{d.value}</span>
                <span style={{ color:C.muted, fontWeight:400 }}> ({pct}%)</span>
              </span>
            </div>
          );
        })}
      </div>

      {/* Each square = note */}
      <div style={{ fontSize:10, color:C.muted, marginTop:8, fontStyle:"italic" }}>
        Each square = 1% of {total} total case{total !== 1 ? "s" : ""}
      </div>
    </div>
  );
}

// ── Insights ──────────────────────────────────────────────────────────────────
function InsightsView({ entries }) {
  const C = useContext(ThemeCtx);
  const { isMobile } = useContext(BreakCtx);
  if (entries.length === 0) return (
    <Card style={{ textAlign:"center", padding:"60px 24px" }}>
      <div style={{ fontSize:40, marginBottom:12 }}>📊</div>
      <div style={{ fontSize:15, fontWeight:700, color:C.text }}>No data yet</div>
      <div style={{ fontSize:13, color:C.muted, marginTop:6 }}>Add cases to see insights.</div>
    </Card>
  );

  const lotteryData = [
    { name:"Selected",     value:entries.filter(e=>e.lotteryStatus==="Selected").length,     fill:C.green },
    { name:"Not Selected", value:entries.filter(e=>e.lotteryStatus==="Not Selected").length, fill:C.red },
    { name:"Pending",      value:entries.filter(e=>e.lotteryStatus==="Pending").length,      fill:C.yellow },
  ].filter(d=>d.value>0);

  const finalData = [
    { name:"Approved",  value:entries.filter(e=>e.finalStatus==="Approved").length,  fill:C.green },
    { name:"Denied",    value:entries.filter(e=>e.finalStatus==="Denied").length,    fill:C.red },
    { name:"Pending",   value:entries.filter(e=>e.finalStatus==="Pending").length,   fill:C.yellow },
    { name:"Withdrawn", value:entries.filter(e=>e.finalStatus==="Withdrawn").length, fill:C.muted },
  ].filter(d=>d.value>0);

  const capData = CAP_TYPES.map(c=>({ name:c, Total:entries.filter(e=>e.capType===c).length, Selected:entries.filter(e=>e.capType===c&&e.lotteryStatus==="Selected").length, Approved:entries.filter(e=>e.capType===c&&e.finalStatus==="Approved").length }));
  const wageData = WAGE_LEVELS.map(w=>({ name:w.replace("Level ","Lvl "), Total:entries.filter(e=>e.wageLevel===w).length, Selected:entries.filter(e=>e.wageLevel===w&&e.lotteryStatus==="Selected").length, Approved:entries.filter(e=>e.wageLevel===w&&e.finalStatus==="Approved").length }));
  const radarData = WAGE_LEVELS.map(w=>({ level:w.replace("Level ",""), Cases:entries.filter(e=>e.wageLevel===w).length, Selected:entries.filter(e=>e.wageLevel===w&&e.lotteryStatus==="Selected").length, Approved:entries.filter(e=>e.wageLevel===w&&e.finalStatus==="Approved").length }));
  const funnelData = [
    { name:"Registered",       value:entries.length,                                                                              fill:C.purple },
    { name:"Lottery Selected", value:entries.filter(e=>e.lotteryStatus==="Selected").length,                                     fill:C.purpleLight },
    { name:"In Processing",    value:entries.filter(e=>["In Progress","Premium Processing"].includes(e.processingStatus)).length, fill:C.blue },
    { name:"Approved",         value:entries.filter(e=>e.finalStatus==="Approved").length,                                       fill:C.green },
  ].filter(d=>d.value>0);

  const empMap = {};
  for (const e of entries) {
    const k = e.employer||"Unknown";
    if (!empMap[k]) empMap[k]={name:k,Total:0,Selected:0,Approved:0};
    empMap[k].Total++; if(e.lotteryStatus==="Selected") empMap[k].Selected++; if(e.finalStatus==="Approved") empMap[k].Approved++;
  }
  const empData = Object.values(empMap).sort((a,b)=>b.Total-a.Total).slice(0,8);
  const lfMap = {};
  for (const e of entries) {
    const k = e.consultant||"None Listed";
    if (!lfMap[k]) lfMap[k]={name:k,Total:0,Selected:0,Approved:0};
    lfMap[k].Total++; if(e.lotteryStatus==="Selected") lfMap[k].Selected++; if(e.finalStatus==="Approved") lfMap[k].Approved++;
  }
  const lfData = Object.values(lfMap).sort((a,b)=>b.Total-a.Total).slice(0,8);
  const T = ({children})=><div style={{ fontSize:11,fontWeight:700,color:C.purpleLight,letterSpacing:1.2,textTransform:"uppercase",marginBottom:18 }}>{children}</div>;

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <div style={{ fontSize:22,fontWeight:800,color:C.text }}>Community Insights</div>
        <div style={{ fontSize:13,color:C.muted,marginTop:4 }}>{entries.length} case{entries.length!==1?"s":""} in the community</div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4,1fr)", gap:10, marginBottom:20 }}>
        <StatCard label="Total Cases"  value={entries.length}                                               icon="📋" />
        <StatCard label="Selected"     value={entries.filter(e=>e.lotteryStatus==="Selected").length}      color={C.green}      icon="🎉" />
        <StatCard label="Not Selected" value={entries.filter(e=>e.lotteryStatus==="Not Selected").length}  color={C.red}        icon="❌" />
        <StatCard label="Approved"     value={entries.filter(e=>e.finalStatus==="Approved").length}        color={C.blue}       icon="✅" />
      </div>
      <div style={{ display:"grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap:16, marginBottom:16 }}>
        <Card style={{ padding:"22px 24px" }}>
          <T>Lottery Result</T>
          <WaffleChart
            data={lotteryData}
            total={entries.length}
          />
        </Card>
        <Card style={{ padding:"22px 24px" }}>
          <T>Final Decision</T>
          <WaffleChart
            data={finalData}
            total={entries.length}
          />
        </Card>
      </div>
      <Card style={{ padding:"22px 24px", marginBottom:16 }}>
        <T>By Cap Type</T>
        <CapTypeCounters data={capData} />
      </Card>
      <Card style={{ padding:"22px 24px",marginBottom:16 }}>
        <T>By Wage Level</T>
        <div style={{ display:"grid", gridTemplateColumns: isMobile ? "repeat(2,1fr)" : "repeat(4,1fr)", gap:12 }}>
          {radarData.map((d, i) => {
            const colors = [C.purple, C.purpleLight, C.blue, C.green];
            const col = colors[i % colors.length];
            const total = d.Cases || 1;
            const selPct = Math.round((d.Selected / total) * 100) || 0;
            const appPct = Math.round((d.Approved / total) * 100) || 0;
            const maxCases = Math.max(...radarData.map(r => r.Cases), 1);
            const sizePct = d.Cases / maxCases;

            // SVG ring params
            const R = 38, stroke = 7, norm = 2 * Math.PI * R;
            const selDash = (selPct / 100) * norm;
            const appDash = (appPct / 100) * norm;

            return (
              <div key={i} style={{ background:C.cardAlt, borderRadius:16, padding:"18px 14px", border:`1px solid ${C.border}`, display:"flex", flexDirection:"column", alignItems:"center", gap:10 }}>
                {/* Ring */}
                <div style={{ position:"relative", width:90, height:90 }}>
                  <svg width={90} height={90} viewBox="0 0 90 90">
                    {/* Background track */}
                    <circle cx={45} cy={45} r={R} fill="none" stroke={C.border} strokeWidth={stroke} />
                    {/* Approved arc (green, inner) */}
                    <circle cx={45} cy={45} r={R} fill="none" stroke={C.green} strokeWidth={stroke}
                      strokeDasharray={`${appDash} ${norm}`}
                      strokeDashoffset={norm * 0.25}
                      strokeLinecap="round" opacity={0.7}
                      style={{ transition:"stroke-dasharray 0.6s ease" }}
                    />
                    {/* Selected arc (col color, overlaid) */}
                    <circle cx={45} cy={45} r={R} fill="none" stroke={col} strokeWidth={stroke}
                      strokeDasharray={`${selDash} ${norm}`}
                      strokeDashoffset={norm * 0.25}
                      strokeLinecap="round"
                      style={{ transition:"stroke-dasharray 0.6s ease" }}
                    />
                    {/* Center count */}
                    <text x={45} y={41} textAnchor="middle" fill={col} fontSize={18} fontWeight={800} fontFamily="Inter,sans-serif">{d.Cases}</text>
                    <text x={45} y={56} textAnchor="middle" fill={C.muted} fontSize={9} fontFamily="Inter,sans-serif">cases</text>
                  </svg>
                </div>

                {/* Label */}
                <div style={{ fontSize:13, fontWeight:800, color:C.text, textAlign:"center" }}>
                  Level {["I","II","III","IV"][i]}
                </div>

                {/* Mini stats */}
                <div style={{ width:"100%", display:"flex", flexDirection:"column", gap:5 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <span style={{ fontSize:10, color:C.muted }}>Selected</span>
                    <span style={{ fontSize:11, fontWeight:700, color:col }}>{d.Selected} <span style={{ color:C.muted, fontWeight:400 }}>({selPct}%)</span></span>
                  </div>
                  <div style={{ height:4, background:C.border, borderRadius:99, overflow:"hidden" }}>
                    <div style={{ height:"100%", width:`${selPct}%`, background:col, borderRadius:99, transition:"width 0.5s" }} />
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:2 }}>
                    <span style={{ fontSize:10, color:C.muted }}>Approved</span>
                    <span style={{ fontSize:11, fontWeight:700, color:C.green }}>{d.Approved} <span style={{ color:C.muted, fontWeight:400 }}>({appPct}%)</span></span>
                  </div>
                  <div style={{ height:4, background:C.border, borderRadius:99, overflow:"hidden" }}>
                    <div style={{ height:"100%", width:`${appPct}%`, background:C.green, borderRadius:99, opacity:0.8, transition:"width 0.5s" }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
      <Card style={{ padding:"22px 24px 28px", marginBottom:16 }}>
        <T>Petition Pipeline</T>
        <PipelineFunnel data={funnelData} />
      </Card>
      {empData.length > 0 && (
        <Card style={{ padding:"22px 24px", marginBottom:16 }}>
          <T>Top Employers</T>
          <RankedCards data={empData} />
        </Card>
      )}
      {lfData.length > 0 && (
        <Card style={{ padding:"22px 24px" }}>
          <T>Law Firm / Consultant</T>
          <RankedCards data={lfData} />
        </Card>
      )}
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [isDark, setIsDark]     = useState(true);
  const C = isDark ? DARK : LIGHT;
  const w = useWindowWidth();
  const isMobile = w < 640;
  const isTablet = w < 960;
  const bp = { isMobile, isTablet };
  const [tab, setTab]           = useState("community");
  const [entries, setEntries]   = useState([]);
  const [myEntry, setMyEntry]   = useState(null);
  const [userId, setUserId]     = useState(null);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [isReturning, setIsReturning] = useState(false); // show welcome-back toast
  const [filterLottery, setFilterLottery] = useState("All");
  const [filterCap, setFilterCap]         = useState("All");
  const [search, setSearch]     = useState("");
  const [form, setForm]         = useState({
    wageLevel:"", capType:"", employer:"", consultant:"",
    lotteryStatus:"Pending", processingStatus:"Not Started",
    finalStatus:"Pending", notes:"",
  });

  // ── On mount: load/create UUID, load shared entries, restore session ──
  useEffect(() => { init(); }, []);

  async function init() {
    setLoading(true);
    try {
      // 1. Get or create persistent user ID (personal storage)
      let uid;
      try {
        const stored = await window.storage.get(USER_ID_KEY, false);
        uid = stored?.value || null;
      } catch { uid = null; }

      if (!uid) {
        uid = genUUID();
        await window.storage.set(USER_ID_KEY, uid, false);
      }
      setUserId(uid);

      // 2. Load shared community entries (seed with sample data if empty)
      let allEntries = [];
      try {
        const res = await window.storage.get(STORAGE_KEY, true);
        if (res?.value) allEntries = JSON.parse(res.value);
      } catch {}
      if (allEntries.length === 0) {
        allEntries = SAMPLE_DATA;
        try { await window.storage.set(STORAGE_KEY, JSON.stringify(allEntries), true); } catch {}
      }
      setEntries(allEntries);

      // 3. Check if this user already has a case
      const existing = allEntries.find(e => e.userId === uid);
      if (existing) {
        setMyEntry(existing);
        setIsReturning(true);
        setTimeout(() => setIsReturning(false), 3500);
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }

  async function saveEntries(updated) {
    try { await window.storage.set(STORAGE_KEY, JSON.stringify(updated), true); } catch {}
  }

  async function handleSubmit() {
    if (!form.wageLevel || !form.capType || !form.employer || !userId) return;
    // Double-check: don't allow duplicate
    if (entries.find(e => e.userId === userId)) return;
    setSaving(true);
    const entry = {
      id: Date.now().toString(),
      userId,                        // ← link entry to this browser's UUID
      ...form,
      createdAt: new Date().toISOString(),
    };
    const updated = [entry, ...entries];
    setEntries(updated);
    setMyEntry(entry);
    await saveEntries(updated);
    setSaving(false);
    setTab("community");
  }

  async function handleUpdate(field, value) {
    if (!myEntry) return;
    const updated = entries.map(e => e.id === myEntry.id ? { ...e, [field]: value } : e);
    const updatedEntry = { ...myEntry, [field]: value };
    setMyEntry(updatedEntry);
    setEntries(updated);
    await saveEntries(updated);
  }

  async function handleDeleteCase() {
    if (!myEntry) return;
    const updated = entries.filter(e => e.id !== myEntry.id);
    setMyEntry(null);
    setEntries(updated);
    await saveEntries(updated);
    setTab("community");
  }

  const filtered = entries.filter(e => {
    if (filterLottery !== "All" && e.lotteryStatus !== filterLottery) return false;
    if (filterCap !== "All" && e.capType !== filterCap) return false;
    if (search && !e.employer?.toLowerCase().includes(search.toLowerCase()) &&
        !e.consultant?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const TABS = [
    { id:"community", label:"Community", icon:"👥" },
    { id:"insights",  label:"Insights",  icon:"📊" },
    { id:"my-case",   label:myEntry ? "My Case" : "Add Case", icon:myEntry ? "✅" : "➕" },
  ];

  if (loading) return (
    <ThemeCtx.Provider value={C}><BreakCtx.Provider value={bp}>
    <div style={{ minHeight:"100vh", background:C.bg, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:16 }}>
      <div style={{ width:44, height:44, borderRadius:12, background:"linear-gradient(135deg,#7c4dff,#b47cff)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>🗳️</div>
      <div style={{ color:C.muted, fontSize:13 }}>Loading your session…</div>
    </div>
    </BreakCtx.Provider></ThemeCtx.Provider>
  );

  return (
    <ThemeCtx.Provider value={C}><BreakCtx.Provider value={bp}>
    <div style={{ minHeight:"100vh", background:C.bg, color:C.text, fontFamily:"'Inter', -apple-system, sans-serif" }}>
      {/* ── Welcome-back toast ── */}
      {isReturning && (
        <div style={{
          position:"fixed", top:16, right:16, zIndex:9999,
          background:"linear-gradient(135deg,#7c4dff,#b47cff)",
          color:"#fff", borderRadius:14, padding:"12px 20px",
          fontSize:13, fontWeight:700, boxShadow:"0 8px 30px rgba(124,77,255,0.45)",
          display:"flex", alignItems:"center", gap:10,
          animation:"slideIn 0.35s ease",
        }}>
          <span style={{ fontSize:20 }}>👋</span>
          <div>
            <div>Welcome back!</div>
            <div style={{ fontWeight:400, fontSize:11, opacity:0.85, marginTop:2 }}>Your case has been restored.</div>
          </div>
        </div>
      )}

      {/* ── Nav ── */}
      <div style={{ background:C.card, borderBottom:`1px solid ${C.border}`, padding:"0 16px", position:"sticky", top:0, zIndex:100 }}>
        <div style={{ maxWidth:960, margin:"0 auto", display:"flex", alignItems:"center", height:56 }}>
          {/* Logo */}
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:32, height:32, borderRadius:10, background:"linear-gradient(135deg,#7c4dff,#b47cff)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, boxShadow:"0 4px 14px rgba(124,77,255,0.4)", flexShrink:0 }}>🗳️</div>
            <div>
              <div style={{ fontWeight:800, fontSize:isMobile?13:15, color:C.text, lineHeight:1 }}>H-1B Tracker</div>
              {!isMobile && <div style={{ fontSize:10, color:C.muted, letterSpacing:1 }}>FY 2026 · COMMUNITY</div>}
            </div>
          </div>

          {/* UUID pill — hide on mobile */}
          {!isMobile && (
            <div style={{ marginLeft:12, display:"flex", alignItems:"center", gap:7, background:C.cardAlt, border:`1px solid ${C.border}`, borderRadius:999, padding:"4px 12px 4px 8px" }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:myEntry?C.green:C.muted }} />
              <span style={{ fontSize:11, color:C.muted, fontFamily:"monospace" }}>{userId?.slice(0,8)}…</span>
              {myEntry && <span style={{ fontSize:10, color:C.green, fontWeight:700, marginLeft:2 }}>REGISTERED</span>}
            </div>
          )}

          <div style={{ display:"flex", gap:4, marginLeft:"auto", alignItems:"center" }}>
            {/* Theme toggle */}
            <button onClick={() => setIsDark(d => !d)} style={{
              background: C.cardAlt, border:`1px solid ${C.border}`,
              borderRadius:10, padding:"6px 10px", cursor:"pointer",
              fontSize:15, lineHeight:1, display:"flex", alignItems:"center", gap:isMobile?0:6,
              color:C.muted,
            }} title={isDark ? "Light mode" : "Dark mode"}>
              {isDark ? "☀️" : "🌙"}
              {!isMobile && <span style={{ fontSize:11, fontWeight:600 }}>{isDark ? "Light" : "Dark"}</span>}
            </button>

            {/* Desktop tabs only */}
            {!isMobile && TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{ background:tab===t.id?"linear-gradient(135deg,rgba(124,77,255,0.2),rgba(180,124,255,0.1))":"transparent", border:tab===t.id?`1px solid ${C.purple}55`:"1px solid transparent", color:tab===t.id?C.purpleLight:C.muted, borderRadius:12, padding:"7px 14px", fontWeight:tab===t.id?700:500, fontSize:13, cursor:"pointer" }}>
                {t.icon} {t.label}
                {t.id==="community" && entries.length>0 && <span style={{ marginLeft:6, background:C.purple, color:"#fff", borderRadius:999, padding:"1px 7px", fontSize:10, fontWeight:800 }}>{entries.length}</span>}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Mobile bottom tab bar ── */}
      {isMobile && (
        <div style={{ position:"fixed", bottom:0, left:0, right:0, zIndex:200, background:C.card, borderTop:`1px solid ${C.border}`, display:"flex", paddingBottom:"env(safe-area-inset-bottom,0px)" }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ flex:1, padding:"10px 4px 8px", border:"none", background:"transparent", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:3 }}>
              <span style={{ fontSize:20 }}>{t.icon}</span>
              <span style={{ fontSize:10, fontWeight:tab===t.id?700:500, color:tab===t.id?C.purple:C.muted }}>
                {t.label}{t.id==="community" && entries.length>0 ? ` (${entries.length})` : ""}
              </span>
            </button>
          ))}
        </div>
      )}

      <div style={{ maxWidth:960, margin:"0 auto", padding: isMobile ? "16px 12px 80px" : "28px 20px 60px" }}>

        {/* ── COMMUNITY ── */}
        {tab === "community" && (
          <>
            <div style={{ display:"grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4,1fr)", gap:10, marginBottom:20 }}>
              <StatCard label="Total Cases"   value={entries.length}                                                            icon="📋" />
              <StatCard label="Selected"      value={entries.filter(e=>e.lotteryStatus==="Selected").length}      color={C.green}      icon="🎉" />
              <StatCard label="Approved"      value={entries.filter(e=>e.finalStatus==="Approved").length}        color={C.blue}       icon="✅" />
              <StatCard label="Master's Cap"  value={entries.filter(e=>e.capType==="Master's Cap").length}        color={C.purpleLight} icon="🎓" />
            </div>
            <Card style={{ padding:"14px 18px", marginBottom:20 }}>
              <div style={{ display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
                <div style={{ position:"relative", flex:1, minWidth:180 }}>
                  <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:C.muted, fontSize:14 }}>🔍</span>
                  <input placeholder="Search employer or law firm…" value={search} onChange={e=>setSearch(e.target.value)} style={{ width:"100%", background:C.cardAlt, border:`1px solid ${C.border}`, borderRadius:10, padding:"8px 12px 8px 34px", fontSize:13, color:C.text, outline:"none", boxSizing:"border-box" }} />
                </div>
                {["All",...LOTTERY_STATUSES].map(s=><ChipBtn key={s} active={filterLottery===s} onClick={()=>setFilterLottery(s)}>{s==="All"?"All Lottery":s}</ChipBtn>)}
                {["All","Regular Cap","Master's Cap"].map(s=><ChipBtn key={s} active={filterCap===s} onClick={()=>setFilterCap(s)} accent="#0ea5e9">{s==="All"?"All Caps":s}</ChipBtn>)}
              </div>
            </Card>
            {filtered.length === 0 ? (
              <Card style={{ textAlign:"center", padding:"60px 24px" }}>
                <div style={{ fontSize:44, marginBottom:14 }}>🗳️</div>
                <div style={{ fontSize:17, fontWeight:700 }}>No cases yet</div>
                <div style={{ fontSize:13, color:C.muted, marginTop:6, marginBottom:20 }}>Be the first to add your H-1B case!</div>
                <PurpleBtn onClick={()=>setTab("my-case")}>Add My Case →</PurpleBtn>
              </Card>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                {filtered.map(entry=><CaseCard key={entry.id} entry={entry} isMe={myEntry?.id===entry.id} onUpdate={handleUpdate}/>)}
              </div>
            )}
          </>
        )}

        {/* ── INSIGHTS ── */}
        {tab === "insights" && <InsightsView entries={entries} />}

        {/* ── MY CASE ── */}
        {tab === "my-case" && (
          myEntry
            ? <MyCaseView entry={myEntry} onUpdate={handleUpdate} onDelete={handleDeleteCase} />
            : <CaseForm form={form} setForm={setForm} onSubmit={handleSubmit} saving={saving} />
        )}
      </div>

      <style>{`@keyframes slideIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:translateX(0); } }`}</style>
    </div>
    </BreakCtx.Provider></ThemeCtx.Provider>
  );
}

// ── Case Card ─────────────────────────────────────────────────────────────────
function CaseCard({ entry, isMe, onUpdate }) {
  const C = useContext(ThemeCtx);
  const { isMobile } = useContext(BreakCtx);
  const [expanded, setExpanded] = useState(false);
  return (
    <div style={{ background:C.card, borderRadius:20, border:`1px solid ${isMe?C.purple:C.border}`, boxShadow:isMe?`0 0 20px ${C.purpleGlow}`:"0 2px 10px rgba(0,0,0,0.25)", overflow:"hidden" }}>
      <div style={{ padding:"16px 20px", cursor:"pointer", display:"flex", alignItems:"center", gap:14 }} onClick={()=>setExpanded(!expanded)}>
        <Avatar seed={entry.employer} />
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
            <span style={{ fontWeight:700, fontSize:14, color:C.text, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", maxWidth:200 }}>{entry.employer}</span>
            {isMe && <span style={{ fontSize:10, background:"linear-gradient(135deg,#7c4dff,#b47cff)", color:"#fff", borderRadius:999, padding:"2px 8px", fontWeight:800, flexShrink:0 }}>YOU</span>}
            {entry.consultant && <span style={{ fontSize:12, color:C.muted }}>· {entry.consultant}</span>}
          </div>
          <div style={{ display:"flex", gap:6, marginTop:8, flexWrap:"wrap" }}>
            <span style={{ fontSize:11, background:C.cardAlt, color:C.muted, borderRadius:8, padding:"2px 9px", fontWeight:600, border:`1px solid ${C.border}` }}>{entry.wageLevel}</span>
            <span style={{ fontSize:11, background:C.cardAlt, color:C.muted, borderRadius:8, padding:"2px 9px", fontWeight:600, border:`1px solid ${C.border}` }}>{entry.capType}</span>
            <Pill label={entry.lotteryStatus} />
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10, flexShrink:0 }}>
          <Pill label={entry.finalStatus} />
          <span style={{ color:C.muted, fontSize:12 }}>{expanded?"▲":"▼"}</span>
        </div>
      </div>
      {expanded && (
        <div style={{ borderTop:`1px solid ${C.border}`, padding:"16px 20px", background:C.cardAlt }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"14px 24px", marginBottom:14 }}>
            {[["Lottery",entry.lotteryStatus],["Processing",entry.processingStatus],["Final",entry.finalStatus],["Wage",entry.wageLevel],["Cap",entry.capType]].map(([l,v])=>(
              <div key={l}>
                <div style={{ fontSize:10, color:C.muted, letterSpacing:0.8, textTransform:"uppercase", marginBottom:5, fontWeight:600 }}>{l}</div>
                <div style={{ fontSize:13, color:C.text }}>{STATUS_META[v]?<Pill label={v}/>:v}</div>
              </div>
            ))}
          </div>
          {entry.notes && <div style={{ fontSize:13, color:C.muted, background:C.card, borderRadius:10, padding:"10px 14px", marginBottom:14, border:`1px solid ${C.border}` }}>{entry.notes}</div>}
          {isMe && (
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              <QuickUpdate label="Lottery"    options={LOTTERY_STATUSES}    onSelect={v=>onUpdate("lotteryStatus",v)}    current={entry.lotteryStatus}/>
              <QuickUpdate label="Processing" options={PROCESSING_STATUSES} onSelect={v=>onUpdate("processingStatus",v)} current={entry.processingStatus}/>
              <QuickUpdate label="Final"      options={FINAL_STATUSES}      onSelect={v=>onUpdate("finalStatus",v)}      current={entry.finalStatus}/>
            </div>
          )}
          <div style={{ marginTop:12, fontSize:11, color:C.border }}>Added {new Date(entry.createdAt).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}</div>
        </div>
      )}
    </div>
  );
}

function QuickUpdate({ label, options, onSelect, current }) {
  const C = useContext(ThemeCtx);
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position:"relative" }}>
      <button onClick={()=>setOpen(!open)} style={{ background:C.card, border:`1px solid ${C.purple}66`, color:C.purpleLight, borderRadius:10, padding:"6px 14px", fontSize:12, cursor:"pointer", fontWeight:700 }}>Update {label} ▾</button>
      {open && (
        <div style={{ position:"absolute", top:"calc(100% + 6px)", left:0, background:C.card, border:`1px solid ${C.border}`, borderRadius:14, boxShadow:"0 12px 40px rgba(0,0,0,0.5)", zIndex:50, minWidth:170, overflow:"hidden" }}>
          {options.map(o=><button key={o} onClick={()=>{onSelect(o);setOpen(false);}} style={{ display:"block", width:"100%", textAlign:"left", padding:"10px 16px", border:"none", cursor:"pointer", background:current===o?C.cardAlt:"transparent", fontWeight:current===o?700:400, fontSize:13, color:current===o?C.text:C.muted }}>{o}</button>)}
        </div>
      )}
    </div>
  );
}

// ── My Case View ──────────────────────────────────────────────────────────────
function MyCaseView({ entry, onUpdate, onDelete }) {
  const C = useContext(ThemeCtx);
  const [confirmDelete, setConfirmDelete] = useState(false);
  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <div style={{ fontSize:22, fontWeight:800, color:C.text }}>Your Case</div>
        <div style={{ fontSize:13, color:C.muted, marginTop:4 }}>Update your statuses — changes are live in the community.</div>
      </div>
      <Card style={{ padding:"24px" }} glow>
        <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:28 }}>
          <Avatar seed={entry.employer} size={48}/>
          <div style={{ flex:1 }}>
            <div style={{ fontWeight:800, fontSize:18, color:C.text }}>{entry.employer}</div>
            <div style={{ fontSize:13, color:C.muted, marginTop:2 }}>{entry.consultant||"No consultant listed"} · {entry.wageLevel} · {entry.capType}</div>
          </div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:28 }}>
          <RadioSection label="Lottery Status"    current={entry.lotteryStatus}    options={LOTTERY_STATUSES}    onSelect={v=>onUpdate("lotteryStatus",v)}/>
          <RadioSection label="Processing Status" current={entry.processingStatus} options={PROCESSING_STATUSES} onSelect={v=>onUpdate("processingStatus",v)}/>
          <RadioSection label="Final Decision"    current={entry.finalStatus}      options={FINAL_STATUSES}      onSelect={v=>onUpdate("finalStatus",v)}/>
        </div>

        {/* Delete zone */}
        <div style={{ borderTop:`1px solid ${C.border}`, paddingTop:20 }}>
          {!confirmDelete ? (
            <button onClick={()=>setConfirmDelete(true)} style={{ background:"transparent", border:`1px solid ${C.border}`, color:C.muted, borderRadius:10, padding:"8px 16px", fontSize:12, cursor:"pointer", fontWeight:600 }}>
              🗑 Remove My Case
            </button>
          ) : (
            <div style={{ display:"flex", alignItems:"center", gap:12, flexWrap:"wrap" }}>
              <span style={{ fontSize:13, color:C.red, fontWeight:600 }}>Are you sure? This cannot be undone.</span>
              <PurpleBtn small danger onClick={onDelete}>Yes, Delete</PurpleBtn>
              <button onClick={()=>setConfirmDelete(false)} style={{ background:"transparent", border:`1px solid ${C.border}`, color:C.muted, borderRadius:10, padding:"7px 14px", fontSize:12, cursor:"pointer" }}>Cancel</button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

function RadioSection({ label, current, options, onSelect }) {
  const C = useContext(ThemeCtx);
  return (
    <div>
      <div style={{ fontSize:11, color:C.purpleLight, fontWeight:700, letterSpacing:1, textTransform:"uppercase", marginBottom:12 }}>{label}</div>
      <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
        {options.map(o=>(
          <button key={o} onClick={()=>onSelect(o)} style={{ display:"flex", alignItems:"center", gap:10, background:current===o?"linear-gradient(135deg,rgba(124,77,255,0.15),rgba(180,124,255,0.08))":C.cardAlt, border:current===o?`1.5px solid ${C.purple}`:`1px solid ${C.border}`, borderRadius:12, padding:"9px 14px", cursor:"pointer", textAlign:"left" }}>
            <div style={{ width:16, height:16, borderRadius:"50%", flexShrink:0, border:current===o?`5px solid ${C.purple}`:`2px solid ${C.muted}` }}/>
            <span style={{ fontSize:13, fontWeight:current===o?700:400, color:current===o?C.text:C.muted }}>{o}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Case Form ─────────────────────────────────────────────────────────────────
function CaseForm({ form, setForm, onSubmit, saving }) {
  const C = useContext(ThemeCtx);
  const valid = form.wageLevel && form.capType && form.employer;
  return (
    <div style={{ maxWidth:580 }}>
      <div style={{ marginBottom:28 }}>
        <div style={{ fontSize:22, fontWeight:800, color:C.text }}>Add Your Case</div>
        <div style={{ fontSize:13, color:C.muted, marginTop:4 }}>Share your H-1B journey with the community. <strong style={{ color:C.yellow }}>One case per browser.</strong></div>
      </div>
      <Card style={{ padding:"28px" }}>
        <div style={{ display:"flex", flexDirection:"column", gap:22 }}>
          <FormField label="Wage Level">
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              {WAGE_LEVELS.map(w=><SegBtn key={w} active={form.wageLevel===w} onClick={()=>setForm({...form,wageLevel:w})}>{w}</SegBtn>)}
            </div>
          </FormField>
          <FormField label="Cap Category">
            <div style={{ display:"flex", gap:8 }}>
              {CAP_TYPES.map(c=><SegBtn key={c} active={form.capType===c} onClick={()=>setForm({...form,capType:c})}>{c}</SegBtn>)}
            </div>
          </FormField>
          <FormField label="Employer / Petitioner">
            <DarkInput placeholder="e.g. Fidelity Investments" value={form.employer} onChange={v=>setForm({...form,employer:v})}/>
          </FormField>
          <FormField label="Immigration Consultant / Law Firm" optional>
            <DarkInput placeholder="e.g. Berry Appleman & Leiden" value={form.consultant} onChange={v=>setForm({...form,consultant:v})}/>
          </FormField>
          <FormField label="Current Lottery Status">
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              {LOTTERY_STATUSES.map(s=><SegBtn key={s} active={form.lotteryStatus===s} onClick={()=>setForm({...form,lotteryStatus:s})}>{s}</SegBtn>)}
            </div>
          </FormField>
          <FormField label="Notes" optional>
            <textarea style={{ width:"100%", background:C.cardAlt, border:`1px solid ${C.border}`, borderRadius:12, padding:"11px 14px", fontSize:13, color:C.text, outline:"none", boxSizing:"border-box", height:80, resize:"none" }} placeholder="Any notes about your case…" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/>
          </FormField>
          <PurpleBtn onClick={onSubmit} disabled={!valid||saving} full>{saving?"Saving…":"Post to Community →"}</PurpleBtn>
          <p style={{ margin:0, fontSize:11, color:C.muted, textAlign:"center" }}>Visible to all community users. Not legal advice.</p>
        </div>
      </Card>
    </div>
  );
}
