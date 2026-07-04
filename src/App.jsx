import { useState, useEffect } from "react";

// ─── Config ────────────────────────────────────────────────────────────────
const MUSCLE_GROUPS = [
  { id: "chest_triceps", label: "Chest & Triceps", emoji: "💪", color: "#f97316", days: "Mon · Thu",
    exercises: ["Dumbbell Bench Press","Barbell Bench Press","Incline DB Press","Cable Fly","Chest Dips","Tricep Pushdown","Overhead Tricep Extension","Skull Crushers"] },
  { id: "back_biceps",   label: "Back & Biceps",   emoji: "🏋️", color: "#3b82f6", days: "Tue · Fri",
    exercises: ["Lat Pulldown","Cable Row","Deadlift","Pull-ups","DB Row","Face Pull","Dumbbell Curl","Barbell Curl","Hammer Curl"] },
  { id: "legs",          label: "Legs",             emoji: "🦵", color: "#22c55e", days: "Wed · Sat",
    exercises: ["Barbell Squat","Leg Press","Romanian Deadlift","Leg Curl","Leg Extension","Calf Raise","Bulgarian Split Squat","Lunges"] },
];

const STORAGE_KEY = "liftlog-v3";

/*
  Entry types stored per week → group:
  
  Normal:    { type:"normal",    name, sets:[{weight,reps}], notes }
  Superset:  { type:"superset",  name:"A + B", exerciseA, exerciseB,
                setsA:[{weight,reps}], setsB:[{weight,reps}], notes }
  Circuit:   { type:"circuit",   name:"Circuit 1", exercises:[{name,sets:[{weight,reps}]}], notes }
  
  All stored under logs[week][groupId][entryKey] where entryKey = name
*/

// ─── Seed ──────────────────────────────────────────────────────────────────
const SEED_DATA = {
  "2026-05-11": {
    chest_triceps: {
      "Dumbbell Bench Press": { type:"normal", name:"Dumbbell Bench Press", sets:[{weight:18,reps:10},{weight:18,reps:10},{weight:18,reps:9}], notes:"Felt easy" },
      "Incline DB Press":     { type:"normal", name:"Incline DB Press",     sets:[{weight:14,reps:10},{weight:14,reps:10},{weight:14,reps:10}], notes:"" },
      "Tricep Pushdown + Skull Crushers": { type:"superset", name:"Tricep Pushdown + Skull Crushers", exerciseA:"Tricep Pushdown", exerciseB:"Skull Crushers", setsA:[{weight:20,reps:12},{weight:20,reps:12},{weight:20,reps:10}], setsB:[{weight:15,reps:10},{weight:15,reps:10},{weight:15,reps:8}], notes:"" },
    },
    back_biceps: {
      "Lat Pulldown": { type:"normal", name:"Lat Pulldown", sets:[{weight:50,reps:10},{weight:50,reps:10},{weight:50,reps:9}], notes:"" },
      "Cable Row":    { type:"normal", name:"Cable Row",    sets:[{weight:45,reps:10},{weight:45,reps:10},{weight:45,reps:10}], notes:"" },
      "Dumbbell Curl + Hammer Curl": { type:"superset", name:"Dumbbell Curl + Hammer Curl", exerciseA:"Dumbbell Curl", exerciseB:"Hammer Curl", setsA:[{weight:12,reps:12},{weight:12,reps:12},{weight:12,reps:10}], setsB:[{weight:10,reps:12},{weight:10,reps:12},{weight:10,reps:12}], notes:"" },
    },
    legs: {
      "Leg Circuit": { type:"circuit", name:"Leg Circuit", exercises:[
        { name:"Barbell Squat",        sets:[{weight:60,reps:10},{weight:60,reps:10}] },
        { name:"Leg Press",            sets:[{weight:80,reps:12},{weight:80,reps:12}] },
        { name:"Leg Curl",             sets:[{weight:30,reps:12},{weight:30,reps:12}] },
        { name:"Leg Extension",        sets:[{weight:35,reps:12},{weight:35,reps:12}] },
        { name:"Calf Raise",           sets:[{weight:40,reps:15},{weight:40,reps:15}] },
      ], notes:"3 rounds" },
    },
  },
  "2026-05-18": {
    chest_triceps: {
      "Dumbbell Bench Press": { type:"normal", name:"Dumbbell Bench Press", sets:[{weight:20,reps:10},{weight:20,reps:9},{weight:20,reps:8}], notes:"Slight struggle last set" },
      "Incline DB Press":     { type:"normal", name:"Incline DB Press",     sets:[{weight:16,reps:10},{weight:16,reps:10},{weight:16,reps:10}], notes:"" },
      "Tricep Pushdown + Skull Crushers": { type:"superset", name:"Tricep Pushdown + Skull Crushers", exerciseA:"Tricep Pushdown", exerciseB:"Skull Crushers", setsA:[{weight:22,reps:12},{weight:22,reps:12},{weight:22,reps:10}], setsB:[{weight:15,reps:10},{weight:15,reps:10},{weight:15,reps:9}], notes:"Increased pushdown weight" },
    },
    back_biceps: {
      "Lat Pulldown": { type:"normal", name:"Lat Pulldown", sets:[{weight:55,reps:10},{weight:55,reps:10},{weight:55,reps:8}], notes:"Good pull" },
      "Cable Row":    { type:"normal", name:"Cable Row",    sets:[{weight:47.5,reps:10},{weight:47.5,reps:10},{weight:47.5,reps:10}], notes:"" },
      "Dumbbell Curl + Hammer Curl": { type:"superset", name:"Dumbbell Curl + Hammer Curl", exerciseA:"Dumbbell Curl", exerciseB:"Hammer Curl", setsA:[{weight:12,reps:12},{weight:12,reps:12},{weight:12,reps:12}], setsB:[{weight:10,reps:12},{weight:10,reps:12},{weight:10,reps:12}], notes:"" },
    },
    legs: {
      "Leg Circuit": { type:"circuit", name:"Leg Circuit", exercises:[
        { name:"Barbell Squat",        sets:[{weight:65,reps:10},{weight:65,reps:10}] },
        { name:"Leg Press",            sets:[{weight:85,reps:12},{weight:85,reps:12}] },
        { name:"Leg Curl",             sets:[{weight:32,reps:12},{weight:32,reps:12}] },
        { name:"Leg Extension",        sets:[{weight:37,reps:12},{weight:37,reps:12}] },
        { name:"Calf Raise",           sets:[{weight:40,reps:15},{weight:40,reps:15}] },
      ], notes:"Depth improved on squat" },
    },
  },
  "2026-05-25": {
    chest_triceps: {
      "Dumbbell Bench Press": { type:"normal", name:"Dumbbell Bench Press", sets:[{weight:20,reps:12},{weight:20,reps:12},{weight:20,reps:11}], notes:"More reps this week" },
      "Incline DB Press":     { type:"normal", name:"Incline DB Press",     sets:[{weight:16,reps:12},{weight:16,reps:12},{weight:16,reps:12}], notes:"" },
      "Tricep Pushdown + Skull Crushers": { type:"superset", name:"Tricep Pushdown + Skull Crushers", exerciseA:"Tricep Pushdown", exerciseB:"Skull Crushers", setsA:[{weight:22,reps:15},{weight:22,reps:15},{weight:22,reps:12}], setsB:[{weight:17,reps:10},{weight:17,reps:10},{weight:17,reps:8}], notes:"" },
    },
    back_biceps: {
      "Lat Pulldown": { type:"normal", name:"Lat Pulldown", sets:[{weight:57.5,reps:10},{weight:57.5,reps:10},{weight:57.5,reps:9}], notes:"" },
      "Cable Row":    { type:"normal", name:"Cable Row",    sets:[{weight:50,reps:10},{weight:50,reps:10},{weight:50,reps:10}], notes:"" },
      "Dumbbell Curl + Hammer Curl": { type:"superset", name:"Dumbbell Curl + Hammer Curl", exerciseA:"Dumbbell Curl", exerciseB:"Hammer Curl", setsA:[{weight:14,reps:10},{weight:14,reps:10},{weight:14,reps:9}], setsB:[{weight:12,reps:10},{weight:12,reps:10},{weight:12,reps:10}], notes:"Increased curl weight" },
    },
    legs: {
      "Leg Circuit": { type:"circuit", name:"Leg Circuit", exercises:[
        { name:"Barbell Squat",        sets:[{weight:65,reps:12},{weight:65,reps:12}] },
        { name:"Leg Press",            sets:[{weight:90,reps:12},{weight:90,reps:12}] },
        { name:"Leg Curl",             sets:[{weight:35,reps:12},{weight:35,reps:12}] },
        { name:"Leg Extension",        sets:[{weight:40,reps:12},{weight:40,reps:12}] },
        { name:"Calf Raise",           sets:[{weight:45,reps:15},{weight:45,reps:15}] },
      ], notes:"Same weight more reps" },
    },
  },
  "2026-06-01": {
    chest_triceps: {
      "Dumbbell Bench Press": { type:"normal", name:"Dumbbell Bench Press", sets:[{weight:22,reps:10},{weight:22,reps:10},{weight:22,reps:9}], notes:"Bumped weight!" },
      "Incline DB Press":     { type:"normal", name:"Incline DB Press",     sets:[{weight:18,reps:10},{weight:18,reps:10},{weight:18,reps:10}], notes:"" },
      "Tricep Pushdown + Skull Crushers": { type:"superset", name:"Tricep Pushdown + Skull Crushers", exerciseA:"Tricep Pushdown", exerciseB:"Skull Crushers", setsA:[{weight:25,reps:12},{weight:25,reps:12},{weight:25,reps:10}], setsB:[{weight:17,reps:10},{weight:17,reps:10},{weight:17,reps:10}], notes:"Feeling strong" },
    },
    back_biceps: {
      "Lat Pulldown": { type:"normal", name:"Lat Pulldown", sets:[{weight:60,reps:10},{weight:60,reps:10},{weight:60,reps:9}], notes:"Feeling the lats" },
      "Cable Row":    { type:"normal", name:"Cable Row",    sets:[{weight:52.5,reps:10},{weight:52.5,reps:10},{weight:52.5,reps:10}], notes:"" },
      "Dumbbell Curl + Hammer Curl": { type:"superset", name:"Dumbbell Curl + Hammer Curl", exerciseA:"Dumbbell Curl", exerciseB:"Hammer Curl", setsA:[{weight:14,reps:12},{weight:14,reps:12},{weight:14,reps:12}], setsB:[{weight:12,reps:12},{weight:12,reps:12},{weight:12,reps:10}], notes:"" },
    },
    legs: {
      "Leg Circuit": { type:"circuit", name:"Leg Circuit", exercises:[
        { name:"Barbell Squat",        sets:[{weight:70,reps:8},{weight:70,reps:8}] },
        { name:"Leg Press",            sets:[{weight:95,reps:12},{weight:95,reps:12}] },
        { name:"Leg Curl",             sets:[{weight:37,reps:12},{weight:37,reps:12}] },
        { name:"Leg Extension",        sets:[{weight:42,reps:12},{weight:42,reps:12}] },
        { name:"Calf Raise",           sets:[{weight:45,reps:18},{weight:45,reps:18}] },
      ], notes:"New squat PR!" },
    },
  },
};

// ─── Helpers ───────────────────────────────────────────────────────────────
function getCurrentWeek() {
  const now = new Date();
  const d = new Date(now);
  d.setDate(now.getDate() - now.getDay() + 1);
  return d.toISOString().split("T")[0];
}
function getWeekLabel(s) {
  const d = new Date(s + "T00:00:00");
  d.setDate(d.getDate() - d.getDay() + 1);
  return d.toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" });
}
function uid() { return Math.random().toString(36).slice(2,8); }
function bestSet(sets) { return sets?.reduce((b,s) => (s.weight > b.weight ? s : b), sets[0]); }
function totalVol(sets) { return sets?.reduce((t,s) => t + s.weight * s.reps, 0) || 0; }

function DeltaBadge({ current, previous, suffix="" }) {
  if (previous == null || current == null || current === "" || previous === "") return null;
  const diff = parseFloat(current) - parseFloat(previous);
  if (diff === 0) return <span style={{ color:"#6b6b8a", fontSize:11 }}>→ same</span>;
  const color = diff > 0 ? "#22c55e" : "#ef4444";
  return <span style={{ color, fontSize:11, fontWeight:700 }}>{diff>0?"▲":"▼"} {Math.abs(diff).toFixed(1)}{suffix}</span>;
}
function Badge({ color, label }) {
  return <span style={{ background:color+"22", color, fontSize:9, fontWeight:700, padding:"2px 7px", borderRadius:20, border:`1px solid ${color}44`, letterSpacing:1 }}>{label}</span>;
}

// ─── Small components ──────────────────────────────────────────────────────
function SetRow({ idx, set, onChange, onRemove, color }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:4 }}>
      <span style={{ fontSize:10, color:"#6b6b8a", width:38, flexShrink:0 }}>Set {idx+1}</span>
      <input type="number" placeholder="kg" value={set.weight}
        onChange={e => onChange({ ...set, weight: e.target.value })}
        style={{ ...inp, width:60, textAlign:"center" }} />
      <span style={{ fontSize:10, color:"#6b6b8a" }}>×</span>
      <input type="number" placeholder="reps" value={set.reps}
        onChange={e => onChange({ ...set, reps: e.target.value })}
        style={{ ...inp, width:60, textAlign:"center" }} />
      <span style={{ fontSize:10, color:"#6b6b8a" }}>reps</span>
      {onRemove && <button onClick={onRemove} style={{ background:"none", border:"none", color:"#3a3a5a", cursor:"pointer", fontSize:14, padding:"0 2px" }}>✕</button>}
    </div>
  );
}

function ExerciseChart({ weeksForEx, getWeight, color }) {
  const data = weeksForEx.map(w => ({ w, v: getWeight(w) })).filter(d => d.v != null);
  if (data.length < 2) return null;
  const vals = data.map(d => d.v);
  const min = Math.min(...vals), max = Math.max(...vals), range = max - min || 1;
  const W = 300, H = 60, px = 10, py = 10;
  const pts = data.map((d,i) => ({
    x: px + (i/(data.length-1))*(W-px*2),
    y: H - py - ((d.v-min)/range)*(H-py*2), v:d.v
  }));
  const pathD = pts.map((p,i) => `${i===0?"M":"L"} ${p.x} ${p.y}`).join(" ");
  const areaD = `${pathD} L ${pts[pts.length-1].x} ${H} L ${pts[0].x} ${H} Z`;
  const gId = "gc" + color.replace("#","") + data.length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width:"100%", height:H, display:"block" }}>
      <defs>
        <linearGradient id={gId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#${gId})`}/>
      <path d={pathD} stroke={color} strokeWidth="2" fill="none" strokeLinejoin="round"/>
      {pts.map((p,i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="3.5" fill={color}/>
          <text x={p.x} y={p.y-6} textAnchor="middle" fontSize="8" fill="#e8e8f0">{p.v}kg</text>
        </g>
      ))}
    </svg>
  );
}

// ─── LOG sub-forms ─────────────────────────────────────────────────────────
function NormalEntryForm({ groupExercises, prevData, color, onSave, existing }) {
  const [name, setName]       = useState(existing?.name || groupExercises[0]);
  const [custom, setCustom]   = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const [sets, setSets]       = useState(existing?.sets?.map(s=>({...s})) || [{weight:"",reps:""}]);
  const [notes, setNotes]     = useState(existing?.notes || "");
  const exName = isCustom && custom.trim() ? custom.trim() : name;
  const prev = prevData?.[exName];

  function addSet() { setSets(s => [...s, { weight: s[s.length-1]?.weight||"", reps:"" }]); }
  function save() {
    const filled = sets.filter(s => s.weight && s.reps);
    if (!exName || filled.length === 0) return;
    onSave({ type:"normal", name:exName, sets:filled.map(s=>({weight:parseFloat(s.weight),reps:parseInt(s.reps)})), notes });
  }
  return (
    <div>
      <div style={{ marginBottom:10 }}>
        <div style={{ fontSize:10, color:"#6b6b8a", letterSpacing:1, marginBottom:5 }}>EXERCISE</div>
        <select value={isCustom?"__custom__":name}
          onChange={e => { if(e.target.value==="__custom__"){setIsCustom(true);}else{setIsCustom(false);setName(e.target.value);} }}
          style={inp}>
          {groupExercises.map(ex=><option key={ex} value={ex}>{ex}</option>)}
          <option value="__custom__">+ Add custom...</option>
        </select>
        {isCustom && <input placeholder="Exercise name" value={custom} onChange={e=>setCustom(e.target.value)} style={{ ...inp, marginTop:6 }}/>}
      </div>
      {prev && (
        <div style={{ background:"#0d1a0d", border:"1px solid #22c55e33", borderRadius:8, padding:"8px 10px", marginBottom:10, fontSize:10 }}>
          <span style={{ color:"#22c55e", fontWeight:700 }}>Last week: </span>
          {prev.sets?.map((s,i)=><span key={i} style={{ color:"#9a9ab0", marginRight:8 }}>S{i+1}: {s.weight}kg×{s.reps}</span>)}
        </div>
      )}
      <div style={{ fontSize:10, color:"#6b6b8a", letterSpacing:1, marginBottom:6 }}>SETS</div>
      {sets.map((s,i) => (
        <SetRow key={i} idx={i} set={s} color={color}
          onChange={v => setSets(sets.map((x,j)=>j===i?v:x))}
          onRemove={sets.length>1 ? ()=>setSets(sets.filter((_,j)=>j!==i)) : null}/>
      ))}
      <button onClick={addSet} style={{ ...ghostBtn, marginTop:4, color }}>+ Add set</button>
      <div style={{ marginTop:10 }}>
        <div style={{ fontSize:10, color:"#6b6b8a", letterSpacing:1, marginBottom:4 }}>NOTES</div>
        <input placeholder="Optional notes..." value={notes} onChange={e=>setNotes(e.target.value)} style={inp}/>
      </div>
      <button onClick={save} style={{ ...saveBtn, background:`linear-gradient(135deg,${color}cc,${color})`, boxShadow:`0 3px 14px ${color}44`, marginTop:12 }}>
        SAVE EXERCISE ✓
      </button>
    </div>
  );
}

function SupersetForm({ groupExercises, prevData, color, onSave, existing }) {
  const [exA, setExA] = useState(existing?.exerciseA || groupExercises[0]);
  const [exB, setExB] = useState(existing?.exerciseB || groupExercises[1]||groupExercises[0]);
  const [customA, setCustomA] = useState(""); const [isCustomA, setIsCustomA] = useState(false);
  const [customB, setCustomB] = useState(""); const [isCustomB, setIsCustomB] = useState(false);
  const [setsA, setSetsA] = useState(existing?.setsA?.map(s=>({...s})) || [{weight:"",reps:""}]);
  const [setsB, setSetsB] = useState(existing?.setsB?.map(s=>({...s})) || [{weight:"",reps:""}]);
  const [notes, setNotes] = useState(existing?.notes || "");
  const nameA = isCustomA && customA.trim() ? customA.trim() : exA;
  const nameB = isCustomB && customB.trim() ? customB.trim() : exB;
  const ssKey = `${nameA} + ${nameB}`;
  const prevEntry = prevData?.[ssKey];

  function addSetA() { setSetsA(s=>[...s,{weight:s[s.length-1]?.weight||"",reps:""}]); }
  function addSetB() { setSetsB(s=>[...s,{weight:s[s.length-1]?.weight||"",reps:""}]); }
  function save() {
    const fa = setsA.filter(s=>s.weight&&s.reps);
    const fb = setsB.filter(s=>s.weight&&s.reps);
    if(!nameA||!nameB||fa.length===0||fb.length===0) return;
    onSave({ type:"superset", name:ssKey, exerciseA:nameA, exerciseB:nameB,
      setsA:fa.map(s=>({weight:parseFloat(s.weight),reps:parseInt(s.reps)})),
      setsB:fb.map(s=>({weight:parseFloat(s.weight),reps:parseInt(s.reps)})), notes });
  }

  const ExSelect = ({label, val, setVal, custom, setCustom, isCustom, setIsCustom, prevKey}) => {
    const p = prevData?.[prevKey];
    return (
      <div style={{ flex:1 }}>
        <div style={{ fontSize:10, color:"#6b6b8a", letterSpacing:1, marginBottom:4 }}>{label}</div>
        <select value={isCustom?"__custom__":val}
          onChange={e=>{if(e.target.value==="__custom__"){setIsCustom(true);}else{setIsCustom(false);setVal(e.target.value);}}}
          style={inp}>
          {groupExercises.map(ex=><option key={ex} value={ex}>{ex}</option>)}
          <option value="__custom__">+ Custom...</option>
        </select>
        {isCustom && <input placeholder="Name" value={custom} onChange={e=>setCustom(e.target.value)} style={{ ...inp, marginTop:4 }}/>}
        {p && <div style={{ fontSize:9, color:"#22c55e", marginTop:3 }}>Last: {bestSet(p.sets)?.weight}kg×{bestSet(p.sets)?.reps}</div>}
      </div>
    );
  };

  return (
    <div>
      <div style={{ fontSize:10, color:"#a78bfa", letterSpacing:1, marginBottom:8, fontWeight:700 }}>🔗 SUPERSET — pair two exercises, alternate sets</div>
      {prevEntry && (
        <div style={{ background:"#0d1a0d", border:"1px solid #22c55e33", borderRadius:8, padding:"8px 10px", marginBottom:10, fontSize:10 }}>
          <span style={{ color:"#22c55e", fontWeight:700 }}>Last week: </span>
          <span style={{ color:"#9a9ab0" }}>{nameA}: {prevEntry.setsA?.map((s,i)=>`S${i+1}:${s.weight}kg×${s.reps}`).join(" | ")} </span>
          <span style={{ color:"#9a9ab0", marginLeft:8 }}>{nameB}: {prevEntry.setsB?.map((s,i)=>`S${i+1}:${s.weight}kg×${s.reps}`).join(" | ")}</span>
        </div>
      )}
      <div style={{ display:"flex", gap:8, marginBottom:12 }}>
        <ExSelect label="EXERCISE A" val={exA} setVal={setExA} custom={customA} setCustom={setCustomA} isCustom={isCustomA} setIsCustom={setIsCustomA} prevKey={exA}/>
        <ExSelect label="EXERCISE B" val={exB} setVal={setExB} custom={customB} setCustom={setCustomB} isCustom={isCustomB} setIsCustom={setIsCustomB} prevKey={exB}/>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        <div>
          <div style={{ fontSize:10, color:"#f97316", fontWeight:700, marginBottom:6 }}>{nameA} SETS</div>
          {setsA.map((s,i)=><SetRow key={i} idx={i} set={s} color={color} onChange={v=>setSetsA(setsA.map((x,j)=>j===i?v:x))} onRemove={setsA.length>1?()=>setSetsA(setsA.filter((_,j)=>j!==i)):null}/>)}
          <button onClick={addSetA} style={{ ...ghostBtn, color }}>{`+ set`}</button>
        </div>
        <div>
          <div style={{ fontSize:10, color:"#a78bfa", fontWeight:700, marginBottom:6 }}>{nameB} SETS</div>
          {setsB.map((s,i)=><SetRow key={i} idx={i} set={s} color={color} onChange={v=>setSetsB(setsB.map((x,j)=>j===i?v:x))} onRemove={setsB.length>1?()=>setSetsB(setsB.filter((_,j)=>j!==i)):null}/>)}
          <button onClick={addSetB} style={{ ...ghostBtn, color }}>{`+ set`}</button>
        </div>
      </div>
      <div style={{ marginTop:10 }}>
        <input placeholder="Notes..." value={notes} onChange={e=>setNotes(e.target.value)} style={inp}/>
      </div>
      <button onClick={save} style={{ ...saveBtn, background:"linear-gradient(135deg,#7c3aed,#a78bfa)", marginTop:12 }}>
        SAVE SUPERSET ✓
      </button>
    </div>
  );
}

function CircuitForm({ groupExercises, prevData, color, onSave, existing }) {
  const [circuitName, setCircuitName] = useState(existing?.name || "Circuit 1");
  const emptyEx = () => ({ id:uid(), name:groupExercises[0], isCustom:false, custom:"", sets:[{weight:"",reps:""}] });
  const [exercises, setExercises] = useState(
    existing?.exercises?.map(e=>({ id:uid(), name:e.name, isCustom:false, custom:"", sets:e.sets.map(s=>({...s})) }))
    || Array.from({length:3}, emptyEx)
  );
  const [notes, setNotes] = useState(existing?.notes || "");
  const prevEntry = prevData?.[circuitName];

  function setEx(i, patch) { setExercises(exs => exs.map((e,j)=>j===i?{...e,...patch}:e)); }
  function setSet(ei, si, patch) { setExercises(exs => exs.map((e,j)=>j===ei?{...e,sets:e.sets.map((s,k)=>k===si?{...s,...patch}:s)}:e)); }
  function addSetToEx(i) { setExercises(exs => exs.map((e,j)=>j===i?{...e,sets:[...e.sets,{weight:e.sets[e.sets.length-1]?.weight||"",reps:""}]}:e)); }
  function addExercise() { if(exercises.length < 6) setExercises(e=>[...e,emptyEx()]); }
  function removeExercise(i) { if(exercises.length>2) setExercises(e=>e.filter((_,j)=>j!==i)); }

  function save() {
    const valid = exercises.filter(e => {
      const n = e.isCustom && e.custom.trim() ? e.custom.trim() : e.name;
      return n && e.sets.some(s=>s.weight&&s.reps);
    });
    if(valid.length < 2) return;
    onSave({ type:"circuit", name:circuitName,
      exercises: valid.map(e => ({
        name: e.isCustom && e.custom.trim() ? e.custom.trim() : e.name,
        sets: e.sets.filter(s=>s.weight&&s.reps).map(s=>({weight:parseFloat(s.weight),reps:parseInt(s.reps)}))
      })), notes });
  }

  return (
    <div>
      <div style={{ fontSize:10, color:"#a78bfa", letterSpacing:1, marginBottom:8, fontWeight:700 }}>⚡ CIRCUIT — 2–6 exercises done back to back</div>
      <div style={{ marginBottom:10 }}>
        <div style={{ fontSize:10, color:"#6b6b8a", marginBottom:4 }}>CIRCUIT NAME</div>
        <input value={circuitName} onChange={e=>setCircuitName(e.target.value)} style={inp} placeholder="e.g. Leg Circuit"/>
      </div>
      {prevEntry && (
        <div style={{ background:"#0d1a0d", border:"1px solid #22c55e33", borderRadius:8, padding:"8px 10px", marginBottom:10, fontSize:10 }}>
          <div style={{ color:"#22c55e", fontWeight:700, marginBottom:4 }}>Last week:</div>
          {prevEntry.exercises?.map((e,i)=>(
            <div key={i} style={{ color:"#9a9ab0", marginBottom:2 }}>{e.name}: {e.sets.map((s,j)=>`S${j+1}:${s.weight}kg×${s.reps}`).join(" | ")}</div>
          ))}
        </div>
      )}
      {exercises.map((ex, ei) => {
        const exName = ex.isCustom && ex.custom.trim() ? ex.custom.trim() : ex.name;
        return (
          <div key={ex.id} style={{ background:"#0d0d1e", borderRadius:10, padding:"10px 12px", marginBottom:8, border:"1px solid #2a2a4a" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
              <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                <span style={{ fontSize:10, color:"#a78bfa", fontWeight:700 }}>Ex {ei+1}</span>
                <select value={ex.isCustom?"__custom__":ex.name}
                  onChange={e=>{if(e.target.value==="__custom__"){setEx(ei,{isCustom:true});}else{setEx(ei,{isCustom:false,name:e.target.value});}}}
                  style={{ ...inp, padding:"5px 8px", fontSize:11 }}>
                  {groupExercises.map(g=><option key={g} value={g}>{g}</option>)}
                  <option value="__custom__">+ Custom...</option>
                </select>
                {ex.isCustom && <input placeholder="Name" value={ex.custom} onChange={e=>setEx(ei,{custom:e.target.value})} style={{ ...inp, padding:"5px 8px", fontSize:11, width:120 }}/>}
              </div>
              {exercises.length > 2 && <button onClick={()=>removeExercise(ei)} style={{ background:"none",border:"none",color:"#3a3a5a",cursor:"pointer",fontSize:14 }}>✕</button>}
            </div>
            {ex.sets.map((s,si) => (
              <SetRow key={si} idx={si} set={s} color={color}
                onChange={v=>setSet(ei,si,v)}
                onRemove={ex.sets.length>1?()=>setExercises(exs=>exs.map((e,j)=>j===ei?{...e,sets:e.sets.filter((_,k)=>k!==si)}:e)):null}/>
            ))}
            <button onClick={()=>addSetToEx(ei)} style={{ ...ghostBtn, color }}>+ set</button>
          </div>
        );
      })}
      {exercises.length < 6 && (
        <button onClick={addExercise} style={{ ...ghostBtn, color:"#a78bfa", marginBottom:10 }}>+ Add exercise to circuit</button>
      )}
      <input placeholder="Notes (e.g. 3 rounds, 30s rest)..." value={notes} onChange={e=>setNotes(e.target.value)} style={inp}/>
      <button onClick={save} style={{ ...saveBtn, background:"linear-gradient(135deg,#a78bfa,#7c3aed)", marginTop:12 }}>
        SAVE CIRCUIT ✓
      </button>
    </div>
  );
}

// ─── History: entry detail ─────────────────────────────────────────────────
function EntryDetail({ entry, prev, color, week, onDelete }) {
  const [open, setOpen] = useState(false);
  if (entry.type === "normal") {
    const best = bestSet(entry.sets);
    const vol  = totalVol(entry.sets);
    const prevBest = prev ? bestSet(prev.sets) : null;
    return (
      <div style={{ borderTop:"1px solid #12122a" }}>
        <div onClick={()=>setOpen(o=>!o)} style={{ padding:"10px 14px", cursor:"pointer", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <div style={{ fontSize:11, color:"#c4c4d4", fontWeight:700, marginBottom:4 }}>{entry.name}</div>
            <div style={{ display:"flex", gap:10, alignItems:"center" }}>
              <span style={{ fontSize:15, fontWeight:800 }}>{best?.weight}<span style={{ fontSize:10, color:"#6b6b8a" }}>kg</span></span>
              <span style={{ fontSize:10, color:"#6b6b8a" }}>{entry.sets.length} sets · vol {vol}kg</span>
              {prevBest && <DeltaBadge current={best?.weight} previous={prevBest?.weight} suffix="kg"/>}
            </div>
          </div>
          <span style={{ color:"#6b6b8a", fontSize:12, transform:open?"rotate(90deg)":"rotate(0)", display:"block", transition:"transform 0.15s" }}>›</span>
        </div>
        {open && (
          <div style={{ padding:"0 14px 12px" }}>
            {entry.sets.map((s,i)=>(
              <div key={i} style={{ display:"flex", gap:12, fontSize:11, color:"#9a9ab0", marginBottom:3 }}>
                <span style={{ color:"#6b6b8a", width:36 }}>Set {i+1}</span>
                <span style={{ fontWeight:700, color:"#e8e8f0" }}>{s.weight}kg</span>
                <span>× {s.reps} reps</span>
                {prev?.sets?.[i] && <DeltaBadge current={s.weight} previous={prev.sets[i].weight} suffix="kg"/>}
              </div>
            ))}
            {entry.notes && <div style={{ fontSize:10, color:"#6b6b8a", fontStyle:"italic", marginTop:6 }}>"{entry.notes}"</div>}
            <button onClick={()=>onDelete()} style={{ ...ghostBtn, color:"#ef4444", marginTop:8 }}>✕ remove</button>
          </div>
        )}
      </div>
    );
  }
  if (entry.type === "superset") {
    const bestA = bestSet(entry.setsA), bestB = bestSet(entry.setsB);
    const prevEntry = prev;
    return (
      <div style={{ borderTop:"1px solid #12122a" }}>
        <div onClick={()=>setOpen(o=>!o)} style={{ padding:"10px 14px", cursor:"pointer", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:4 }}>
              <Badge color="#a78bfa" label="SUPERSET"/>
              <span style={{ fontSize:11, color:"#c4c4d4", fontWeight:700 }}>{entry.exerciseA} + {entry.exerciseB}</span>
            </div>
            <div style={{ fontSize:10, color:"#6b6b8a" }}>
              {entry.exerciseA}: {bestA?.weight}kg · {entry.exerciseB}: {bestB?.weight}kg
            </div>
          </div>
          <span style={{ color:"#6b6b8a", fontSize:12, transform:open?"rotate(90deg)":"rotate(0)", display:"block", transition:"transform 0.15s" }}>›</span>
        </div>
        {open && (
          <div style={{ padding:"0 14px 12px" }}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:8 }}>
              {[{label:entry.exerciseA, sets:entry.setsA, prevSets:prevEntry?.setsA},{label:entry.exerciseB, sets:entry.setsB, prevSets:prevEntry?.setsB}].map(({label,sets,prevSets},gi)=>(
                <div key={gi}>
                  <div style={{ fontSize:9, color:"#a78bfa", fontWeight:700, letterSpacing:1, marginBottom:4 }}>{label}</div>
                  {sets.map((s,i)=>(
                    <div key={i} style={{ fontSize:10, color:"#9a9ab0", marginBottom:2, display:"flex", gap:6 }}>
                      <span style={{ color:"#6b6b8a" }}>S{i+1}</span>
                      <span style={{ fontWeight:700, color:"#e8e8f0" }}>{s.weight}kg</span>
                      <span>×{s.reps}</span>
                      {prevSets?.[i] && <DeltaBadge current={s.weight} previous={prevSets[i].weight} suffix="kg"/>}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            {entry.notes && <div style={{ fontSize:10, color:"#6b6b8a", fontStyle:"italic" }}>"{entry.notes}"</div>}
            <button onClick={()=>onDelete()} style={{ ...ghostBtn, color:"#ef4444", marginTop:8 }}>✕ remove</button>
          </div>
        )}
      </div>
    );
  }
  if (entry.type === "circuit") {
    return (
      <div style={{ borderTop:"1px solid #12122a" }}>
        <div onClick={()=>setOpen(o=>!o)} style={{ padding:"10px 14px", cursor:"pointer", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:4 }}>
              <Badge color="#f59e0b" label="CIRCUIT"/>
              <span style={{ fontSize:11, color:"#c4c4d4", fontWeight:700 }}>{entry.name}</span>
            </div>
            <div style={{ fontSize:10, color:"#6b6b8a" }}>{entry.exercises?.length} exercises</div>
          </div>
          <span style={{ color:"#6b6b8a", fontSize:12, transform:open?"rotate(90deg)":"rotate(0)", display:"block", transition:"transform 0.15s" }}>›</span>
        </div>
        {open && (
          <div style={{ padding:"0 14px 12px" }}>
            {entry.exercises?.map((ex,ei)=>{
              const prevEx = prev?.exercises?.[ei];
              return (
                <div key={ei} style={{ marginBottom:8 }}>
                  <div style={{ fontSize:10, color:"#f59e0b", fontWeight:700, marginBottom:3 }}>{ex.name}</div>
                  {ex.sets.map((s,si)=>(
                    <div key={si} style={{ fontSize:10, color:"#9a9ab0", marginBottom:2, display:"flex", gap:6 }}>
                      <span style={{ color:"#6b6b8a" }}>S{si+1}</span>
                      <span style={{ fontWeight:700, color:"#e8e8f0" }}>{s.weight}kg</span>
                      <span>×{s.reps}</span>
                      {prevEx?.sets?.[si] && <DeltaBadge current={s.weight} previous={prevEx.sets[si].weight} suffix="kg"/>}
                    </div>
                  ))}
                </div>
              );
            })}
            {entry.notes && <div style={{ fontSize:10, color:"#6b6b8a", fontStyle:"italic" }}>"{entry.notes}"</div>}
            <button onClick={()=>onDelete()} style={{ ...ghostBtn, color:"#ef4444", marginTop:8 }}>✕ remove</button>
          </div>
        )}
      </div>
    );
  }
  return null;
}

// ─── Main App ──────────────────────────────────────────────────────────────
export default function WorkoutTracker() {
  const [logs, setLogs]               = useState({});
  const [activeTab, setActiveTab]     = useState("log");
  const [selectedWeek, setWeek]       = useState(getCurrentWeek());
  const [selectedGroup, setGroup]     = useState(MUSCLE_GROUPS[0].id);
  const [entryType, setEntryType]     = useState("normal"); // normal | superset | circuit
  const [toast, setToast]             = useState(null);
  const [expandedWeeks, setExpWeeks]  = useState({});
  const [expandedGroups, setExpGroups]= useState({});
  const [historyGroup, setHistGroup]  = useState(MUSCLE_GROUPS[0].id);
  const [historyView, setHistView]    = useState("by_exercise");
  const [formKey, setFormKey]         = useState(0); // bump to reset form

  useEffect(() => {
    (async () => {
      try {
        const r = await localStorage.get(STORAGE_KEY);
        if (r?.value) { const p = JSON.parse(r.value); if(Object.keys(p).length>0){setLogs(p);return;} }
        setLogs(SEED_DATA);
        await localStorage.set(STORAGE_KEY, JSON.stringify(SEED_DATA));
      } catch { setLogs(SEED_DATA); }
    })();
  }, []);

  function showToast(msg) { setToast(msg); setTimeout(()=>setToast(null),2500); }

  async function saveLogs(updated) {
    setLogs(updated);
    try { await localStorage.set(STORAGE_KEY, JSON.stringify(updated)); } catch {}
  }

  function handleSaveEntry(entry) {
    const updated = JSON.parse(JSON.stringify(logs));
    if(!updated[selectedWeek]) updated[selectedWeek]={};
    if(!updated[selectedWeek][selectedGroup]) updated[selectedWeek][selectedGroup]={};
    updated[selectedWeek][selectedGroup][entry.name] = entry;
    saveLogs(updated);
    setFormKey(k=>k+1);
    showToast(`✓ ${entry.name} saved!`);
  }

  function handleDelete(week, groupId, key) {
    const updated = JSON.parse(JSON.stringify(logs));
    delete updated[week][groupId][key];
    if(Object.keys(updated[week][groupId]).length===0) delete updated[week][groupId];
    if(Object.keys(updated[week]).length===0) delete updated[week];
    saveLogs(updated);
  }

  async function loadSampleData() {
    setLogs(SEED_DATA);
    await localStorage.set(STORAGE_KEY, JSON.stringify(SEED_DATA));
    showToast("✓ Sample data loaded!");
  }

  const sortedWeeks = Object.keys(logs).sort((a,b)=>new Date(b)-new Date(a));
  const currentGroup = MUSCLE_GROUPS.find(g=>g.id===selectedGroup);
  const prevWeekForLog = (() => { const ws=Object.keys(logs).filter(w=>w<selectedWeek).sort(); return ws.length?ws[ws.length-1]:null; })();
  const prevGroupData = prevWeekForLog ? (logs[prevWeekForLog]?.[selectedGroup]||{}) : {};
  const thisWeekGroupData = logs[selectedWeek]?.[selectedGroup] || {};

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#0f0f1a 0%,#1a1a2e 50%,#16213e 100%)", fontFamily:"'DM Mono','Fira Code',monospace", color:"#e8e8f0", paddingBottom:80 }}>

      {/* Header */}
      <div style={{ background:"linear-gradient(90deg,#0d0d1a,#1e1e3f)", borderBottom:"1px solid #2a2a4a", padding:"20px 20px 14px", position:"sticky", top:0, zIndex:10 }}>
        <div style={{ maxWidth:540, margin:"0 auto", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <span style={{ fontSize:20 }}>🏋️</span>
              <h1 style={{ margin:0, fontSize:18, fontWeight:800, letterSpacing:1, color:"#a78bfa" }}>LIFT LOG</h1>
              <Badge color="#22c55e" label="LIVE"/>
            </div>
            <p style={{ margin:"3px 0 0", fontSize:10, color:"#6b6b8a" }}>TRACK · PROGRESS · DOMINATE</p>
          </div>
          <button onClick={loadSampleData} style={{ background:"none", border:"1px solid #2a2a4a", borderRadius:6, color:"#6b6b8a", cursor:"pointer", fontFamily:"inherit", fontSize:9, letterSpacing:1, padding:"4px 8px" }}>SAMPLE DATA</button>
        </div>
      </div>

      <div style={{ maxWidth:540, margin:"0 auto", padding:"16px 14px 0" }}>

        {/* Tabs */}
        <div style={{ display:"flex", background:"#12122a", borderRadius:12, padding:4, marginBottom:20, border:"1px solid #2a2a4a" }}>
          {[["log","📝 Log"],["history","📈 History"],["overview","🗂 Overview"]].map(([id,label])=>(
            <button key={id} onClick={()=>setActiveTab(id)} style={{ flex:1, padding:"9px 0", border:"none", borderRadius:9, cursor:"pointer", fontFamily:"inherit", fontWeight:700, fontSize:10, letterSpacing:1.5, textTransform:"uppercase", transition:"all 0.2s", background:activeTab===id?"linear-gradient(135deg,#7c3aed,#a78bfa)":"transparent", color:activeTab===id?"#fff":"#6b6b8a" }}>{label}</button>
          ))}
        </div>

        {/* ══ LOG TAB ══ */}
        {activeTab === "log" && (
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>

            {/* Week picker */}
            <div style={card}>
              <label style={lbl}>WEEK</label>
              <input type="date" value={selectedWeek} onChange={e=>setWeek(e.target.value)} style={inp}/>
              <div style={{ fontSize:10, color:"#6b6b8a", marginTop:5 }}>Week of {getWeekLabel(selectedWeek)}</div>
            </div>

            {/* Muscle group */}
            <div style={{ display:"flex", gap:8 }}>
              {MUSCLE_GROUPS.map(g=>(
                <button key={g.id} onClick={()=>{setGroup(g.id);setFormKey(k=>k+1);}} style={{ flex:1, padding:"10px 4px", border:`1px solid ${selectedGroup===g.id?g.color+"66":"#2a2a4a"}`, borderRadius:10, cursor:"pointer", fontFamily:"inherit", fontSize:9, fontWeight:700, textTransform:"uppercase", background:selectedGroup===g.id?g.color+"33":"#12122a", color:selectedGroup===g.id?g.color:"#6b6b8a" }}>
                  <div style={{ fontSize:16, marginBottom:3 }}>{g.emoji}</div>
                  <div>{g.label}</div>
                  <div style={{ fontSize:8, opacity:0.7, marginTop:2 }}>{g.days}</div>
                </button>
              ))}
            </div>

            {/* Entry type picker */}
            <div style={{ display:"flex", gap:6 }}>
              {[["normal","💪 Exercise"],["superset","🔗 Superset"],["circuit","⚡ Circuit"]].map(([t,label])=>(
                <button key={t} onClick={()=>{setEntryType(t);setFormKey(k=>k+1);}} style={{ flex:1, padding:"8px 4px", border:`1px solid ${entryType===t?"#a78bfa66":"#2a2a4a"}`, borderRadius:8, cursor:"pointer", fontFamily:"inherit", fontSize:9, fontWeight:700, background:entryType===t?"#1e1e3f":"#12122a", color:entryType===t?"#a78bfa":"#6b6b8a" }}>{label}</button>
              ))}
            </div>

            {/* Already logged this session */}
            {Object.keys(thisWeekGroupData).length > 0 && (
              <div style={{ ...card, background:"#0f1520", border:"1px solid #3b82f633", padding:"10px 14px" }}>
                <div style={{ fontSize:10, color:"#3b82f6", fontWeight:700, marginBottom:6 }}>✓ LOGGED THIS WEEK</div>
                {Object.values(thisWeekGroupData).map((e,i)=>(
                  <div key={i} style={{ fontSize:10, color:"#6b6b8a", marginBottom:2 }}>
                    {e.type==="superset"&&<span style={{ color:"#a78bfa" }}>SS </span>}
                    {e.type==="circuit"&&<span style={{ color:"#f59e0b" }}>CKT </span>}
                    {e.name}
                  </div>
                ))}
              </div>
            )}

            {/* The form */}
            <div style={{ ...card }}>
              {entryType === "normal" && (
                <NormalEntryForm key={`n-${formKey}`} groupExercises={currentGroup.exercises} prevData={prevGroupData} color={currentGroup.color} onSave={handleSaveEntry}/>
              )}
              {entryType === "superset" && (
                <SupersetForm key={`ss-${formKey}`} groupExercises={currentGroup.exercises} prevData={prevGroupData} color={currentGroup.color} onSave={handleSaveEntry}/>
              )}
              {entryType === "circuit" && (
                <CircuitForm key={`ckt-${formKey}`} groupExercises={currentGroup.exercises} prevData={prevGroupData} color={currentGroup.color} onSave={handleSaveEntry}/>
              )}
            </div>
          </div>
        )}

        {/* ══ HISTORY TAB ══ */}
        {activeTab === "history" && (
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {/* View toggle */}
            <div style={{ display:"flex", background:"#12122a", borderRadius:10, padding:3, border:"1px solid #2a2a4a" }}>
              {[["by_exercise","📊 By Exercise"],["by_week","📅 By Week"]].map(([id,label])=>(
                <button key={id} onClick={()=>setHistView(id)} style={{ flex:1, padding:"8px 0", border:"none", borderRadius:8, cursor:"pointer", fontFamily:"inherit", fontWeight:700, fontSize:10, letterSpacing:1, textTransform:"uppercase", background:historyView===id?"#1e1e3f":"transparent", color:historyView===id?"#a78bfa":"#6b6b8a", borderBottom:historyView===id?"2px solid #a78bfa":"2px solid transparent", transition:"all 0.15s" }}>{label}</button>
              ))}
            </div>

            {sortedWeeks.length === 0 && (
              <div style={{ ...card, textAlign:"center", color:"#6b6b8a", padding:40 }}>
                No workouts logged yet.<br/><br/>
                <button onClick={loadSampleData} style={{ ...saveBtn, background:"linear-gradient(135deg,#7c3aed,#a78bfa)" }}>LOAD SAMPLE DATA</button>
              </div>
            )}

            {/* BY EXERCISE */}
            {historyView==="by_exercise" && sortedWeeks.length>0 && (
              <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                {/* Group tabs */}
                <div style={{ display:"flex", gap:6 }}>
                  {MUSCLE_GROUPS.map(g=>(
                    <button key={g.id} onClick={()=>setHistGroup(g.id)} style={{ flex:1, padding:"8px 4px", border:`1px solid ${historyGroup===g.id?g.color+"66":"#2a2a4a"}`, borderRadius:8, cursor:"pointer", fontFamily:"inherit", fontSize:9, fontWeight:700, textTransform:"uppercase", background:historyGroup===g.id?g.color+"33":"#12122a", color:historyGroup===g.id?g.color:"#6b6b8a" }}>
                      <div style={{ fontSize:14, marginBottom:2 }}>{g.emoji}</div>
                      <div>{g.label}</div>
                    </button>
                  ))}
                </div>

                {(() => {
                  const group = MUSCLE_GROUPS.find(g=>g.id===historyGroup);
                  // Collect all unique entry keys across all weeks for this group
                  const entryKeys = Array.from(new Set(
                    sortedWeeks.flatMap(w=>Object.keys(logs[w]?.[historyGroup]||{}))
                  ));
                  if(entryKeys.length===0) return <div style={{ ...card, textAlign:"center", color:"#6b6b8a", padding:30 }}>No data for {group.label} yet.</div>;

                  return entryKeys.map(key => {
                    const weeksForKey = sortedWeeks.filter(w=>logs[w]?.[historyGroup]?.[key]).reverse(); // oldest first
                    const sample = logs[weeksForKey[0]]?.[historyGroup]?.[key];
                    const entType = sample?.type;
                    const typeColor = entType==="superset"?"#a78bfa":entType==="circuit"?"#f59e0b":group.color;
                    const typeLabel = entType==="superset"?"SUPERSET":entType==="circuit"?"CIRCUIT":"EXERCISE";

                    // For chart: use best set weight of first exercise (or exerciseA for superset)
                    const getChartWeight = w => {
                      const e = logs[w]?.[historyGroup]?.[key];
                      if(!e) return null;
                      if(e.type==="normal") return bestSet(e.sets)?.weight;
                      if(e.type==="superset") return bestSet(e.setsA)?.weight;
                      if(e.type==="circuit") return bestSet(e.exercises?.[0]?.sets)?.weight;
                      return null;
                    };
                    const firstVal = getChartWeight(weeksForKey[0]);
                    const lastVal  = getChartWeight(weeksForKey[weeksForKey.length-1]);
                    const totalGain = (firstVal!=null&&lastVal!=null) ? lastVal-firstVal : null;

                    return (
                      <div key={key} style={{ ...card, padding:0, overflow:"hidden", border:`1px solid ${typeColor}33` }}>
                        {/* Header */}
                        <div style={{ padding:"12px 14px", background:typeColor+"11", borderBottom:`1px solid ${typeColor}22`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                          <div>
                            <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:3 }}>
                              <Badge color={typeColor} label={typeLabel}/>
                              <span style={{ fontSize:12, fontWeight:800, color:typeColor }}>{key}</span>
                            </div>
                            <div style={{ fontSize:10, color:"#6b6b8a" }}>{weeksForKey.length} week{weeksForKey.length!==1?"s":""} tracked</div>
                          </div>
                          {totalGain !== null && totalGain !== 0 && (
                            <div style={{ textAlign:"right" }}>
                              <div style={{ fontSize:9, color:"#6b6b8a", marginBottom:2 }}>TOTAL GAIN</div>
                              <span style={{ fontSize:13, fontWeight:800, color:totalGain>0?"#22c55e":"#ef4444" }}>{totalGain>0?"+":""}{totalGain.toFixed(1)}kg</span>
                            </div>
                          )}
                        </div>

                        {/* Chart */}
                        {weeksForKey.length >= 2 && (
                          <div style={{ padding:"10px 14px 0", background:"#0d0d1a" }}>
                            <ExerciseChart weeksForEx={weeksForKey} getWeight={getChartWeight} color={typeColor}/>
                          </div>
                        )}

                        {/* Week rows — newest first, each expandable */}
                        <div style={{ background:"#0d0d1a" }}>
                          {[...weeksForKey].reverse().map((week, wi, arr) => {
                            const entry = logs[week][historyGroup][key];
                            const olderWeek = arr[wi+1];
                            const prev = olderWeek ? logs[olderWeek]?.[historyGroup]?.[key] : null;
                            const isLatest = wi===0;
                            return (
                              <EntryDetail key={week}
                                entry={entry} prev={prev} color={typeColor} week={week}
                                isLatest={isLatest}
                                weekLabel={getWeekLabel(week)}
                                onDelete={()=>handleDelete(week, historyGroup, key)}
                              />
                            );
                          })}
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            )}

            {/* BY WEEK */}
            {historyView==="by_week" && sortedWeeks.map((week, wi)=>{
              const isCurrentWeek = week===getCurrentWeek();
              const prevWeek = sortedWeeks[wi+1];
              const weekData = logs[week]||{};
              const isWeekExpanded = expandedWeeks[week]!==false;
              const groupCount = Object.keys(weekData).length;
              return (
                <div key={week} style={{ ...card, padding:0, overflow:"hidden", border:`1px solid ${isCurrentWeek?"#a78bfa55":"#2a2a4a"}` }}>
                  <div onClick={()=>setExpWeeks(e=>({...e,[week]:!isWeekExpanded}))} style={{ padding:"13px 14px", cursor:"pointer", display:"flex", justifyContent:"space-between", alignItems:"center", background:isCurrentWeek?"#1a1030":"transparent" }}>
                    <div>
                      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                        <span style={{ fontSize:13, fontWeight:800, color:isCurrentWeek?"#a78bfa":"#e8e8f0" }}>Week of {getWeekLabel(week)}</span>
                        {isCurrentWeek&&<Badge color="#a78bfa" label="THIS WEEK"/>}
                        {wi===0&&!isCurrentWeek&&<Badge color="#22c55e" label="LATEST"/>}
                      </div>
                      <div style={{ fontSize:10, color:"#6b6b8a", marginTop:3 }}>{groupCount} muscle group{groupCount!==1?"s":""} logged</div>
                    </div>
                    <span style={{ color:"#6b6b8a", fontSize:16, display:"block", transition:"transform 0.2s", transform:isWeekExpanded?"rotate(90deg)":"rotate(0deg)" }}>›</span>
                  </div>
                  {isWeekExpanded && (
                    <div style={{ borderTop:"1px solid #2a2a4a" }}>
                      {MUSCLE_GROUPS.map(group=>{
                        const groupData = weekData[group.id];
                        if(!groupData||Object.keys(groupData).length===0) return null;
                        const prevGrpData = prevWeek?(logs[prevWeek]?.[group.id]||{}):{};
                        const gk = `${week}-${group.id}`;
                        const isGrpExp = expandedGroups[gk]!==false;
                        return (
                          <div key={group.id} style={{ borderBottom:"1px solid #1a1a2e" }}>
                            <div onClick={()=>setExpGroups(e=>({...e,[gk]:!isGrpExp}))} style={{ padding:"10px 14px", cursor:"pointer", display:"flex", justifyContent:"space-between", alignItems:"center", background:group.color+"0a" }}>
                              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                                <span style={{ fontSize:14 }}>{group.emoji}</span>
                                <span style={{ fontSize:11, fontWeight:700, color:group.color }}>{group.label.toUpperCase()}</span>
                                <span style={{ fontSize:10, color:"#6b6b8a" }}>{Object.keys(groupData).length} entries</span>
                              </div>
                              <span style={{ color:"#6b6b8a", fontSize:13, transform:isGrpExp?"rotate(90deg)":"rotate(0)", display:"block", transition:"transform 0.2s" }}>›</span>
                            </div>
                            {isGrpExp && (
                              <div style={{ background:"#0d0d1a" }}>
                                {Object.entries(groupData).map(([key, entry])=>(
                                  <EntryDetail key={key} entry={entry} prev={prevGrpData[key]} color={group.color} week={week} weekLabel={getWeekLabel(week)} onDelete={()=>handleDelete(week,group.id,key)}/>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ══ OVERVIEW TAB ══ */}
        {activeTab==="overview" && (
          <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
            {MUSCLE_GROUPS.map(group=>{
              const weeksWithGroup = sortedWeeks.filter(w=>logs[w]?.[group.id]&&Object.keys(logs[w][group.id]).length>0);
              if(weeksWithGroup.length===0) return (
                <div key={group.id} style={{ ...card, opacity:0.4 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}><span style={{ fontSize:18 }}>{group.emoji}</span><span style={{ fontWeight:700, color:group.color }}>{group.label}</span></div>
                  <div style={{ fontSize:11, color:"#6b6b8a" }}>No data yet</div>
                </div>
              );
              const latestWeek = weeksWithGroup[0];
              const prevWeek = weeksWithGroup[1];
              const latestData = logs[latestWeek][group.id];
              const prevData = prevWeek?logs[prevWeek][group.id]:null;
              return (
                <div key={group.id} style={{ ...card, border:`1px solid ${group.color}33`, padding:0, overflow:"hidden" }}>
                  <div style={{ padding:"12px 14px", background:group.color+"11", borderBottom:`1px solid ${group.color}22`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <span style={{ fontSize:18 }}>{group.emoji}</span>
                      <div>
                        <div style={{ fontWeight:800, color:group.color, fontSize:13 }}>{group.label}</div>
                        <div style={{ fontSize:10, color:"#6b6b8a" }}>{group.days} · {weeksWithGroup.length} weeks tracked</div>
                      </div>
                    </div>
                    <div style={{ fontSize:10, color:"#6b6b8a", textAlign:"right" }}>Latest:<br/><span style={{ color:"#e8e8f0", fontWeight:700 }}>{getWeekLabel(latestWeek)}</span></div>
                  </div>
                  {Object.entries(latestData).map(([key,entry],i,arr)=>{
                    const prev = prevData?.[key];
                    const typeColor = entry.type==="superset"?"#a78bfa":entry.type==="circuit"?"#f59e0b":group.color;
                    const summary = entry.type==="normal" ? `${bestSet(entry.sets)?.weight}kg best · ${entry.sets.length} sets`
                      : entry.type==="superset" ? `${entry.exerciseA} + ${entry.exerciseB}`
                      : `${entry.exercises?.length} exercises`;
                    const curBest = entry.type==="normal"?bestSet(entry.sets)?.weight:entry.type==="superset"?bestSet(entry.setsA)?.weight:bestSet(entry.exercises?.[0]?.sets)?.weight;
                    const prevBest = prev?.type==="normal"?bestSet(prev.sets)?.weight:prev?.type==="superset"?bestSet(prev.setsA)?.weight:bestSet(prev?.exercises?.[0]?.sets)?.weight;
                    return (
                      <div key={key} style={{ padding:"10px 14px", borderBottom:i<arr.length-1?`1px solid ${group.color}11`:"none", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                        <div>
                          <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:2 }}>
                            {entry.type!=="normal"&&<Badge color={typeColor} label={entry.type==="superset"?"SS":"CKT"}/>}
                            <span style={{ fontSize:11, color:"#9a9ab0" }}>{key}</span>
                          </div>
                          <div style={{ fontSize:10, color:"#6b6b8a" }}>{summary}</div>
                        </div>
                        <div style={{ textAlign:"right" }}>
                          {prev?<DeltaBadge current={curBest} previous={prevBest} suffix="kg"/>:<span style={{ fontSize:10, color:"#6b6b8a" }}>first entry</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {toast && (
        <div style={{ position:"fixed", bottom:28, left:"50%", transform:"translateX(-50%)", background:"#22c55e", color:"#000", padding:"11px 22px", borderRadius:100, fontWeight:700, fontSize:12, fontFamily:"inherit", letterSpacing:0.5, boxShadow:"0 4px 20px #22c55e44", zIndex:100, whiteSpace:"nowrap" }}>
          {toast}
        </div>
      )}
    </div>
  );
}

// ─── Style constants ───────────────────────────────────────────────────────
const card  = { background:"#12122a", border:"1px solid #2a2a4a", borderRadius:14, padding:"14px" };
const lbl   = { display:"block", fontSize:10, color:"#6b6b8a", letterSpacing:2, marginBottom:7, fontWeight:700 };
const inp   = { width:"100%", background:"#0d0d1e", border:"1px solid #2a2a4a", borderRadius:8, padding:"9px 11px", color:"#e8e8f0", fontFamily:"inherit", fontSize:13, outline:"none", boxSizing:"border-box" };
const ghostBtn = { background:"none", border:"none", cursor:"pointer", fontFamily:"inherit", fontSize:11, fontWeight:700, padding:"4px 0", letterSpacing:0.5 };
const saveBtn  = { width:"100%", padding:"14px", color:"#fff", border:"none", borderRadius:12, fontSize:13, fontWeight:800, fontFamily:"inherit", letterSpacing:2, cursor:"pointer", textTransform:"uppercase" };