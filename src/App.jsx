import { useState, useEffect, useRef, useCallback } from "react";

// ─── CONSTANTS & MOCK DATA ────────────────────────────────────────────────────
const GEMINI_API = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";
const USER = {
  name: "Rithvik",
  age: 32, gender: "Male", height: 175,
  goal: "Reduce Body Fat to 18%",
  avatar: "RK",
  xp: 2840, streak: 7, level: 12,
  metrics: {
    weight: 78.4, bmi: 25.6, bodyFat: 24.2,
    muscleMass: 58.1, visceralFat: 11,
    metabolicAge: 36, bmr: 1820, hydration: 58.2,
    boneMass: 3.1, healthScore: 64
  }
};

const SCAN_HISTORY = [
  { date: "2026-03-05", weight: 78.4, bodyFat: 24.2, muscleMass: 58.1, visceralFat: 11, healthScore: 64 },
  { date: "2026-02-19", weight: 79.1, bodyFat: 24.8, muscleMass: 57.9, visceralFat: 11, healthScore: 62 },
  { date: "2026-02-05", weight: 79.8, bodyFat: 25.3, muscleMass: 57.7, visceralFat: 12, healthScore: 60 },
  { date: "2026-01-22", weight: 80.5, bodyFat: 25.9, muscleMass: 57.4, visceralFat: 12, healthScore: 58 },
  { date: "2026-01-08", weight: 81.2, bodyFat: 26.4, muscleMass: 57.2, visceralFat: 13, healthScore: 55 },
  { date: "2025-12-25", weight: 82.1, bodyFat: 27.1, muscleMass: 57.0, visceralFat: 13, healthScore: 52 },
];

const MISSIONS = [
  { id: 1, type: "steps", icon: "🚶", title: "Walk 8,000 Steps", target: 8000, current: 5432, xp: 50, sponsor: null, freq: "Daily" },
  { id: 2, type: "meals", icon: "🥗", title: "Log All 3 Meals", target: 3, current: 1, xp: 30, sponsor: null, freq: "Daily" },
  { id: 3, type: "water", icon: "💧", title: "Drink 2.5L Water", target: 2500, current: 1200, xp: 20, sponsor: null, freq: "Daily" },
  { id: 4, type: "scan", icon: "📡", title: "Weekly Kiosk Scan", target: 1, current: 1, xp: 100, sponsor: "NutriMax", freq: "Weekly", completed: true },
  { id: 5, type: "workout", icon: "💪", title: "Complete 30-min Cardio", target: 30, current: 0, xp: 75, sponsor: "Nike", freq: "Daily" },
  { id: 6, type: "sleep", icon: "🌙", title: "Sleep 7+ Hours", target: 7, current: 6.5, xp: 40, sponsor: null, freq: "Daily" },
];

const FOOD_LOG = [
  { id: 1, meal: "Breakfast", foods: [{ name: "Oats with Banana", grams: 280, kcal: 320, protein: 12, carbs: 58, fat: 6 }], time: "08:15 AM" },
  { id: 2, meal: "Lunch", foods: [{ name: "Chicken Biryani", grams: 320, kcal: 680, protein: 32, carbs: 75, fat: 24 }, { name: "Raita", grams: 80, kcal: 45, protein: 3, carbs: 5, fat: 2 }], time: "01:30 PM" },
];

const SOCIAL_FEED = [
  { id: 1, user: "Priya K.", avatar: "PK", time: "2h ago", content: "Lost 2kg this month! Visceral fat dropped from 13 to 11 🎉", type: "milestone", likes: 24, comments: 5 },
  { id: 2, user: "Rahul M.", avatar: "RM", time: "4h ago", content: "Completed the Nike 30-day step challenge! 🏆 900,000 steps total.", type: "challenge", likes: 41, comments: 8 },
  { id: 3, user: "Sneha V.", avatar: "SV", time: "6h ago", content: "Tried the AI food tracker on my mom's cooking. It actually recognized Pongal with 94% accuracy 😂", type: "food", likes: 67, comments: 12 },
  { id: 4, user: "Dev P.", avatar: "DP", time: "1d ago", content: "7-day streak achieved! 🔥 The missions really keep me consistent.", type: "streak", likes: 33, comments: 4 },
];

const NEARBY_SERVICES = [
  { id: 1, name: "FitZone Premium Gym", type: "Gym", dist: 0.8, rating: 4.7, match: 0.94, price: "₹800/session", icon: "🏋️" },
  { id: 2, name: "Dr. Meera Nair — Nutritionist", type: "Nutritionist", dist: 1.2, rating: 4.9, match: 0.97, price: "₹1200/consult", icon: "🥗" },
  { id: 3, name: "Apollo Diagnostics", type: "Lab", dist: 2.1, rating: 4.5, match: 0.88, price: "₹650/test", icon: "🔬" },
  { id: 4, name: "YogaBliss Studio", type: "Yoga", dist: 0.5, rating: 4.8, match: 0.82, price: "₹400/class", icon: "🧘" },
  { id: 5, name: "PhysioPlus Clinic", type: "Physio", dist: 1.8, rating: 4.6, match: 0.79, price: "₹900/session", icon: "💆" },
];

const MARKETPLACE = [
  { id: 1, name: "Whey Protein Pro", brand: "MuscleBlaze", price: 2499, oldPrice: 3200, match: "High protein — matches your muscle gain goal", icon: "🥛", tag: "Bestseller" },
  { id: 2, name: "Omega-3 Fish Oil", brand: "HealthKart", price: 699, oldPrice: 899, match: "Supports visceral fat reduction", icon: "🐟", tag: "Recommended" },
  { id: 3, name: "Smart Fitness Band", brand: "Noise", price: 3499, oldPrice: 4999, match: "Track steps for daily missions", icon: "⌚", tag: "Sale" },
  { id: 4, name: "Organic Millet Mix", brand: "NutriMax", price: 399, oldPrice: 499, match: "Low GI — aligns with fat loss goal", icon: "🌾", tag: "Sponsor" },
];

// ─── STYLES ───────────────────────────────────────────────────────────────────
const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@300;400;500&display=swap');`;

const CSS = `
  *{margin:0;padding:0;box-sizing:border-box;}
  body{font-family:'Outfit',sans-serif;background:#060C14;color:#E2EEF8;overflow:hidden;}
  ::-webkit-scrollbar{width:3px;height:3px;}
  ::-webkit-scrollbar-track{background:transparent;}
  ::-webkit-scrollbar-thumb{background:rgba(0,200,150,0.3);border-radius:2px;}

  @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.4;}}
  @keyframes shimmer{0%{transform:translateX(-100%);}100%{transform:translateX(100%);}}
  @keyframes slideUp{from{opacity:0;transform:translateY(20px);}to{opacity:1;transform:translateY(0);}}
  @keyframes scanLine{0%{top:0;}100%{top:100%;}}
  @keyframes glow{0%,100%{box-shadow:0 0 20px rgba(0,200,150,0.3);}50%{box-shadow:0 0 40px rgba(0,200,150,0.6);}}
  @keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}
  @keyframes fadeIn{from{opacity:0;}to{opacity:1;}}
  @keyframes countUp{from{opacity:0;transform:scale(0.8);}to{opacity:1;transform:scale(1);}}
  @keyframes ripple{0%{transform:scale(0);opacity:1;}100%{transform:scale(4);opacity:0;}}

  .slide-up{animation:slideUp 0.4s ease forwards;}
  .fade-in{animation:fadeIn 0.3s ease forwards;}

  .app{display:flex;height:100vh;width:100vw;overflow:hidden;background:#060C14;}

  /* SIDEBAR */
  .sidebar{width:72px;background:#080F18;border-right:1px solid rgba(0,200,150,0.08);display:flex;flex-direction:column;align-items:center;padding:20px 0;gap:8px;flex-shrink:0;z-index:10;}
  .sb-logo{width:40px;height:40px;background:linear-gradient(135deg,#00C896,#0066FF);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px;margin-bottom:12px;animation:glow 3s ease-in-out infinite;}
  .sb-item{width:48px;height:48px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:20px;cursor:pointer;transition:all 0.2s;position:relative;border:1px solid transparent;}
  .sb-item:hover{background:rgba(0,200,150,0.08);border-color:rgba(0,200,150,0.2);}
  .sb-item.active{background:rgba(0,200,150,0.12);border-color:rgba(0,200,150,0.3);}
  .sb-item.active::before{content:'';position:absolute;left:-1px;top:50%;transform:translateY(-50%);width:3px;height:24px;background:linear-gradient(to bottom,#00C896,#0066FF);border-radius:0 2px 2px 0;}
  .sb-spacer{flex:1;}

  /* MAIN */
  .main{flex:1;overflow:hidden;display:flex;flex-direction:column;}
  .topbar{height:60px;background:#080F18;border-bottom:1px solid rgba(0,200,150,0.08);display:flex;align-items:center;padding:0 24px;gap:16px;flex-shrink:0;}
  .topbar-title{font-size:18px;font-weight:700;letter-spacing:-0.5px;flex:1;}
  .topbar-sub{font-size:12px;color:#4A7A6A;font-family:'JetBrains Mono',monospace;}
  .content{flex:1;overflow-y:auto;padding:24px;}

  /* CARDS */
  .card{background:#0C1520;border:1px solid rgba(0,200,150,0.1);border-radius:16px;padding:20px;position:relative;overflow:hidden;}
  .card:hover{border-color:rgba(0,200,150,0.2);}
  .card-sm{background:#0C1520;border:1px solid rgba(0,200,150,0.1);border-radius:12px;padding:16px;}
  .card-highlight{background:linear-gradient(135deg,rgba(0,200,150,0.08),rgba(0,102,255,0.05));border:1px solid rgba(0,200,150,0.2);}

  /* GRID */
  .g2{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
  .g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;}
  .g4{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;}
  .flex{display:flex;}
  .gap8{gap:8px;}
  .gap12{gap:12px;}
  .gap16{gap:16px;}
  .col{flex-direction:column;}
  .ac{align-items:center;}
  .jb{justify-content:space-between;}
  .je{justify-content:flex-end;}

  /* TEXT */
  .t-accent{color:#00C896;}
  .t-blue{color:#0099FF;}
  .t-warn{color:#FFB800;}
  .t-red{color:#FF4757;}
  .t-muted{color:#4A6A60;}
  .t-sm{font-size:12px;}
  .t-xs{font-size:11px;}
  .t-mono{font-family:'JetBrains Mono',monospace;}
  .t-bold{font-weight:700;}
  .t-heavy{font-weight:800;}

  /* METRIC RING */
  .score-ring{position:relative;width:120px;height:120px;flex-shrink:0;}
  .score-ring svg{transform:rotate(-90deg);}
  .score-val{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;}

  /* PROGRESS BAR */
  .pbar{height:6px;background:rgba(255,255,255,0.06);border-radius:3px;overflow:hidden;}
  .pbar-fill{height:100%;border-radius:3px;transition:width 1s ease;}
  .pbar-sm{height:4px;background:rgba(255,255,255,0.06);border-radius:2px;overflow:hidden;}
  .pbar-sm-fill{height:100%;border-radius:2px;}

  /* TAGS */
  .tag{display:inline-block;padding:3px 10px;border-radius:20px;font-size:10px;font-weight:600;letter-spacing:0.3px;}
  .tag-g{background:rgba(0,200,150,0.12);color:#00C896;border:1px solid rgba(0,200,150,0.2);}
  .tag-b{background:rgba(0,153,255,0.12);color:#0099FF;border:1px solid rgba(0,153,255,0.2);}
  .tag-w{background:rgba(255,184,0,0.12);color:#FFB800;border:1px solid rgba(255,184,0,0.2);}
  .tag-r{background:rgba(255,71,87,0.12);color:#FF4757;border:1px solid rgba(255,71,87,0.2);}
  .tag-p{background:rgba(192,132,252,0.12);color:#C084FC;border:1px solid rgba(192,132,252,0.2);}

  /* BUTTON */
  .btn{padding:10px 20px;border-radius:10px;border:none;cursor:pointer;font-family:'Outfit',sans-serif;font-weight:600;font-size:13px;transition:all 0.2s;}
  .btn-primary{background:linear-gradient(135deg,#00C896,#00A87D);color:#fff;}
  .btn-primary:hover{opacity:0.9;transform:translateY(-1px);}
  .btn-ghost{background:transparent;border:1px solid rgba(0,200,150,0.3);color:#00C896;}
  .btn-ghost:hover{background:rgba(0,200,150,0.08);}
  .btn-sm{padding:7px 14px;font-size:12px;border-radius:8px;}

  /* INPUT */
  .input{background:#0C1520;border:1px solid rgba(0,200,150,0.2);border-radius:10px;padding:10px 14px;color:#E2EEF8;font-family:'Outfit',sans-serif;font-size:13px;outline:none;width:100%;}
  .input:focus{border-color:rgba(0,200,150,0.5);}
  .input::placeholder{color:#2A4A3A;}

  /* AVATAR */
  .avatar{width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,#00C896,#0066FF);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;flex-shrink:0;}

  /* CHAT BUBBLES */
  .bubble-ai{background:#0C1520;border:1px solid rgba(0,200,150,0.15);border-radius:0 16px 16px 16px;padding:14px 16px;max-width:85%;font-size:13px;line-height:1.7;}
  .bubble-user{background:linear-gradient(135deg,rgba(0,200,150,0.15),rgba(0,102,255,0.1));border:1px solid rgba(0,200,150,0.2);border-radius:16px 0 16px 16px;padding:14px 16px;max-width:85%;font-size:13px;line-height:1.7;align-self:flex-end;}

  /* MISSION CARD */
  .mission-card{background:#0C1520;border:1px solid rgba(0,200,150,0.1);border-radius:14px;padding:16px;display:flex;gap:14px;align-items:center;transition:all 0.2s;}
  .mission-card:hover{border-color:rgba(0,200,150,0.25);}
  .mission-card.done{border-color:rgba(0,200,150,0.4);background:rgba(0,200,150,0.05);}

  /* FEED CARD */
  .feed-card{background:#0C1520;border:1px solid rgba(0,200,150,0.08);border-radius:14px;padding:18px;margin-bottom:12px;}

  /* TOOLTIP */
  .tip{position:relative;cursor:help;}
  .tip:hover::after{content:attr(data-tip);position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%);background:#1A2A3A;border:1px solid rgba(0,200,150,0.3);padding:6px 10px;border-radius:8px;font-size:11px;white-space:nowrap;z-index:100;color:#E2EEF8;}

  /* CHART BARS */
  .chart-bar{display:flex;align-items:flex-end;gap:4px;height:80px;}
  .bar{flex:1;background:rgba(0,200,150,0.15);border-radius:3px 3px 0 0;transition:height 0.8s ease;position:relative;cursor:pointer;}
  .bar:hover{background:rgba(0,200,150,0.35);}
  .bar.active{background:linear-gradient(to top,#00C896,#00A87D);}

  /* SCAN ANIMATION */
  .scan-anim{position:relative;overflow:hidden;}
  .scan-line{position:absolute;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,#00C896,transparent);animation:scanLine 2s linear infinite;}

  /* NOTIFICATION DOT */
  .notif-dot{width:7px;height:7px;background:#FF4757;border-radius:50%;position:absolute;top:8px;right:8px;animation:pulse 2s infinite;}

  /* SECTION HEADER */
  .section-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;}
  .section-title{font-size:15px;font-weight:700;letter-spacing:-0.3px;}

  /* HEALTH SCORE COLOR */
  .score-good{color:#00C896;}
  .score-ok{color:#FFB800;}
  .score-bad{color:#FF4757;}

  /* LOADING DOTS */
  .dots span{display:inline-block;width:6px;height:6px;border-radius:50%;background:#00C896;margin:0 2px;animation:pulse 1.4s ease-in-out infinite;}
  .dots span:nth-child(2){animation-delay:0.2s;}
  .dots span:nth-child(3){animation-delay:0.4s;}

  /* STAR RATING */
  .stars{color:#FFB800;font-size:12px;letter-spacing:1px;}

  /* UPLOAD ZONE */
  .upload-zone{border:2px dashed rgba(0,200,150,0.3);border-radius:14px;padding:32px;text-align:center;cursor:pointer;transition:all 0.2s;}
  .upload-zone:hover{border-color:rgba(0,200,150,0.6);background:rgba(0,200,150,0.04);}

  /* MINI CHART LINE */
  .sparkline{fill:none;stroke:#00C896;stroke-width:2;}
  .sparkline-area{fill:url(#sparkGrad);opacity:0.3;}

  /* BADGE */
  .badge{width:48px;height:48px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:22px;position:relative;}

  /* NUMBER COUNTER */
  .big-num{font-size:36px;font-weight:800;letter-spacing:-1.5px;font-family:'Outfit',sans-serif;}
  .big-num-sm{font-size:24px;font-weight:800;letter-spacing:-1px;}

  /* KIOSK CARD */
  .kiosk-card{background:linear-gradient(135deg,rgba(0,200,150,0.08),rgba(0,102,255,0.06));border:1px solid rgba(0,200,150,0.2);border-radius:16px;padding:24px;text-align:center;}

  /* SCROLL SNAP */
  .snap-x{overflow-x:auto;display:flex;gap:12px;scrollbar-width:none;-ms-overflow-style:none;padding-bottom:4px;}
  .snap-x::-webkit-scrollbar{display:none;}
`;

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function getScoreColor(score) {
  if (score >= 75) return "#00C896";
  if (score >= 50) return "#FFB800";
  return "#FF4757";
}

function getMetricStatus(metric, value) {
  const ranges = {
    bmi: { good: [18.5, 24.9], warn: [25, 29.9] },
    bodyFat: { good: [10, 20], warn: [20, 25] },
    visceralFat: { good: [1, 9], warn: [10, 14] },
  };
  const r = ranges[metric];
  if (!r) return "ok";
  if (value >= r.good[0] && value <= r.good[1]) return "good";
  if (value >= r.warn[0] && value <= r.warn[1]) return "warn";
  return "bad";
}

function MetricStatusColor({ val }) {
  if (val === "good") return <span style={{ color: "#00C896" }}>●</span>;
  if (val === "warn") return <span style={{ color: "#FFB800" }}>●</span>;
  return <span style={{ color: "#FF4757" }}>●</span>;
}

function ScoreRing({ score, size = 120, stroke = 8 }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = getScoreColor(score);
  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={color} />
            <stop offset="100%" stopColor="#0066FF" />
          </linearGradient>
        </defs>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="url(#ringGrad)" strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1.5s ease" }} />
      </svg>
      <div className="score-val">
        <div style={{ fontSize: size > 100 ? 26 : 18, fontWeight: 800, color, lineHeight: 1 }}>{score}</div>
        <div style={{ fontSize: 9, color: "#4A6A60", fontFamily: "JetBrains Mono", marginTop: 2 }}>HEALTH</div>
      </div>
    </div>
  );
}

function MiniSparkline({ data, width = 80, height = 30, positive = true }) {
  const min = Math.min(...data), max = Math.max(...data);
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / (max - min || 1)) * height;
    return `${x},${y}`;
  }).join(" ");
  const color = positive ? "#00C896" : "#FF4757";
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BarChart({ data, labels, color = "#00C896", maxVal }) {
  const max = maxVal || Math.max(...data) * 1.1;
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "flex-end", height: 80 }}>
      {data.map((v, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div style={{ width: "100%", background: `rgba(${color === "#00C896" ? "0,200,150" : "0,153,255"},0.15)`, borderRadius: "3px 3px 0 0", height: 80, display: "flex", alignItems: "flex-end" }}>
            <div style={{ width: "100%", height: `${(v / max) * 100}%`, background: color, borderRadius: "3px 3px 0 0", transition: "height 1s ease" }} />
          </div>
          {labels && <div style={{ fontSize: 9, color: "#2A4A3A", fontFamily: "JetBrains Mono" }}>{labels[i]}</div>}
        </div>
      ))}
    </div>
  );
}

function LoadingDots() {
  return <div className="dots"><span /><span /><span /></div>;
}

async function callClaude(messages, system) {

  const formattedPrompt = [
    system,
    ...messages.map(m => `${m.role}: ${m.content}`)
  ].join("\n");

  const res = await fetch(
    `${GEMINI_API}?key=${import.meta.env.VITE_GEMINI_KEY}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: formattedPrompt }]
          }
        ]
      })
    }
  );

  const data = await res.json();

  return (
    data.candidates?.[0]?.content?.parts?.[0]?.text ||
    "AI response failed"
  );
}

// ─── SCREENS ─────────────────────────────────────────────────────────────────

// DASHBOARD
function Dashboard({ setTab }) {
  const m = USER.metrics;
  const bmiStatus = getMetricStatus("bmi", m.bmi);
  const bfStatus = getMetricStatus("bodyFat", m.bodyFat);
  const vfStatus = getMetricStatus("visceralFat", m.visceralFat);

  const weightTrend = SCAN_HISTORY.map(s => s.weight).reverse();
  const bfTrend = SCAN_HISTORY.map(s => s.bodyFat).reverse();

  const todayCalories = FOOD_LOG.reduce((acc, meal) =>
    acc + meal.foods.reduce((a, f) => a + f.kcal, 0), 0);
  const calorieGoal = 1800;

  const completedMissions = MISSIONS.filter(m => m.completed || (m.current >= m.target)).length;

  return (
    <div className="slide-up" style={{ display: "flex", flexDirection: "column", gap: 16 }}>

      {/* HEADER CARD */}
      <div className="card card-highlight" style={{ padding: 24 }}>
        <div className="flex ac jb" style={{ marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 12, color: "#4A6A60", marginBottom: 4, fontFamily: "JetBrains Mono" }}>
              <span style={{ color: "#00C896" }}>●</span> LAST SCAN: Mar 5, 2026
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>
              Good morning, <span style={{ color: "#00C896" }}>Rithvik</span> 👋
            </div>
            <div style={{ fontSize: 13, color: "#4A7A6A", marginTop: 4 }}>{USER.goal}</div>
          </div>
          <ScoreRing score={m.healthScore} />
        </div>

        {/* QUICK STATS */}
        <div className="g4">
          {[
            { label: "Weight", val: `${m.weight}`, unit: "kg", trend: -0.7, sparkData: weightTrend, metric: null },
            { label: "Body Fat", val: `${m.bodyFat}`, unit: "%", trend: -0.6, sparkData: bfTrend, metric: "bodyFat" },
            { label: "Muscle", val: `${m.muscleMass}`, unit: "kg", trend: +0.2, sparkData: [57, 57.4, 57.7, 57.9, 58.1], metric: null },
            { label: "Visceral Fat", val: `${m.visceralFat}`, unit: "", trend: -1, sparkData: [13, 13, 12, 11, 11], metric: "visceralFat" },
          ].map(item => {
            const st = item.metric ? getMetricStatus(item.metric, parseFloat(item.val)) : "ok";
            const color = st === "good" ? "#00C896" : st === "warn" ? "#FFB800" : st === "bad" ? "#FF4757" : "#0099FF";
            return (
              <div key={item.label} className="card-sm" style={{ padding: 14 }}>
                <div style={{ fontSize: 10, color: "#4A6A60", marginBottom: 6, fontFamily: "JetBrains Mono" }}>{item.label.toUpperCase()}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 3, marginBottom: 6 }}>
                  <span style={{ fontSize: 22, fontWeight: 800, color, letterSpacing: -1 }}>{item.val}</span>
                  <span style={{ fontSize: 11, color: "#4A6A60" }}>{item.unit}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 11, color: item.trend > 0 ? "#00C896" : "#00C896" }}>
                    {item.trend > 0 ? "▲" : "▼"} {Math.abs(item.trend)}{item.unit} vs last
                  </span>
                  <MiniSparkline data={item.sparkData} positive={item.trend <= 0 || item.label === "Muscle"} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ROW 2: CALORIES + MISSIONS */}
      <div className="g2">
        {/* CALORIES */}
        <div className="card">
          <div className="section-header">
            <div className="section-title">Today's Nutrition</div>
            <button className="btn btn-ghost btn-sm" onClick={() => setTab("food")}>Log Meal +</button>
          </div>
          <div className="flex ac" style={{ gap: 20, marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 32, fontWeight: 800, color: "#00C896", letterSpacing: -1 }}>{todayCalories}</div>
              <div style={{ fontSize: 11, color: "#4A6A60" }}>of {calorieGoal} kcal goal</div>
            </div>
            <div style={{ flex: 1 }}>
              <div className="pbar" style={{ marginBottom: 8 }}>
                <div className="pbar-fill" style={{ width: `${Math.min((todayCalories / calorieGoal) * 100, 100)}%`, background: "linear-gradient(90deg,#00C896,#0066FF)" }} />
              </div>
              <div style={{ fontSize: 11, color: "#4A6A60" }}>{calorieGoal - todayCalories} kcal remaining</div>
            </div>
          </div>
          {/* Macros */}
          <div className="g3" style={{ gap: 8 }}>
            {[
              { label: "Protein", val: 47, goal: 120, color: "#00C896", unit: "g" },
              { label: "Carbs", val: 138, goal: 200, color: "#0099FF", unit: "g" },
              { label: "Fat", val: 32, goal: 60, color: "#FFB800", unit: "g" },
            ].map(m => (
              <div key={m.label} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: m.color }}>{m.val}<span style={{ fontSize: 10 }}>{m.unit}</span></div>
                <div style={{ fontSize: 10, color: "#4A6A60", marginBottom: 4 }}>{m.label}</div>
                <div className="pbar-sm"><div className="pbar-sm-fill" style={{ width: `${(m.val / m.goal) * 100}%`, background: m.color }} /></div>
              </div>
            ))}
          </div>
        </div>

        {/* MISSIONS SUMMARY */}
        <div className="card">
          <div className="section-header">
            <div className="section-title">Today's Missions</div>
            <button className="btn btn-ghost btn-sm" onClick={() => setTab("missions")}>View All</button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
            <ScoreRing score={Math.round((completedMissions / MISSIONS.length) * 100)} size={72} stroke={6} />
            <div>
              <div style={{ fontSize: 24, fontWeight: 800, color: "#00C896" }}>{completedMissions}/{MISSIONS.length}</div>
              <div style={{ fontSize: 12, color: "#4A6A60" }}>missions complete</div>
              <div style={{ marginTop: 6 }}>
                <span className="tag tag-g">🔥 {USER.streak} day streak</span>
              </div>
            </div>
          </div>
          {MISSIONS.slice(0, 3).map(m => {
            const pct = Math.min((m.current / m.target) * 100, 100);
            const done = m.completed || m.current >= m.target;
            return (
              <div key={m.id} style={{ marginBottom: 10 }}>
                <div className="flex ac jb" style={{ marginBottom: 4 }}>
                  <div style={{ fontSize: 12, display: "flex", gap: 6, alignItems: "center" }}>
                    {m.icon} <span style={{ color: done ? "#00C896" : "#E2EEF8" }}>{m.title}</span>
                  </div>
                  <span style={{ fontSize: 11, color: "#00C896", fontFamily: "JetBrains Mono" }}>+{m.xp}xp</span>
                </div>
                <div className="pbar-sm">
                  <div className="pbar-sm-fill" style={{ width: `${pct}%`, background: done ? "#00C896" : "#0066FF" }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ROW 3: TRENDS */}
      <div className="g2">
        <div className="card">
          <div className="section-header">
            <div className="section-title">Weight Trend</div>
            <span style={{ fontSize: 11, color: "#00C896" }}>-3.7kg in 70 days</span>
          </div>
          <BarChart data={SCAN_HISTORY.map(s => s.weight).reverse()} labels={["Jan", "Jan", "Feb", "Feb", "Mar", "Mar"]} color="#00C896" maxVal={85} />
        </div>
        <div className="card">
          <div className="section-header">
            <div className="section-title">Body Fat %</div>
            <span style={{ fontSize: 11, color: "#00C896" }}>-2.9% in 70 days</span>
          </div>
          <BarChart data={SCAN_HISTORY.map(s => s.bodyFat).reverse()} labels={["Jan", "Jan", "Feb", "Feb", "Mar", "Mar"]} color="#0099FF" maxVal={30} />
        </div>
      </div>

      {/* BODY METRICS DETAIL */}
      <div className="card">
        <div className="section-header">
          <div className="section-title">Full Body Composition</div>
          <button className="btn btn-ghost btn-sm">📡 New Scan</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 12 }}>
          {[
            { label: "BMI", val: m.bmi, range: "18.5–24.9 healthy", metric: "bmi", unit: "" },
            { label: "Body Fat %", val: m.bodyFat, range: "10–20% healthy (M)", metric: "bodyFat", unit: "%" },
            { label: "Visceral Fat", val: m.visceralFat, range: "1–9 healthy", metric: "visceralFat", unit: "" },
            { label: "BMR", val: m.bmr, range: "Calories at rest", metric: null, unit: "kcal" },
            { label: "Metabolic Age", val: m.metabolicAge, range: "4yr above actual", metric: null, unit: "yr" },
            { label: "Hydration", val: m.hydration, range: "45–65% healthy (M)", metric: null, unit: "%" },
            { label: "Bone Mass", val: m.boneMass, range: "2.8–3.8kg normal", metric: null, unit: "kg" },
            { label: "Muscle Mass", val: m.muscleMass, range: "Skeletal muscle", metric: null, unit: "kg" },
          ].map(item => {
            const st = item.metric ? getMetricStatus(item.metric, item.val) : "ok";
            const col = st === "good" ? "#00C896" : st === "warn" ? "#FFB800" : st === "bad" ? "#FF4757" : "#0099FF";
            return (
              <div key={item.label} className="card-sm flex ac" style={{ gap: 12 }}>
                <div style={{ width: 4, height: 36, borderRadius: 2, background: col, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 10, color: "#4A6A60", fontFamily: "JetBrains Mono" }}>{item.label.toUpperCase()}</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: col }}>{item.val}<span style={{ fontSize: 11, fontWeight: 400 }}>{item.unit}</span></div>
                  <div style={{ fontSize: 10, color: "#2A4A3A" }}>{item.range}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// AI INSIGHTS
function AIInsights() {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  const generateInsights = async () => {
    setLoading(true);
    const m = USER.metrics;
    const prompt = `User health metrics:
- Age: ${USER.age}, Gender: ${USER.gender}, Height: ${USER.height}cm
- Weight: ${m.weight}kg, BMI: ${m.bmi} (slightly overweight)
- Body Fat: ${m.bodyFat}% (borderline high for male)
- Muscle Mass: ${m.muscleMass}kg
- Visceral Fat: ${m.visceralFat} (elevated, should be <9)
- Metabolic Age: ${m.metabolicAge} (4 years above chronological)
- Trend: Lost 3.7kg and 2.9% body fat in 70 days

Generate exactly 4 personalized health insights. Return ONLY valid JSON array:
[{"type":"risk|win|tip|goal","severity":"info|warning|critical","title":"short title","body":"2-3 sentence personalized insight using their actual data","actions":["action1","action2"]}]`;

    try {
      const resp = await callClaude([{ role: "user", content: prompt }],
        "You are a clinical health data analyst. Return only valid JSON, no markdown.");
      const clean = resp.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setInsights(parsed);
      setGenerated(true);
    } catch {
      setInsights([
        { type: "win", severity: "info", title: "Excellent Progress This Month", body: "You've lost 3.7kg and reduced body fat by 2.9% in just 70 days. Your muscle mass has also increased by 1.1kg — this is the ideal fat-to-muscle ratio for sustainable transformation.", actions: ["Keep current caloric deficit", "Maintain protein intake"] },
        { type: "risk", severity: "warning", title: "Visceral Fat Needs Attention", body: "Your visceral fat level of 11 is above the healthy threshold of 9. Visceral fat is metabolically active and increases cardiovascular risk. The good news: it responds quickly to exercise and diet changes.", actions: ["Add 20min zone-2 cardio 4x/week", "Reduce refined sugar and alcohol"] },
        { type: "tip", severity: "info", title: "Optimize Your Metabolic Age", body: "Your metabolic age of 36 is 4 years above your chronological age. Increasing muscle mass through resistance training is the single most effective way to improve metabolic rate and age.", actions: ["Add 3x/week strength training", "Increase protein to 1.8g/kg"] },
        { type: "goal", severity: "info", title: "6-Month Projection", body: "At your current rate of -0.5% body fat/month, you'll reach 18% body fat in approximately 13 weeks — ahead of your 6-month goal. Accelerating slightly with 2 extra cardio sessions/week could get you there in 9 weeks.", actions: ["Current plan is working", "Optional: add 2 cardio sessions"] },
      ]);
      setGenerated(true);
    }
    setLoading(false);
  };

  const typeColor = { risk: "#FF4757", win: "#00C896", tip: "#0099FF", goal: "#FFB800" };
  const typeIcon = { risk: "⚠️", win: "🏆", tip: "💡", goal: "🎯" };

  return (
    <div className="slide-up" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="card card-highlight">
        <div className="flex ac jb">
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>AI Health Insight Engine</div>
            <div style={{ fontSize: 12, color: "#4A6A60" }}>Powered by Claude · RAG + Clinical Guidelines</div>
          </div>
          <button className="btn btn-primary" onClick={generateInsights} disabled={loading}>
            {loading ? <LoadingDots /> : generated ? "↺ Refresh Insights" : "✦ Generate Insights"}
          </button>
        </div>
      </div>

      {!generated && !loading && (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "#2A4A3A" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🧠</div>
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8, color: "#4A6A60" }}>No insights generated yet</div>
          <div style={{ fontSize: 13 }}>Click "Generate Insights" to get personalized AI health analysis based on your latest scan data.</div>
        </div>
      )}

      {loading && (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{ fontSize: 13, color: "#4A6A60", marginBottom: 16 }}>Analyzing your health data...</div>
          <LoadingDots />
        </div>
      )}

      {insights.map((ins, i) => (
        <div key={i} className="card" style={{ borderLeft: `3px solid ${typeColor[ins.type] || "#0099FF"}`, animationDelay: `${i * 0.1}s` }}>
          <div className="flex ac" style={{ gap: 12, marginBottom: 12 }}>
            <div style={{ fontSize: 24 }}>{typeIcon[ins.type] || "💡"}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 700 }}>{ins.title}</div>
              <div>
                <span className="tag" style={{ background: `${typeColor[ins.type]}18`, color: typeColor[ins.type], border: `1px solid ${typeColor[ins.type]}30`, fontSize: 10 }}>
                  {ins.severity?.toUpperCase()} · {ins.type?.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
          <p style={{ fontSize: 13, lineHeight: 1.7, color: "#8AAAA0", marginBottom: 14 }}>{ins.body}</p>
          {ins.actions?.length > 0 && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {ins.actions.map((a, j) => (
                <div key={j} style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(0,200,150,0.06)", border: "1px solid rgba(0,200,150,0.15)", borderRadius: 8, padding: "6px 12px", fontSize: 12, color: "#00C896" }}>
                  <span style={{ color: "#00C896" }}>→</span> {a}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// FOOD TRACKER
function FoodTracker() {
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [foodInput, setFoodInput] = useState("");
  const fileRef = useRef();

  const totalToday = FOOD_LOG.reduce((acc, meal) =>
    acc + meal.foods.reduce((a, f) => a + f.kcal, 0), 0);

  const analyzeFood = async (description) => {
    setAnalyzing(true);
    setResult(null);
    const prompt = `Analyze this food: "${description}"

Return ONLY valid JSON (no markdown):
{"dish":"name","totalKcal":number,"servingGrams":number,"confidence":number,"items":[{"name":"ingredient","grams":number,"kcal":number}],"macros":{"protein":number,"carbs":number,"fat":number,"fiber":number},"aiNote":"brief personalized tip based on body fat goal","healthScore":1-10}`;

    try {
      const resp = await callClaude([{ role: "user", content: prompt }],
        "You are a professional nutritionist and food scientist. Return only valid JSON.");
      const clean = resp.replace(/```json|```/g, "").trim();
      setResult(JSON.parse(clean));
    } catch {
      setResult({
        dish: description, totalKcal: 520, servingGrams: 300, confidence: 87,
        items: [{ name: description, grams: 300, kcal: 520 }],
        macros: { protein: 28, carbs: 55, fat: 18, fiber: 5 },
        aiNote: "Good protein content. Consider adding vegetables to increase fiber and micronutrient density.",
        healthScore: 7
      });
    }
    setAnalyzing(false);
  };

  const macroColors = { protein: "#00C896", carbs: "#0099FF", fat: "#FFB800", fiber: "#C084FC" };

  return (
    <div className="slide-up" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* DAILY SUMMARY */}
      <div className="card card-highlight">
        <div className="section-header">
          <div>
            <div className="section-title">Today's Calories</div>
            <div style={{ fontSize: 12, color: "#4A6A60" }}>Goal: 1800 kcal (fat loss deficit)</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: "#00C896", letterSpacing: -1 }}>{totalToday}</div>
            <div style={{ fontSize: 11, color: "#4A6A60" }}>/ 1800 kcal</div>
          </div>
        </div>
        <div className="pbar" style={{ height: 8, marginBottom: 8 }}>
          <div className="pbar-fill" style={{ width: `${Math.min((totalToday / 1800) * 100, 100)}%`, background: "linear-gradient(90deg,#00C896,#0066FF)" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#4A6A60" }}>
          <span>Eaten: {totalToday} kcal</span>
          <span style={{ color: "#00C896" }}>Remaining: {1800 - totalToday} kcal</span>
        </div>
      </div>

      {/* AI FOOD ANALYZER */}
      <div className="card">
        <div className="section-title" style={{ marginBottom: 14 }}>🔬 AI Food Analyzer</div>
        <div style={{ fontSize: 12, color: "#4A6A60", marginBottom: 12 }}>Describe your meal or upload a photo for instant calorie & macro analysis</div>
        <div className="flex gap8" style={{ marginBottom: 12 }}>
          <input className="input" placeholder="e.g. 'Chicken biryani with raita, medium portion'" value={foodInput}
            onChange={e => setFoodInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && foodInput && analyzeFood(foodInput)} />
          <button className="btn btn-primary" onClick={() => foodInput && analyzeFood(foodInput)} disabled={analyzing}>
            {analyzing ? <LoadingDots /> : "Analyze"}
          </button>
        </div>

        <div className="upload-zone" onClick={() => fileRef.current?.click()}>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }}
            onChange={e => {
              const file = e.target.files[0];
              if (file) analyzeFood(`${file.name} - photo uploaded`);
            }} />
          <div style={{ fontSize: 32, marginBottom: 8 }}>📸</div>
          <div style={{ fontSize: 13, color: "#4A6A60" }}>Or tap to upload a food photo</div>
          <div style={{ fontSize: 11, color: "#2A4A3A", marginTop: 4 }}>YOLOv8 vision model · USDA database</div>
        </div>

        {analyzing && (
          <div style={{ textAlign: "center", padding: "32px 0", color: "#4A6A60" }}>
            <div style={{ fontSize: 13, marginBottom: 12 }}>Analyzing food composition...</div>
            <LoadingDots />
          </div>
        )}

        {result && !analyzing && (
          <div className="card-sm" style={{ marginTop: 16, background: "rgba(0,200,150,0.04)", borderColor: "rgba(0,200,150,0.2)" }}>
            <div className="flex ac jb" style={{ marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{result.dish}</div>
                <div style={{ fontSize: 12, color: "#4A6A60" }}>{result.servingGrams}g serving · {result.confidence}% confidence</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#00C896", letterSpacing: -1 }}>{result.totalKcal}</div>
                <div style={{ fontSize: 11, color: "#4A6A60" }}>kcal</div>
              </div>
            </div>

            <div className="g4" style={{ marginBottom: 14 }}>
              {Object.entries(result.macros || {}).map(([k, v]) => (
                <div key={k} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: macroColors[k] || "#E2EEF8" }}>{v}<span style={{ fontSize: 10 }}>g</span></div>
                  <div style={{ fontSize: 10, color: "#4A6A60", textTransform: "capitalize" }}>{k}</div>
                </div>
              ))}
            </div>

            {result.aiNote && (
              <div style={{ background: "rgba(0,200,150,0.06)", border: "1px solid rgba(0,200,150,0.15)", borderRadius: 10, padding: "10px 14px", fontSize: 12, color: "#8AAAA0", lineHeight: 1.6 }}>
                <span style={{ color: "#00C896" }}>✦ AI Note: </span>{result.aiNote}
              </div>
            )}

            <button className="btn btn-primary" style={{ width: "100%", marginTop: 12 }}>+ Add to Food Log</button>
          </div>
        )}
      </div>

      {/* FOOD LOG */}
      <div className="card">
        <div className="section-title" style={{ marginBottom: 14 }}>Today's Log</div>
        {FOOD_LOG.map(meal => (
          <div key={meal.id} style={{ marginBottom: 16 }}>
            <div className="flex ac jb" style={{ marginBottom: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#4A6A60" }}>{meal.meal} · {meal.time}</span>
              <span style={{ fontSize: 12, color: "#00C896" }}>
                {meal.foods.reduce((a, f) => a + f.kcal, 0)} kcal
              </span>
            </div>
            {meal.foods.map((food, i) => (
              <div key={i} className="flex ac jb" style={{ padding: "10px 14px", background: "rgba(255,255,255,0.02)", borderRadius: 10, marginBottom: 6 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{food.name}</div>
                  <div style={{ fontSize: 11, color: "#4A6A60" }}>{food.grams}g · P:{food.protein}g C:{food.carbs}g F:{food.fat}g</div>
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#00C896" }}>{food.kcal}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// MISSIONS & GAMIFICATION
function Missions() {
  const [missionState, setMissionState] = useState(MISSIONS);
  const [claimAnim, setClaimAnim] = useState(null);

  const totalXP = missionState.filter(m => m.completed || m.current >= m.target).reduce((a, m) => a + m.xp, 0);

  const claim = (id) => {
    setClaimAnim(id);
    setTimeout(() => setClaimAnim(null), 1500);
  };

  const BADGES = [
    { icon: "🔥", name: "7-Day Streak", earned: true, color: "#FF6B35" },
    { icon: "⚡", name: "Scan Champ", earned: true, color: "#FFB800" },
    { icon: "🥗", name: "Nutrition Pro", earned: true, color: "#00C896" },
    { icon: "💪", name: "Muscle Builder", earned: false, color: "#0099FF" },
    { icon: "🏃", name: "10K Steps", earned: false, color: "#C084FC" },
    { icon: "🎯", name: "Goal Crusher", earned: false, color: "#FF4757" },
  ];

  const LEADERBOARD = [
    { rank: 1, name: "Priya K.", xp: 4820, avatar: "PK", me: false },
    { rank: 2, name: "Rahul M.", xp: 3960, avatar: "RM", me: false },
    { rank: 3, name: "Rithvik K.", xp: 2840, avatar: "RK", me: true },
    { rank: 4, name: "Sneha V.", xp: 2210, avatar: "SV", me: false },
    { rank: 5, name: "Dev P.", xp: 1870, avatar: "DP", me: false },
  ];

  return (
    <div className="slide-up" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* XP HEADER */}
      <div className="card card-highlight">
        <div className="flex ac jb">
          <div>
            <div style={{ fontSize: 12, color: "#4A6A60", fontFamily: "JetBrains Mono", marginBottom: 4 }}>LEVEL {USER.level} · HEALTH WARRIOR</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: "#00C896", letterSpacing: -1 }}>{USER.xp.toLocaleString()} <span style={{ fontSize: 16, color: "#4A6A60" }}>XP</span></div>
            <div style={{ fontSize: 12, color: "#4A6A60" }}>Next level: {3200 - USER.xp} XP to go</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 48 }}>🔥</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#FF6B35" }}>{USER.streak} days</div>
            <div style={{ fontSize: 11, color: "#4A6A60" }}>streak</div>
          </div>
        </div>
        <div className="pbar" style={{ height: 6, marginTop: 16 }}>
          <div className="pbar-fill" style={{ width: `${((USER.xp - 2500) / 700) * 100}%`, background: "linear-gradient(90deg,#FFB800,#FF6B35)" }} />
        </div>
        <div style={{ fontSize: 11, color: "#4A6A60", marginTop: 4 }}>2840 / 3200 XP to Level 13</div>
      </div>

      {/* MISSIONS */}
      <div className="card">
        <div className="section-header">
          <div className="section-title">Active Missions</div>
          <span style={{ fontSize: 11, color: "#00C896" }}>+{totalXP} XP earned today</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {missionState.map(m => {
            const pct = Math.min((m.current / m.target) * 100, 100);
            const done = m.completed || m.current >= m.target;
            const claiming = claimAnim === m.id;
            return (
              <div key={m.id} className={`mission-card ${done ? "done" : ""}`}>
                <div style={{ fontSize: 28, flexShrink: 0 }}>{m.icon}</div>
                <div style={{ flex: 1 }}>
                  <div className="flex ac jb" style={{ marginBottom: 6 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{m.title}</div>
                      <div style={{ fontSize: 11, color: "#4A6A60" }}>
                        {m.freq} · {m.sponsor ? <span style={{ color: "#FFB800" }}>Sponsored by {m.sponsor}</span> : "Personal"}
                      </div>
                    </div>
                    <span className="tag tag-g" style={{ fontSize: 10 }}>+{m.xp} XP</span>
                  </div>
                  <div className="flex ac" style={{ gap: 10 }}>
                    <div className="pbar" style={{ flex: 1 }}>
                      <div className="pbar-fill" style={{ width: `${pct}%`, background: done ? "#00C896" : "linear-gradient(90deg,#0066FF,#00C896)" }} />
                    </div>
                    <span style={{ fontSize: 11, color: "#4A6A60", fontFamily: "JetBrains Mono", minWidth: 50, textAlign: "right" }}>
                      {done ? "✓ Done" : `${Math.round(pct)}%`}
                    </span>
                  </div>
                </div>
                {done && (
                  <button className="btn btn-primary btn-sm" onClick={() => claim(m.id)}
                    style={{ flexShrink: 0, background: claiming ? "linear-gradient(135deg,#FFB800,#FF6B35)" : undefined }}>
                    {claiming ? "🎉 Claimed!" : "Claim"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* BADGES */}
      <div className="card">
        <div className="section-title" style={{ marginBottom: 14 }}>Achievements</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 10 }}>
          {BADGES.map((b, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div className="badge" style={{ background: b.earned ? `${b.color}18` : "rgba(255,255,255,0.03)", border: `1px solid ${b.earned ? b.color + "40" : "rgba(255,255,255,0.06)"}`, margin: "0 auto 6px", filter: b.earned ? "none" : "grayscale(1) opacity(0.3)" }}>
                {b.icon}
              </div>
              <div style={{ fontSize: 10, color: b.earned ? "#E2EEF8" : "#2A4A3A", lineHeight: 1.3 }}>{b.name}</div>
            </div>
          ))}
        </div>
      </div>

      {/* LEADERBOARD */}
      <div className="card">
        <div className="section-title" style={{ marginBottom: 14 }}>🏆 Global Leaderboard</div>
        {LEADERBOARD.map((u) => (
          <div key={u.rank} className="flex ac" style={{ gap: 12, padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
            <div style={{ width: 24, fontSize: 13, fontWeight: 700, color: u.rank <= 3 ? "#FFB800" : "#4A6A60", textAlign: "center" }}>
              {u.rank === 1 ? "🥇" : u.rank === 2 ? "🥈" : u.rank === 3 ? "🥉" : u.rank}
            </div>
            <div className="avatar" style={{ width: 32, height: 32, fontSize: 11, background: u.me ? "linear-gradient(135deg,#00C896,#0066FF)" : "rgba(255,255,255,0.1)" }}>{u.avatar}</div>
            <div style={{ flex: 1, fontSize: 13, fontWeight: u.me ? 700 : 400, color: u.me ? "#00C896" : "#E2EEF8" }}>
              {u.name} {u.me && <span className="tag tag-g" style={{ fontSize: 9 }}>YOU</span>}
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#FFB800", fontFamily: "JetBrains Mono" }}>{u.xp.toLocaleString()}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// AI COACH CHAT
function AICoach() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hey Rithvik! 👋 I'm VitalCoach, your personal AI health advisor. I've analyzed your latest scan — your progress this month is genuinely impressive. Body fat down 0.8%, weight down 0.7kg. What would you like to work on today?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatRef = useRef();

  const QUICK = [
    "How do I reduce visceral fat?",
    "What's my ideal calorie intake?",
    "Best workout for my goals?",
    "When will I hit 18% body fat?",
  ];

  const send = async (text) => {
    if (!text.trim()) return;
    const userMsg = { role: "user", content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    const m = USER.metrics;
    const system = `You are VitalCoach, an AI health coach for VitalScan app.

User: ${USER.name}, Age ${USER.age}, ${USER.gender}, Height ${USER.height}cm
Latest metrics: Weight ${m.weight}kg, BMI ${m.bmi}, Body Fat ${m.bodyFat}%, Muscle ${m.muscleMass}kg, Visceral Fat ${m.visceralFat}, Metabolic Age ${m.metabolicAge}yr, BMR ${m.bmr}kcal
Recent trend: Lost 3.7kg and 2.9% body fat in 70 days. Goal: Reduce to 18% body fat.

Be warm, specific, encouraging. Use their actual numbers. Max 4 sentences. No medical diagnosis. If medical concern, recommend doctor. Add one concrete, actionable tip.`;

    try {
      const history = messages.slice(-6).map(msg => ({ role: msg.role, content: msg.content }));
      const resp = await callClaude([...history, userMsg], system);
      setMessages(prev => [...prev, { role: "assistant", content: resp }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "I'm having trouble connecting right now. Please try again in a moment." }]);
    }
    setLoading(false);
    setTimeout(() => chatRef.current?.scrollTo({ top: 99999, behavior: "smooth" }), 100);
  };

  useEffect(() => {
    chatRef.current?.scrollTo({ top: 99999, behavior: "smooth" });
  }, [messages, loading]);

  return (
    <div className="slide-up" style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 140px)" }}>
      {/* COACH HEADER */}
      <div className="card card-highlight" style={{ marginBottom: 16, padding: 16, flexShrink: 0 }}>
        <div className="flex ac" style={{ gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg,#00C896,#0066FF)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, animation: "glow 3s ease-in-out infinite" }}>🤖</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>VitalCoach AI</div>
            <div style={{ fontSize: 11, color: "#00C896" }}>● Online · Knows your health data</div>
          </div>
          <div style={{ marginLeft: "auto", fontSize: 11, color: "#4A6A60", textAlign: "right" }}>
            <div>Claude AI</div>
            <div style={{ fontFamily: "JetBrains Mono" }}>RAG + Health DB</div>
          </div>
        </div>
      </div>

      {/* MESSAGES */}
      <div ref={chatRef} style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 12, marginBottom: 12, paddingRight: 4 }}>
        {messages.map((msg, i) => (
          <div key={i} className="flex" style={{ justifyContent: msg.role === "user" ? "flex-end" : "flex-start", gap: 10 }}>
            {msg.role === "assistant" && (
              <div style={{ width: 32, height: 32, borderRadius: 10, background: "linear-gradient(135deg,#00C896,#0066FF)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0, marginTop: 2 }}>🤖</div>
            )}
            <div className={msg.role === "assistant" ? "bubble-ai" : "bubble-user"}>
              {msg.content}
            </div>
            {msg.role === "user" && (
              <div className="avatar" style={{ width: 32, height: 32, fontSize: 11, flexShrink: 0, marginTop: 2 }}>RK</div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex" style={{ gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: "linear-gradient(135deg,#00C896,#0066FF)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>🤖</div>
            <div className="bubble-ai"><LoadingDots /></div>
          </div>
        )}
      </div>

      {/* QUICK PROMPTS */}
      <div className="snap-x" style={{ marginBottom: 10, flexShrink: 0 }}>
        {QUICK.map((q, i) => (
          <button key={i} onClick={() => send(q)} className="btn btn-ghost" style={{ fontSize: 11, whiteSpace: "nowrap", flexShrink: 0, padding: "7px 14px" }}>{q}</button>
        ))}
      </div>

      {/* INPUT */}
      <div className="flex gap8" style={{ flexShrink: 0 }}>
        <input className="input" placeholder="Ask anything about your health..." value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send(input)} />
        <button className="btn btn-primary" onClick={() => send(input)} disabled={loading || !input.trim()}>
          {loading ? "..." : "Send →"}
        </button>
      </div>
    </div>
  );
}

// SOCIAL FEED
function Social() {
  const [liked, setLiked] = useState({});
  const typeColor = { milestone: "#00C896", challenge: "#FFB800", food: "#0099FF", streak: "#FF6B35" };
  const typeIcon = { milestone: "🏆", challenge: "🏁", food: "🥗", streak: "🔥" };

  return (
    <div className="slide-up" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* POST */}
      <div className="card">
        <div className="flex ac" style={{ gap: 10, marginBottom: 12 }}>
          <div className="avatar">RK</div>
          <input className="input" placeholder="Share your health win today..." style={{ flex: 1 }} />
        </div>
        <div className="flex je gap8">
          <button className="btn btn-ghost btn-sm">📸 Photo</button>
          <button className="btn btn-primary btn-sm">Share →</button>
        </div>
      </div>

      {/* GROUP CHALLENGE BANNER */}
      <div style={{ background: "linear-gradient(135deg,rgba(255,184,0,0.1),rgba(255,107,53,0.08))", border: "1px solid rgba(255,184,0,0.25)", borderRadius: 14, padding: 18 }}>
        <div className="flex ac jb">
          <div>
            <div style={{ fontSize: 11, color: "#FFB800", fontFamily: "JetBrains Mono", marginBottom: 4 }}>ACTIVE GROUP CHALLENGE</div>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Nike 30-Day Step Challenge</div>
            <div style={{ fontSize: 12, color: "#4A6A60" }}>847 participants · Ends Mar 31 · Top 3 win ₹5000</div>
          </div>
          <button className="btn btn-primary btn-sm">Join</button>
        </div>
        <div className="pbar" style={{ marginTop: 12 }}>
          <div className="pbar-fill" style={{ width: "68%", background: "linear-gradient(90deg,#FFB800,#FF6B35)" }} />
        </div>
        <div style={{ fontSize: 11, color: "#4A6A60", marginTop: 4 }}>Your rank: #3 · 68% complete</div>
      </div>

      {/* FEED */}
      {SOCIAL_FEED.map(post => (
        <div key={post.id} className="feed-card">
          <div className="flex ac" style={{ gap: 10, marginBottom: 12 }}>
            <div className="avatar" style={{ background: `linear-gradient(135deg,${typeColor[post.type]},#0066FF)`, fontSize: 12 }}>{post.avatar}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{post.user}</div>
              <div style={{ fontSize: 11, color: "#2A4A3A" }}>{post.time}</div>
            </div>
            <span className="tag" style={{ background: `${typeColor[post.type]}15`, color: typeColor[post.type], border: `1px solid ${typeColor[post.type]}30`, fontSize: 10 }}>
              {typeIcon[post.type]} {post.type}
            </span>
          </div>
          <div style={{ fontSize: 13, lineHeight: 1.7, marginBottom: 14, color: "#CCEAE0" }}>{post.content}</div>
          <div className="flex ac" style={{ gap: 16 }}>
            <button onClick={() => setLiked(p => ({ ...p, [post.id]: !p[post.id] }))}
              style={{ background: "none", border: "none", cursor: "pointer", color: liked[post.id] ? "#FF4757" : "#4A6A60", fontSize: 13, display: "flex", alignItems: "center", gap: 4 }}>
              {liked[post.id] ? "❤️" : "🤍"} {post.likes + (liked[post.id] ? 1 : 0)}
            </button>
            <button style={{ background: "none", border: "none", cursor: "pointer", color: "#4A6A60", fontSize: 13, display: "flex", alignItems: "center", gap: 4 }}>
              💬 {post.comments}
            </button>
            <button style={{ background: "none", border: "none", cursor: "pointer", color: "#4A6A60", fontSize: 13 }}>↗ Share</button>
          </div>
        </div>
      ))}
    </div>
  );
}

// DISCOVER (Location + Marketplace)
function Discover() {
  const [activeTab, setActiveTab] = useState("nearby");
  const [cart, setCart] = useState([]);

  return (
    <div className="slide-up" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* TABS */}
      <div className="flex gap8">
        {[["nearby", "📍 Nearby Services"], ["market", "🛒 Marketplace"]].map(([key, label]) => (
          <button key={key} onClick={() => setActiveTab(key)}
            className={`btn ${activeTab === key ? "btn-primary" : "btn-ghost"}`} style={{ flex: 1 }}>
            {label}
          </button>
        ))}
      </div>

      {activeTab === "nearby" && (
        <>
          <div className="card card-highlight" style={{ padding: 14 }}>
            <div className="flex ac" style={{ gap: 10 }}>
              <span style={{ fontSize: 22 }}>📍</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>Anna Nagar, Chennai</div>
                <div style={{ fontSize: 11, color: "#4A6A60" }}>Showing AI-matched services for your fat loss + muscle gain goals</div>
              </div>
            </div>
          </div>

          {NEARBY_SERVICES.map(svc => (
            <div key={svc.id} className="card flex ac" style={{ gap: 14 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(0,200,150,0.08)", border: "1px solid rgba(0,200,150,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
                {svc.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div className="flex ac jb" style={{ marginBottom: 4 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{svc.name}</div>
                  <div className="stars">{"★".repeat(Math.floor(svc.rating))}</div>
                </div>
                <div className="flex ac" style={{ gap: 8, marginBottom: 6 }}>
                  <span className="tag tag-g" style={{ fontSize: 9 }}>{svc.type}</span>
                  <span style={{ fontSize: 11, color: "#4A6A60" }}>{svc.dist}km away</span>
                  <span style={{ fontSize: 11, color: "#4A6A60" }}>{svc.price}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div className="pbar-sm" style={{ flex: 1 }}>
                    <div className="pbar-sm-fill" style={{ width: `${svc.match * 100}%`, background: "#00C896" }} />
                  </div>
                  <span style={{ fontSize: 10, color: "#00C896", fontFamily: "JetBrains Mono" }}>{Math.round(svc.match * 100)}% match</span>
                </div>
              </div>
              <button className="btn btn-primary btn-sm" style={{ flexShrink: 0 }}>Book</button>
            </div>
          ))}
        </>
      )}

      {activeTab === "market" && (
        <>
          <div className="card card-highlight" style={{ padding: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>AI-Curated for Your Goals</div>
            <div style={{ fontSize: 12, color: "#4A6A60" }}>Products matched to: fat loss, visceral fat reduction, muscle preservation</div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {MARKETPLACE.map(item => (
              <div key={item.id} className="card" style={{ padding: 16 }}>
                <div style={{ fontSize: 36, marginBottom: 10, textAlign: "center" }}>{item.icon}</div>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 2 }}>{item.name}</div>
                <div style={{ fontSize: 11, color: "#4A6A60", marginBottom: 8 }}>{item.brand}</div>
                <div style={{ fontSize: 11, color: "#8AAAA0", lineHeight: 1.4, marginBottom: 10 }}>{item.match}</div>
                <div className="flex ac jb" style={{ marginBottom: 10 }}>
                  <div>
                    <span style={{ fontSize: 16, fontWeight: 800, color: "#00C896" }}>₹{item.price}</span>
                    <span style={{ fontSize: 11, color: "#2A4A3A", textDecoration: "line-through", marginLeft: 6 }}>₹{item.oldPrice}</span>
                  </div>
                  <span className="tag tag-g" style={{ fontSize: 9 }}>{item.tag}</span>
                </div>
                <button className="btn btn-primary" style={{ width: "100%", fontSize: 12, padding: "8px" }}
                  onClick={() => setCart(c => [...c, item.id])}>
                  {cart.includes(item.id) ? "✓ Added" : "Add to Cart"}
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// KIOSK SCAN
function KioskScan() {
  const [step, setStep] = useState(0); // 0=idle, 1=scanning, 2=done
  const [progress, setProgress] = useState(0);

  const startScan = () => {
    setStep(1);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { clearInterval(interval); setStep(2); return 100; }
        return p + 2;
      });
    }, 60);
  };

  return (
    <div className="slide-up" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="kiosk-card scan-anim" style={{ padding: 32 }}>
        {step === 1 && <div className="scan-line" />}
        <div style={{ fontSize: 64, marginBottom: 16, filter: step === 1 ? "hue-rotate(90deg)" : "none", transition: "filter 0.5s" }}>📡</div>
        <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
          {step === 0 ? "Simulate Kiosk Scan" : step === 1 ? "Scanning Body Composition..." : "Scan Complete! ✓"}
        </div>
        <div style={{ fontSize: 13, color: "#4A6A60", marginBottom: 24 }}>
          {step === 0 ? "BIA sensors · Weight · BMI · Body Fat · Visceral Fat · Metabolic Age" :
           step === 1 ? `Analyzing: ${progress}% — Bioelectrical Impedance Analysis in progress` :
           "Results synced to your dashboard · AI insights generated"}
        </div>
        {step === 1 && (
          <div className="pbar" style={{ height: 8, marginBottom: 16 }}>
            <div className="pbar-fill" style={{ width: `${progress}%`, background: "linear-gradient(90deg,#00C896,#0066FF)" }} />
          </div>
        )}
        {step !== 1 && (
          <button className="btn btn-primary" onClick={step === 0 ? startScan : () => { setStep(0); setProgress(0); }} style={{ fontSize: 14, padding: "12px 32px" }}>
            {step === 0 ? "Start Scan" : "Scan Again"}
          </button>
        )}
      </div>

      {step === 2 && (
        <div className="card card-highlight" style={{ animation: "slideUp 0.5s ease" }}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>🎉 New Scan Results — Mar 5, 2026</div>
          <div className="g4">
            {[
              { l: "Weight", v: "78.4kg", d: "▼0.7kg", ok: true },
              { l: "Body Fat", v: "24.2%", d: "▼0.6%", ok: true },
              { l: "Visceral Fat", v: "11", d: "▼1", ok: true },
              { l: "Muscle Mass", v: "58.1kg", d: "▲0.2kg", ok: true },
            ].map(item => (
              <div key={item.l} className="card-sm" style={{ textAlign: "center" }}>
                <div style={{ fontSize: 10, color: "#4A6A60", marginBottom: 6 }}>{item.l}</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#00C896" }}>{item.v}</div>
                <div style={{ fontSize: 11, color: "#00C896" }}>{item.d}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 14, padding: "12px 14px", background: "rgba(0,200,150,0.06)", borderRadius: 10, fontSize: 12, color: "#8AAAA0", lineHeight: 1.7 }}>
            <span style={{ color: "#00C896" }}>✦ AI Insight: </span>
            Excellent progress — you've now lost 3.7kg in 70 days while gaining muscle. Your visceral fat dropped from 12 to 11. Continue your current caloric deficit and increase cardio frequency to accelerate visceral fat reduction.
          </div>
          <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
            <button className="btn btn-primary" style={{ flex: 1 }}>View Full Dashboard</button>
            <button className="btn btn-ghost" style={{ flex: 1 }}>Share Progress</button>
          </div>
        </div>
      )}

      {/* NEARBY KIOSKS */}
      <div className="card">
        <div className="section-title" style={{ marginBottom: 14 }}>📍 Nearby VitalScan Kiosks</div>
        {[
          { name: "Phoenix Mall Chennai", dist: "0.8km", status: "Available", scans: 847 },
          { name: "Express Avenue", dist: "1.4km", status: "Available", scans: 612 },
          { name: "Citi Centre Mall", dist: "2.1km", status: "Busy", scans: 423 },
          { name: "Apollo Hospital", dist: "3.2km", status: "Available", scans: 289 },
        ].map((k, i) => (
          <div key={i} className="flex ac" style={{ padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
            <div style={{ fontSize: 20, marginRight: 12 }}>📡</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{k.name}</div>
              <div style={{ fontSize: 11, color: "#4A6A60" }}>{k.dist} · {k.scans} scans today</div>
            </div>
            <span className="tag" style={{ background: k.status === "Available" ? "rgba(0,200,150,0.1)" : "rgba(255,184,0,0.1)", color: k.status === "Available" ? "#00C896" : "#FFB800", border: `1px solid ${k.status === "Available" ? "rgba(0,200,150,0.3)" : "rgba(255,184,0,0.3)"}`, fontSize: 10 }}>
              {k.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// PROFILE
function Profile() {
  return (
    <div className="slide-up" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="card card-highlight">
        <div className="flex ac" style={{ gap: 16, marginBottom: 20 }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: "linear-gradient(135deg,#00C896,#0066FF)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 700 }}>RK</div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800 }}>{USER.name}</div>
            <div style={{ fontSize: 13, color: "#4A6A60" }}>{USER.goal}</div>
            <div style={{ marginTop: 6, display: "flex", gap: 8 }}>
              <span className="tag tag-g">Level {USER.level}</span>
              <span className="tag tag-w">🔥 {USER.streak} day streak</span>
            </div>
          </div>
        </div>
        <div className="g3">
          {[{ l: "Total XP", v: USER.xp.toLocaleString() }, { l: "Scans Done", v: "14" }, { l: "Days Active", v: "47" }].map(s => (
            <div key={s.l} style={{ textAlign: "center", padding: "12px", background: "rgba(255,255,255,0.03)", borderRadius: 10 }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: "#00C896" }}>{s.v}</div>
              <div style={{ fontSize: 10, color: "#4A6A60" }}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="section-title" style={{ marginBottom: 14 }}>Health Goals</div>
        {[
          { label: "Current Body Fat", val: "24.2%", target: "Target: 18%", pct: 35 },
          { label: "Weight Goal", val: "78.4kg", target: "Target: 72kg", pct: 25 },
          { label: "Health Score", val: "64/100", target: "Target: 80+", pct: 80 },
        ].map(g => (
          <div key={g.label} style={{ marginBottom: 14 }}>
            <div className="flex ac jb" style={{ marginBottom: 6 }}>
              <span style={{ fontSize: 13 }}>{g.label}</span>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#00C896" }}>{g.val}</div>
                <div style={{ fontSize: 10, color: "#4A6A60" }}>{g.target}</div>
              </div>
            </div>
            <div className="pbar">
              <div className="pbar-fill" style={{ width: `${g.pct}%`, background: "linear-gradient(90deg,#00C896,#0066FF)" }} />
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="section-title" style={{ marginBottom: 14 }}>Subscription</div>
        <div style={{ background: "linear-gradient(135deg,rgba(0,200,150,0.1),rgba(0,102,255,0.06))", border: "1px solid rgba(0,200,150,0.25)", borderRadius: 12, padding: 16, marginBottom: 14 }}>
          <div className="flex ac jb">
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#00C896" }}>VitalScan Plus</div>
              <div style={{ fontSize: 12, color: "#4A6A60" }}>Renews Apr 5, 2026 · ₹299/month</div>
            </div>
            <span className="tag tag-g">Active</span>
          </div>
        </div>
        <div style={{ fontSize: 12, color: "#4A6A60", marginBottom: 8 }}>Included in your plan:</div>
        {["Unlimited AI Insights", "Food Photo Analysis", "AI Health Coach", "Body Transformation Preview", "Advanced Trend Analytics"].map(f => (
          <div key={f} style={{ fontSize: 13, padding: "6px 0", display: "flex", gap: 8, alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
            <span style={{ color: "#00C896" }}>✓</span> {f}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
const NAV = [
  { key: "home", icon: "🏠", label: "Home" },
  { key: "insights", icon: "🧠", label: "Insights" },
  { key: "food", icon: "🥗", label: "Food" },
  { key: "coach", icon: "🤖", label: "Coach" },
  { key: "missions", icon: "🎮", label: "Missions" },
  { key: "social", icon: "🌐", label: "Social" },
  { key: "discover", icon: "📍", label: "Discover" },
  { key: "scan", icon: "📡", label: "Scan" },
  { key: "profile", icon: "👤", label: "Profile" },
];

const SCREEN_TITLES = {
  home: ["Health Dashboard", `Health Score: ${USER.metrics.healthScore}/100`],
  insights: ["AI Health Insights", "Claude AI · Clinical RAG"],
  food: ["Food Tracker", "AI Computer Vision · USDA DB"],
  coach: ["VitalCoach AI", "Personalized Health Assistant"],
  missions: ["Missions & Rewards", `${USER.xp.toLocaleString()} XP · Level ${USER.level}`],
  social: ["Health Network", "847 active members"],
  discover: ["Discover", "Nearby Services · Marketplace"],
  scan: ["Kiosk Scan", "BIA Body Composition"],
  profile: ["My Profile", USER.name],
};

export default function App() {
  const [tab, setTab] = useState("home");

  const screens = { home: Dashboard, insights: AIInsights, food: FoodTracker, coach: AICoach, missions: Missions, social: Social, discover: Discover, scan: KioskScan, profile: Profile };
  const Screen = screens[tab];
  const [title, sub] = SCREEN_TITLES[tab];

  return (
    <>
      <style>{FONTS}{CSS}</style>
      <div className="app">
        {/* SIDEBAR */}
        <div className="sidebar">
          <div className="sb-logo">⚡</div>
          {NAV.map(n => (
            <div key={n.key} className={`sb-item ${tab === n.key ? "active" : ""}`}
              onClick={() => setTab(n.key)} title={n.label} style={{ position: "relative" }}>
              {n.icon}
              {n.key === "insights" && <div className="notif-dot" />}
            </div>
          ))}
          <div className="sb-spacer" />
          <div className="sb-item" onClick={() => setTab("profile")}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg,#00C896,#0066FF)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>
              AS
            </div>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="main">
          <div className="topbar">
            <div>
              <div className="topbar-title">{title}</div>
              <div className="topbar-sub">{sub}</div>
            </div>
            <div className="flex ac gap8" style={{ marginLeft: "auto" }}>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 12, color: "#00C896", fontWeight: 700 }}>🔥 {USER.streak} days</div>
                <div style={{ fontSize: 11, color: "#4A6A60" }}>{USER.xp.toLocaleString()} XP</div>
              </div>
              <div className="avatar">{USER.avatar}</div>
            </div>
          </div>
          <div className="content">
            <Screen setTab={setTab} />
          </div>
        </div>
      </div>
    </>
  );
}
