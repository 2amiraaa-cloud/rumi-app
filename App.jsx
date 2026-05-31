import { useState, useEffect, useRef } from "react";

// ─── DATA ───────────────────────────────────────────────────────────────────
const PHASES = [
  {
    id:1, name:"Acknowledge & Stabilize", weeks:"Week 1–2", color:"#D4A96A",
    glow:"rgba(212,169,106,0.12)", icon:"🌱",
    quote:"Be grateful for whoever comes, because each has been sent as a guide from beyond.",
    tasks:["Write down what I'm carrying — pain, patterns, fears","Name my emotional state today (one word)","Establish one grounding habit","Reduce one numbing habit, even slightly"],
  },
  {
    id:2, name:"Understand the Root", weeks:"Week 3–4", color:"#A8C4B0",
    glow:"rgba(168,196,176,0.12)", icon:"🔍",
    quote:"Yesterday I was clever, so I wanted to change the world. Today I am wise, so I am changing myself.",
    tasks:["Ask: When did I first feel this way?","Look for patterns in my reactions","Journal: What am I really afraid of?","Journal: What do I need that I haven't given myself?","Journal: What am I still holding onto?"],
  },
  {
    id:3, name:"Release & Reframe", weeks:"Week 5–6", color:"#C4A8C8",
    glow:"rgba(196,168,200,0.12)", icon:"🕊️",
    quote:"The wound is the place where the light enters you.",
    tasks:["Write unsent letters — then release them","Challenge one distorted belief","Practice self-compassion actively","Let myself grieve what needs to be grieved"],
  },
  {
    id:4, name:"Rebuild & Integrate", weeks:"Week 7–8", color:"#A8B8D4",
    glow:"rgba(168,184,212,0.12)", icon:"🌿",
    quote:"Let yourself be silently drawn by the strange pull of what you really love.",
    tasks:["Identify my core values","Set one meaningful boundary","Reconnect with something that brings genuine joy","Build or nurture one honest relationship"],
  },
];

const DAILY = [
  {id:"water", label:"Water & movement", icon:"💧"},
  {id:"stillness", label:"Moment of stillness", icon:"🌙"},
  {id:"checkin", label:"Honest self check-in", icon:"💬"},
];

const MOODS = ["💔","😔","😐","🙂","✨"];
const MOOD_LABELS = ["Heavy","Low","Neutral","Okay","Light"];

const RUMI_GREETINGS = [
  "The quieter you become, the more you can hear.",
  "Every moment is made glorious by the light of love.",
  "You are not a drop in the ocean. You are the entire ocean in a drop.",
  "Raise your words, not your voice. It is rain that grows flowers, not thunder.",
  "Let the beauty of what you love be what you do.",
  "Be a lamp, or a lifeboat, or a ladder.",
  "Silence is the language of God; all else is poor translation.",
];

const ROADMAP = [
  { phase:"Testing", status:"active", icon:"🧪", desc:"Personal use — feel what works, what's missing", eta:"Now" },
  { phase:"AI Layer", status:"next", icon:"🤖", desc:"Rumi responds to your reflections with a question or quote", eta:"v2" },
  { phase:"Mobile App", status:"planned", icon:"📱", desc:"PWA / native — healing happens at 11pm on phones", eta:"v3" },
  { phase:"Bilingual", status:"planned", icon:"🌐", desc:"Arabic / English toggle — underserved market", eta:"v3" },
  { phase:"Weekly Letter", status:"planned", icon:"✉️", desc:"Sunday summary written by Rumi in poetic language", eta:"v4" },
  { phase:"Community", status:"planned", icon:"🌿", desc:"Small intentional circle — not social media", eta:"v5" },
  { phase:"Monetize", status:"future", icon:"💛", desc:"Free core, paid depth — $8–15/month per user", eta:"v6" },
];

const ENHANCEMENTS = [
  { title:"AI Reflection Response", priority:"High", effort:"Medium", desc:"After saving a note, Rumi replies with a gentle Rumi quote or question tailored to what you wrote", tag:"AI" },
  { title:"Bilingual Toggle", priority:"High", effort:"Low", desc:"Full Arabic/English switch — right-to-left layout, translated content, Arabic Rumi quotes", tag:"i18n" },
  { title:"Sunday Letter", priority:"Medium", effort:"Medium", desc:"Auto-generated weekly summary in poetic tone — mood arc, what you worked on, a closing verse", tag:"AI" },
  { title:"Evening Nudge", priority:"Medium", effort:"Low", desc:"Soft in-app reminder at 9pm if you haven't checked in — 'Rumi is waiting for you tonight'", tag:"UX" },
  { title:"Founder Notes Tab", priority:"High", effort:"Low", desc:"Hidden section to log product observations as a tester — what felt off, what felt right", tag:"Product" },
  { title:"Phase Completion Ritual", priority:"Medium", effort:"Low", desc:"When you complete a phase, a small ceremony moment — quote, reflection prompt, and transition", tag:"UX" },
  { title:"Offline Mode", priority:"Low", effort:"High", desc:"Works fully without internet — critical for emotional moments when connectivity drops", tag:"Tech" },
];

function getTodayKey() { return new Date().toISOString().split("T")[0]; }
function getWeekDays() {
  const days = [], today = new Date();
  for (let i=6;i>=0;i--) { const d=new Date(today); d.setDate(today.getDate()-i); days.push(d.toISOString().split("T")[0]); }
  return days;
}

// ─── MAIN ────────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("app"); // app | dashboard
  const [appView, setAppView] = useState("today");
  const [dashView, setDashView] = useState("overview");
  const [activePhase, setActivePhase] = useState(0);
  const [data, setData] = useState(() => { try { return JSON.parse(localStorage.getItem("rumi_v2")||"{}"); } catch { return {}; } });
  const [note, setNote] = useState("");
  const [aiReply, setAiReply] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [founderNote, setFounderNote] = useState("");
  const [founderNotes, setFounderNotes] = useState(() => { try { return JSON.parse(localStorage.getItem("rumi_founder")||"[]"); } catch { return []; } });
  const [loaded, setLoaded] = useState(false);
  const today = getTodayKey();
  const todayData = data[today] || {};
  const weekDays = getWeekDays();

  useEffect(() => { setTimeout(()=>setLoaded(true),80); }, []);
  useEffect(() => { try { localStorage.setItem("rumi_v2", JSON.stringify(data)); } catch {} }, [data]);
  useEffect(() => { try { localStorage.setItem("rumi_founder", JSON.stringify(founderNotes)); } catch {} }, [founderNotes]);

  function updateToday(u) { setData(p=>({...p,[today]:{...p[today],...u}})); }
  function toggleTask(phaseId,idx) { const k=`p${phaseId}_t${idx}`,c=todayData.tasks||{}; updateToday({tasks:{...c,[k]:!c[k]}}); }
  function toggleDaily(id) { const c=todayData.daily||{}; updateToday({daily:{...c,[id]:!c[id]}}); }
  function setMood(i) { updateToday({mood:i}); }

  async function saveNote() {
    if (!note.trim()) return;
    const existing = todayData.notes||[];
    updateToday({ notes:[...existing,{text:note.trim(), time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}] });
    const saved = note.trim(); setNote(""); setAiLoading(true); setAiReply("");
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:200,
          system:`You are Rumi — the wise, warm companion of this healing app. The user just wrote a private reflection. Respond with ONE gentle sentence: either a soft question that invites deeper self-inquiry, or a short reframed Rumi-inspired insight. Never lecture. Never list. Just one warm, poetic sentence. No quotes around your response.`,
          messages:[{role:"user",content:saved}]
        })
      });
      const d = await res.json();
      setAiReply(d.content?.[0]?.text || "");
    } catch { setAiReply("Take a breath. You showed up today — that is enough."); }
    setAiLoading(false);
  }

  function saveFounderNote() {
    if (!founderNote.trim()) return;
    setFounderNotes(p=>[{text:founderNote.trim(), date:new Date().toLocaleDateString("en-US",{month:"short",day:"numeric"}), time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}, ...p]);
    setFounderNote("");
  }

  // Stats
  const totalDays = Object.keys(data).length;
  const streak = (()=>{ let s=0; for(let i=weekDays.length-1;i>=0;i--){ const d=weekDays[i]; if(data[d]?.daily&&Object.values(data[d].daily).some(Boolean)) s++; else break; } return s; })();
  const avgMood = (()=>{ const m=Object.values(data).filter(d=>d.mood!==undefined).map(d=>d.mood); return m.length ? (m.reduce((a,b)=>a+b,0)/m.length).toFixed(1) : "—"; })();
  const totalNotes = Object.values(data).reduce((a,d)=>a+(d.notes?.length||0),0);
  const phase = PHASES[activePhase];
  const greeting = RUMI_GREETINGS[new Date().getDay()%RUMI_GREETINGS.length];

  const fade = (delay=0) => ({ opacity:loaded?1:0, transform:loaded?"translateY(0)":"translateY(14px)", transition:`opacity 0.5s ${delay}s ease, transform 0.5s ${delay}s ease` });

  return (
    <div style={{ minHeight:"100vh", background:"#0b0906", fontFamily:"'Palatino Linotype','Book Antiqua',Palatino,serif", color:"#e8ddd0", position:"relative", overflow:"hidden" }}>
      {/* Ambient orbs */}
      <div style={{ position:"fixed", top:"-15%", right:"-8%", width:380, height:380, background:"radial-gradient(circle,rgba(212,169,106,0.07) 0%,transparent 70%)", borderRadius:"50%", pointerEvents:"none", zIndex:0 }} />
      <div style={{ position:"fixed", bottom:"-15%", left:"-8%", width:320, height:320, background:"radial-gradient(circle,rgba(196,168,200,0.05) 0%,transparent 70%)", borderRadius:"50%", pointerEvents:"none", zIndex:0 }} />

      {/* Top bar */}
      <div style={{ position:"relative", zIndex:10, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"20px 24px 16px", borderBottom:"1px solid rgba(212,169,106,0.1)" }}>
        <div>
          <div style={{ fontSize:24, fontWeight:300, letterSpacing:6, color:"#D4A96A", fontStyle:"italic" }}>Rumi</div>
          <div style={{ fontSize:9, color:"#3a2a15", letterSpacing:2.5, marginTop:1 }}>your healing companion</div>
        </div>
        <div style={{ display:"flex", gap:6 }}>
          {[["app","✦ App"],["dashboard","◈ Dashboard"]].map(([s,l])=>(
            <button key={s} onClick={()=>setScreen(s)} style={{
              padding:"8px 14px", borderRadius:20, fontSize:10, letterSpacing:1.5,
              background:screen===s?"rgba(212,169,106,0.15)":"rgba(255,255,255,0.03)",
              border:screen===s?"1px solid rgba(212,169,106,0.35)":"1px solid rgba(255,255,255,0.06)",
              color:screen===s?"#D4A96A":"#4a3a25", cursor:"pointer", fontFamily:"inherit",
            }}>{l}</button>
          ))}
        </div>
      </div>

      <div style={{ position:"relative", zIndex:5, maxWidth:640, margin:"0 auto", padding:"0 20px 60px" }}>

        {/* ══ APP SCREEN ══ */}
        {screen==="app" && (
          <>
            {/* Greeting */}
            <div style={{ ...fade(0.1), padding:"20px 0 4px", textAlign:"center" }}>
              <div style={{ fontSize:9, color:"#3a2a15", letterSpacing:2, marginBottom:10 }}>
                {new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})}
              </div>
              <div style={{ fontSize:13, color:"#7a6a50", fontStyle:"italic", lineHeight:1.8, padding:"0 20px" }}>"{greeting}"</div>
              <div style={{ width:40, height:1, background:"rgba(212,169,106,0.2)", margin:"16px auto 0" }} />
            </div>

            {/* App nav */}
            <div style={{ display:"flex", gap:0, borderBottom:"1px solid rgba(212,169,106,0.08)", margin:"16px 0 0" }}>
              {[["today","Today"],["journey","Journey"],["insights","Insights"],["founder","Founder"]].map(([v,l])=>(
                <button key={v} onClick={()=>setAppView(v)} style={{
                  flex:1, padding:"13px 4px", background:"none", border:"none",
                  color:appView===v?"#D4A96A":"#3a2a15", fontSize:10, letterSpacing:2,
                  textTransform:"uppercase", cursor:"pointer", fontFamily:"inherit",
                  borderBottom:appView===v?"1px solid #D4A96A":"1px solid transparent",
                }}>{l}</button>
              ))}
            </div>

            <div style={{ ...fade(0.2), paddingTop:24 }}>

              {/* TODAY TAB */}
              {appView==="today" && (
                <>
                  <SL>How is your heart today?</SL>
                  <div style={{ display:"flex", gap:8, marginBottom:28 }}>
                    {MOODS.map((m,i)=>(
                      <button key={i} onClick={()=>setMood(i)} style={{
                        flex:1, padding:"13px 4px", borderRadius:12,
                        background:todayData.mood===i?"rgba(212,169,106,0.14)":"rgba(255,255,255,0.02)",
                        border:todayData.mood===i?"1px solid rgba(212,169,106,0.4)":"1px solid rgba(255,255,255,0.05)",
                        cursor:"pointer", transition:"all 0.2s", display:"flex", flexDirection:"column", alignItems:"center", gap:5,
                      }}>
                        <span style={{fontSize:20}}>{m}</span>
                        <span style={{fontSize:8,color:todayData.mood===i?"#D4A96A":"#3a2a15",letterSpacing:0.5}}>{MOOD_LABELS[i]}</span>
                      </button>
                    ))}
                  </div>

                  <SL>Daily Rituals</SL>
                  <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:28}}>
                    {DAILY.map(d=>{
                      const checked=!!(todayData.daily||{})[d.id];
                      return (
                        <button key={d.id} onClick={()=>toggleDaily(d.id)} style={{
                          display:"flex",alignItems:"center",gap:14,padding:"14px 18px",
                          background:checked?"rgba(212,169,106,0.08)":"rgba(255,255,255,0.02)",
                          border:checked?"1px solid rgba(212,169,106,0.22)":"1px solid rgba(255,255,255,0.05)",
                          borderRadius:12,cursor:"pointer",transition:"all 0.2s",textAlign:"left",
                        }}>
                          <span style={{fontSize:17}}>{d.icon}</span>
                          <span style={{flex:1,fontSize:13.5,color:checked?"#D4A96A":"#6a5a45",fontFamily:"inherit"}}>{d.label}</span>
                          <div style={{width:19,height:19,borderRadius:"50%",background:checked?"#D4A96A":"transparent",border:checked?"none":"1px solid #2a2015",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,color:"#0b0906",flexShrink:0}}>{checked?"✓":""}</div>
                        </button>
                      );
                    })}
                  </div>

                  <SL>Phase Work</SL>
                  <div style={{display:"flex",gap:6,marginBottom:14,flexWrap:"wrap"}}>
                    {PHASES.map((p,i)=>(
                      <button key={p.id} onClick={()=>setActivePhase(i)} style={{
                        padding:"6px 12px",borderRadius:20,fontSize:10.5,
                        background:activePhase===i?p.color:"rgba(255,255,255,0.03)",
                        color:activePhase===i?"#0b0906":"#4a3a25",
                        border:"none",cursor:"pointer",letterSpacing:0.5,fontFamily:"inherit",transition:"all 0.2s",
                      }}>{p.icon} {p.weeks}</button>
                    ))}
                  </div>
                  <div style={{padding:"16px 18px",borderRadius:14,marginBottom:14,background:phase.glow,border:`1px solid ${phase.color}22`}}>
                    <div style={{fontSize:14,color:phase.color,marginBottom:5}}>{phase.icon} {phase.name}</div>
                    <div style={{fontSize:12,color:"#6a5a45",fontStyle:"italic",lineHeight:1.7}}>"{phase.quote}"</div>
                  </div>
                  <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:28}}>
                    {phase.tasks.map((task,idx)=>{
                      const k=`p${phase.id}_t${idx}`,checked=!!(todayData.tasks||{})[k];
                      return (
                        <button key={idx} onClick={()=>toggleTask(phase.id,idx)} style={{
                          display:"flex",alignItems:"flex-start",gap:12,padding:"13px 18px",
                          background:checked?`${phase.color}12`:"rgba(255,255,255,0.02)",
                          border:checked?`1px solid ${phase.color}30`:"1px solid rgba(255,255,255,0.05)",
                          borderRadius:12,cursor:"pointer",transition:"all 0.2s",textAlign:"left",
                        }}>
                          <div style={{width:18,height:18,borderRadius:"50%",flexShrink:0,marginTop:2,background:checked?phase.color:"transparent",border:checked?"none":"1px solid #2a2015",display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,color:"#0b0906"}}>{checked?"✓":""}</div>
                          <span style={{fontSize:13,color:checked?"#e8ddd0":"#5a4a35",lineHeight:1.6,fontFamily:"inherit"}}>{task}</span>
                        </button>
                      );
                    })}
                  </div>

                  <SL>Reflection — Rumi is listening</SL>
                  <textarea value={note} onChange={e=>setNote(e.target.value)}
                    placeholder="What is your heart saying today..."
                    style={{width:"100%",minHeight:90,background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:12,color:"#e8ddd0",fontSize:14,padding:"15px 18px",fontFamily:"'Palatino Linotype',Palatino,serif",resize:"vertical",lineHeight:1.7,boxSizing:"border-box",outline:"none",fontStyle:"italic"}}
                  />
                  <button onClick={saveNote} style={{marginTop:10,padding:"10px 22px",background:"rgba(212,169,106,0.1)",border:"1px solid rgba(212,169,106,0.25)",borderRadius:8,color:"#D4A96A",fontSize:10.5,letterSpacing:1.5,cursor:"pointer",fontFamily:"inherit",textTransform:"uppercase"}}>
                    {aiLoading?"Rumi is thinking...":"Share with Rumi"}
                  </button>

                  {aiReply && (
                    <div style={{marginTop:14,padding:"16px 20px",background:"rgba(212,169,106,0.05)",border:"1px solid rgba(212,169,106,0.15)",borderRadius:12}}>
                      <div style={{fontSize:9,color:"#4a3a20",letterSpacing:2,marginBottom:8}}>RUMI SAYS</div>
                      <div style={{fontSize:13.5,color:"#9a8460",lineHeight:1.8,fontStyle:"italic"}}>"{aiReply}"</div>
                    </div>
                  )}

                  {(todayData.notes||[]).map((n,i)=>(
                    <div key={i} style={{marginTop:10,padding:"13px 18px",background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.05)",borderRadius:10}}>
                      <div style={{fontSize:13,color:"#9a8870",lineHeight:1.7,fontStyle:"italic"}}>"{n.text}"</div>
                      <div style={{fontSize:9,color:"#3a2a15",marginTop:5,letterSpacing:1}}>{n.time}</div>
                    </div>
                  ))}
                </>
              )}

              {/* JOURNEY TAB */}
              {appView==="journey" && (
                <>
                  <SL>This Week</SL>
                  <div style={{display:"flex",gap:6,marginBottom:28}}>
                    {weekDays.map(d=>{
                      const dd=data[d]||{},isToday=d===today,moodIdx=dd.mood??null;
                      const dailyDone=DAILY.filter(dl=>(dd.daily||{})[dl.id]).length;
                      return (
                        <div key={d} style={{flex:1,borderRadius:12,padding:"13px 6px",background:isToday?"rgba(212,169,106,0.08)":"rgba(255,255,255,0.02)",border:isToday?"1px solid rgba(212,169,106,0.22)":"1px solid rgba(255,255,255,0.04)",textAlign:"center"}}>
                          <div style={{fontSize:8,color:"#3a2a15",marginBottom:7,letterSpacing:1}}>{new Date(d+"T12:00:00").toLocaleDateString("en",{weekday:"short"}).toUpperCase()}</div>
                          <div style={{fontSize:19,marginBottom:6}}>{moodIdx!==null?MOODS[moodIdx]:"·"}</div>
                          <div style={{display:"flex",justifyContent:"center",gap:3}}>
                            {[0,1,2].map(i=><div key={i} style={{width:5,height:5,borderRadius:"50%",background:i<dailyDone?"#D4A96A":"#1a1208"}} />)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <SL>Phase Progress</SL>
                  {PHASES.map(p=>{
                    const tot=p.tasks.length;
                    const done=Object.keys(data).reduce((acc,d)=>{ const t=data[d]?.tasks||{}; p.tasks.forEach((_,i)=>{ if(t[`p${p.id}_t${i}`]) acc.add(i); }); return acc; },new Set()).size;
                    const pct=Math.round((done/tot)*100);
                    return (
                      <div key={p.id} style={{marginBottom:12,padding:"16px 20px",borderRadius:14,background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.05)"}}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                          <div style={{fontSize:13.5,color:"#c8b89a"}}>{p.icon} {p.name}</div>
                          <div style={{fontSize:13,color:p.color}}>{pct}%</div>
                        </div>
                        <div style={{height:3,background:"#1a1208",borderRadius:2}}>
                          <div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(to right,${p.color}77,${p.color})`,borderRadius:2,transition:"width 0.5s ease"}} />
                        </div>
                        <div style={{fontSize:11,color:"#3a2a15",marginTop:7,fontStyle:"italic"}}>"{p.quote.slice(0,65)}..."</div>
                      </div>
                    );
                  })}
                </>
              )}

              {/* INSIGHTS TAB */}
              {appView==="insights" && (
                <>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:26}}>
                    {[
                      {label:"Days with Rumi",value:totalDays,icon:"📅"},
                      {label:"Current Streak",value:`${streak}d`,icon:"🔥"},
                      {label:"Avg Mood",value:avgMood,icon:"💭"},
                      {label:"Reflections",value:totalNotes,icon:"✍️"},
                    ].map(s=>(
                      <div key={s.label} style={{padding:"18px 16px",borderRadius:14,background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.05)"}}>
                        <div style={{fontSize:20,marginBottom:7}}>{s.icon}</div>
                        <div style={{fontSize:26,color:"#D4A96A",fontWeight:300,marginBottom:2}}>{s.value}</div>
                        <div style={{fontSize:10,color:"#3a2a15",letterSpacing:0.5}}>{s.label}</div>
                      </div>
                    ))}
                  </div>
                  <SL>Mood This Week</SL>
                  <div style={{padding:"20px 18px",borderRadius:14,marginBottom:26,background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.05)"}}>
                    <div style={{display:"flex",alignItems:"flex-end",gap:8,height:65}}>
                      {weekDays.map((d,i)=>{
                        const moodIdx=data[d]?.mood??null;
                        return (
                          <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:5}}>
                            <div style={{width:"100%",borderRadius:4,background:moodIdx!==null?`rgba(212,169,106,${0.18+moodIdx*0.16})`:"#1a1208",height:moodIdx!==null?`${14+moodIdx*11}px`:"4px",transition:"height 0.4s ease"}} />
                            <div style={{fontSize:7.5,color:"#2a1a08"}}>{new Date(d+"T12:00:00").toLocaleDateString("en",{weekday:"narrow"})}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div style={{padding:"22px",borderRadius:14,background:"rgba(212,169,106,0.04)",border:"1px solid rgba(212,169,106,0.1)",textAlign:"center"}}>
                    <div style={{fontSize:13,color:"#7a6a50",lineHeight:1.9,fontStyle:"italic"}}>"Out beyond ideas of wrongdoing and rightdoing, there is a field. I'll meet you there."</div>
                    <div style={{fontSize:9,color:"#3a2a15",marginTop:10,letterSpacing:2.5}}>— RUMI</div>
                  </div>
                </>
              )}

              {/* FOUNDER TAB */}
              {appView==="founder" && (
                <>
                  <div style={{padding:"16px 18px",borderRadius:12,background:"rgba(212,169,106,0.05)",border:"1px solid rgba(212,169,106,0.12)",marginBottom:22}}>
                    <div style={{fontSize:11,color:"#D4A96A",marginBottom:5}}>◈ Founder Mode</div>
                    <div style={{fontSize:12.5,color:"#6a5a40",lineHeight:1.7}}>This tab is only for you — log what feels off, what feels right, what's missing. This is your product brief in the making.</div>
                  </div>
                  <SL>Log an Observation</SL>
                  <textarea value={founderNote} onChange={e=>setFounderNote(e.target.value)}
                    placeholder="What did you notice today while using Rumi? What was missing? What surprised you?"
                    style={{width:"100%",minHeight:90,background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:12,color:"#e8ddd0",fontSize:13.5,padding:"15px 18px",fontFamily:"'Palatino Linotype',Palatino,serif",resize:"vertical",lineHeight:1.7,boxSizing:"border-box",outline:"none"}}
                  />
                  <button onClick={saveFounderNote} style={{marginTop:10,padding:"10px 22px",background:"rgba(212,169,106,0.1)",border:"1px solid rgba(212,169,106,0.25)",borderRadius:8,color:"#D4A96A",fontSize:10.5,letterSpacing:1.5,cursor:"pointer",fontFamily:"inherit",textTransform:"uppercase"}}>Log Note</button>
                  {founderNotes.length>0 && (
                    <div style={{marginTop:20,display:"flex",flexDirection:"column",gap:8}}>
                      {founderNotes.map((n,i)=>(
                        <div key={i} style={{padding:"13px 18px",background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.05)",borderRadius:10}}>
                          <div style={{fontSize:13,color:"#9a8870",lineHeight:1.6}}>{n.text}</div>
                          <div style={{fontSize:9,color:"#3a2a15",marginTop:6,letterSpacing:1}}>{n.date} · {n.time}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        )}

        {/* ══ DASHBOARD SCREEN ══ */}
        {screen==="dashboard" && (
          <>
            <div style={{...fade(0.1), padding:"20px 0 16px"}}>
              <div style={{fontSize:9,color:"#3a2a15",letterSpacing:3,marginBottom:4}}>PRODUCT DASHBOARD</div>
              <div style={{fontSize:20,color:"#c8b89a",fontWeight:300}}>Rumi — From Idea to Impact</div>
            </div>

            {/* Dashboard nav */}
            <div style={{display:"flex",gap:0,borderBottom:"1px solid rgba(212,169,106,0.08)",marginBottom:24}}>
              {[["overview","Overview"],["roadmap","Roadmap"],["enhancements","Enhancements"],["value","Value"]].map(([v,l])=>(
                <button key={v} onClick={()=>setDashView(v)} style={{
                  flex:1,padding:"12px 4px",background:"none",border:"none",
                  color:dashView===v?"#D4A96A":"#3a2a15",fontSize:9.5,letterSpacing:2,
                  textTransform:"uppercase",cursor:"pointer",fontFamily:"inherit",
                  borderBottom:dashView===v?"1px solid #D4A96A":"1px solid transparent",
                }}>{l}</button>
              ))}
            </div>

            {/* OVERVIEW */}
            {dashView==="overview" && (
              <div style={fade(0.15)}>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:24}}>
                  {[
                    {label:"Testing Phase",value:"Active",icon:"🧪",color:"#A8C4B0"},
                    {label:"Days Logged",value:totalDays,icon:"📅",color:"#D4A96A"},
                    {label:"Streak",value:`${streak} days`,icon:"🔥",color:"#C4A8C8"},
                    {label:"Founder Notes",value:founderNotes.length,icon:"📝",color:"#A8B8D4"},
                  ].map(s=>(
                    <div key={s.label} style={{padding:"18px 16px",borderRadius:14,background:"rgba(255,255,255,0.02)",border:`1px solid ${s.color}20`}}>
                      <div style={{fontSize:20,marginBottom:7}}>{s.icon}</div>
                      <div style={{fontSize:24,color:s.color,fontWeight:300,marginBottom:2}}>{s.value}</div>
                      <div style={{fontSize:10,color:"#3a2a15",letterSpacing:0.5}}>{s.label}</div>
                    </div>
                  ))}
                </div>

                <SL>Product Stage</SL>
                <div style={{display:"flex",alignItems:"center",gap:0,marginBottom:24,padding:"20px",borderRadius:14,background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.05)"}}>
                  {[["Idea","✓","#D4A96A"],["Test","→","#A8C4B0"],["Build","○","#4a3a25"],["Launch","○","#4a3a25"],["Scale","○","#4a3a25"]].map(([l,s,c],i)=>(
                    <div key={l} style={{flex:1,textAlign:"center"}}>
                      <div style={{width:28,height:28,borderRadius:"50%",background:i<2?c:"rgba(255,255,255,0.04)",border:i===1?"1px solid #A8C4B0":"none",margin:"0 auto 6px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,color:i<2?"#0b0906":"#3a2a15"}}>{s}</div>
                      <div style={{fontSize:9,color:i<2?c:"#3a2a15",letterSpacing:0.5}}>{l}</div>
                    </div>
                  ))}
                </div>

                <SL>This Week's Personal Data</SL>
                <div style={{padding:"18px",borderRadius:14,background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.05)"}}>
                  <div style={{display:"flex",alignItems:"flex-end",gap:8,height:60,marginBottom:10}}>
                    {weekDays.map((d,i)=>{
                      const m=data[d]?.mood??null;
                      return (
                        <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
                          <div style={{fontSize:12}}>{m!==null?MOODS[m]:"·"}</div>
                          <div style={{width:"100%",borderRadius:3,background:m!==null?`rgba(212,169,106,${0.2+m*0.16})`:"#1a1208",height:m!==null?`${12+m*9}px`:"3px"}} />
                          <div style={{fontSize:7,color:"#2a1a08"}}>{new Date(d+"T12:00:00").toLocaleDateString("en",{weekday:"narrow"})}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ROADMAP */}
            {dashView==="roadmap" && (
              <div style={fade(0.15)}>
                <SL>Build Roadmap</SL>
                <div style={{display:"flex",flexDirection:"column",gap:10}}>
                  {ROADMAP.map((r,i)=>{
                    const colors = {active:"#A8C4B0",next:"#D4A96A",planned:"#4a3a25",future:"#2a2015"};
                    const textColors = {active:"#A8C4B0",next:"#D4A96A",planned:"#6a5a40",future:"#4a3a25"};
                    return (
                      <div key={i} style={{
                        display:"flex",gap:14,padding:"16px 18px",borderRadius:14,
                        background:r.status==="active"?"rgba(168,196,176,0.07)":r.status==="next"?"rgba(212,169,106,0.06)":"rgba(255,255,255,0.02)",
                        border:`1px solid ${r.status==="active"?"rgba(168,196,176,0.2)":r.status==="next"?"rgba(212,169,106,0.15)":"rgba(255,255,255,0.04)"}`,
                      }}>
                        <div style={{fontSize:22,flexShrink:0,marginTop:2}}>{r.icon}</div>
                        <div style={{flex:1}}>
                          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
                            <div style={{fontSize:14,color:textColors[r.status]}}>{r.phase}</div>
                            <div style={{display:"flex",gap:6,alignItems:"center"}}>
                              <span style={{fontSize:9,color:"#3a2a15",letterSpacing:1}}>{r.eta}</span>
                              <span style={{fontSize:9,padding:"3px 8px",borderRadius:10,background:`${colors[r.status]}22`,color:textColors[r.status],letterSpacing:0.5,textTransform:"uppercase"}}>{r.status}</span>
                            </div>
                          </div>
                          <div style={{fontSize:12.5,color:"#5a4a35",lineHeight:1.6}}>{r.desc}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ENHANCEMENTS */}
            {dashView==="enhancements" && (
              <div style={fade(0.15)}>
                <SL>Before Your Final Version</SL>
                <div style={{display:"flex",flexDirection:"column",gap:10}}>
                  {ENHANCEMENTS.map((e,i)=>{
                    const tagColors = {AI:"#D4A96A",i18n:"#A8C4B0",UX:"#C4A8C8",Product:"#A8B8D4",Tech:"#9a8870"};
                    const prColors = {High:"#A8C4B0",Medium:"#D4A96A",Low:"#4a3a25"};
                    return (
                      <div key={i} style={{padding:"16px 18px",borderRadius:14,background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.05)"}}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:7}}>
                          <div style={{fontSize:14,color:"#c8b89a",flex:1,paddingRight:10}}>{e.title}</div>
                          <div style={{display:"flex",gap:5,flexShrink:0}}>
                            <span style={{fontSize:8.5,padding:"3px 8px",borderRadius:10,background:`${tagColors[e.tag]}18`,color:tagColors[e.tag],letterSpacing:0.5}}>{e.tag}</span>
                            <span style={{fontSize:8.5,padding:"3px 8px",borderRadius:10,background:`${prColors[e.priority]}15`,color:prColors[e.priority],letterSpacing:0.5}}>{e.priority}</span>
                          </div>
                        </div>
                        <div style={{fontSize:12.5,color:"#5a4a35",lineHeight:1.65}}>{e.desc}</div>
                        <div style={{fontSize:10,color:"#3a2a15",marginTop:7}}>Effort: {e.effort}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* VALUE */}
            {dashView==="value" && (
              <div style={fade(0.15)}>
                <SL>Expected Value</SL>
                {[
                  {title:"Personal Value",icon:"🌱",color:"#A8C4B0",items:["Clarity, focus, better decisions at work","Healthier relationships and boundaries","Physical health improvement — stress has body costs","Less self-sabotage, more confident career moves"]},
                  {title:"As a Product",icon:"💛",color:"#D4A96A",items:["$8–15/month per user (comparable apps: Calm, Reflectly)","500 users = $48K–$90K/year","Arabic wellness market is deeply underserved","Unique identity — Rumi is not just a name, it's a brand"]},
                  {title:"As a Portfolio Piece",icon:"◈",color:"#A8B8D4",items:["Systems thinking applied to personal development","Ability to ship — idea to working product","Product sense: naming, identity, UX, roadmap","Strong story for Senior Analyst or Product Ops interviews"]},
                ].map((s,i)=>(
                  <div key={i} style={{marginBottom:14,padding:"18px 20px",borderRadius:14,background:"rgba(255,255,255,0.02)",border:`1px solid ${s.color}18`}}>
                    <div style={{fontSize:15,color:s.color,marginBottom:12}}>{s.icon} {s.title}</div>
                    {s.items.map((item,j)=>(
                      <div key={j} style={{display:"flex",gap:10,marginBottom:8,alignItems:"flex-start"}}>
                        <span style={{color:s.color,fontSize:10,marginTop:3,flexShrink:0}}>◆</span>
                        <span style={{fontSize:13,color:"#6a5a40",lineHeight:1.6}}>{item}</span>
                      </div>
                    ))}
                  </div>
                ))}
                <div style={{marginTop:6,padding:"22px",borderRadius:14,background:"rgba(212,169,106,0.04)",border:"1px solid rgba(212,169,106,0.1)",textAlign:"center"}}>
                  <div style={{fontSize:13,color:"#7a6a50",lineHeight:1.9,fontStyle:"italic"}}>"The best product is one the founder needed first."</div>
                  <div style={{fontSize:9,color:"#3a2a15",marginTop:10,letterSpacing:2}}>START WITH YOU. THEN BUILD FOR OTHERS.</div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function SL({children}) {
  return <div style={{fontSize:9.5,letterSpacing:3.5,color:"#D4A96A",opacity:0.5,marginBottom:13,textTransform:"uppercase"}}>{children}</div>;
}
