import { useState, useEffect, useRef } from "react";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const C = {
  green:  "#1B4332",
  green2: "#2D6A4F",
  greenL: "#52B788",
  yellow: "#F5C518",
  orange: "#E8521A",
  cream:  "#FBF5E0",
  muted:  "#A89F7A",
  dark:   "#0F2419",
};

// ─── DATA ─────────────────────────────────────────────────────────────────────
const TOOLS = {
  takakura: { id:"takakura", name:"Takakura",        icon:"🧺", desc:"Keranjang kompos aerobik",  maxVolume:15, cycleDays:30 },
  ember:    { id:"ember",    name:"Ember Komposting", icon:"🪣", desc:"Fermentasi anaerobik",      maxVolume:20, cycleDays:45 },
  loseda:   { id:"loseda",   name:"Loseda",           icon:"🏺", desc:"Lubang resapan biopori",    maxVolume:30, cycleDays:60 },
  drum:     { id:"drum",     name:"Drum Komposting",  icon:"🛢️", desc:"Drum kapasitas besar",      maxVolume:60, cycleDays:40 },
  maggot:   { id:"maggot",   name:"Maggot Box",       icon:"🐛", desc:"Baki BSF pengurai cepat",  maxVolume:5,  cycleDays:14 },
};

const VOLUME_SCALES = [
  { label:"Segenggam",    value:0.1,  emoji:"✊" },
  { label:"Secangkir",    value:0.25, emoji:"☕" },
  { label:"Sepiring",     value:0.5,  emoji:"🍽️" },
  { label:"Semangkuk",    value:1,    emoji:"🥣" },
  { label:"Ember kecil",  value:3,    emoji:"🪣" },
  { label:"Ember sedang", value:5,    emoji:"🪣" },
];

const TASKS = {
  takakura: [
    { id:"t_isi",     label:"Isi sampah organik",     icon:"🥬", type:"volume",  daily:true,  points:20,  desc:"Masukkan sampah dapur hari ini" },
    { id:"t_aduk",    label:"Aduk kompos",             icon:"🔄", type:"check",   daily:true,  points:10,  desc:"Aduk rata agar aerasi merata" },
    { id:"t_cokelat", label:"Tambah bahan cokelat",    icon:"🍂", type:"check",   daily:false, freq:3,  points:15, desc:"Sekam, daun kering, atau kardus" },
    { id:"t_cek",     label:"Cek kelembapan",           icon:"💧", type:"check",   daily:false, freq:2,  points:10, desc:"Seperti spons basah, tidak menetes" },
    { id:"t_panen",   label:"Panen kompos",             icon:"🌱", type:"harvest", daily:false, freq:30, points:100,desc:"Kompos siap ~30 hari" },
  ],
  ember: [
    { id:"e_isi",   label:"Isi sampah organik",       icon:"🥬", type:"volume",  daily:true,  points:20,  desc:"Masukkan sampah dapur hari ini" },
    { id:"e_em4",   label:"Semprot EM4/Bioaktivator", icon:"🧴", type:"check",   daily:false, freq:7,  points:15, desc:"Setiap 5–7 hari sekali" },
    { id:"e_tekan", label:"Tekan & tutup rapat",       icon:"🔒", type:"check",   daily:true,  points:5,   desc:"Pastikan tidak ada udara masuk" },
    { id:"e_panen", label:"Panen kompos",              icon:"🌱", type:"harvest", daily:false, freq:45, points:100,desc:"Siap panen ~45 hari" },
  ],
  loseda: [
    { id:"l_isi",   label:"Masukkan sampah organik",  icon:"🥬", type:"volume",  daily:true,  points:20,  desc:"Masukkan sampah ke lubang" },
    { id:"l_tutup", label:"Tutup dengan tanah",        icon:"🪱", type:"check",   daily:true,  points:10,  desc:"Lapisi dengan tanah tipis" },
    { id:"l_cek",   label:"Cek level lubang",          icon:"📏", type:"check",   daily:false, freq:7,  points:10, desc:"Pastikan lubang belum penuh" },
  ],
  drum: [
    { id:"d_isi",     label:"Isi sampah organik",     icon:"🥬", type:"volume",  daily:true,  points:20,  desc:"Masukkan sampah dapur hari ini" },
    { id:"d_aduk",    label:"Putar/aduk drum",         icon:"🔄", type:"check",   daily:false, freq:2,  points:15, desc:"Putar drum atau aduk isi" },
    { id:"d_cokelat", label:"Tambah bahan cokelat",    icon:"🍂", type:"check",   daily:false, freq:3,  points:10, desc:"Pertahankan rasio hijau:cokelat 1:3" },
    { id:"d_panen",   label:"Panen kompos",             icon:"🌱", type:"harvest", daily:false, freq:40, points:100,desc:"Siap panen ~40 hari" },
  ],
  maggot: [
    { id:"m_isi",          label:"Beri makan maggot",  icon:"🥬", type:"volume",  daily:true,  points:20, desc:"Masukkan sisa makanan hari ini" },
    { id:"m_cek",          label:"Cek kondisi maggot", icon:"🔍", type:"check",   daily:true,  points:10, desc:"Pastikan maggot aktif & tidak bau" },
    { id:"m_panen_maggot", label:"Panen maggot",        icon:"🐛", type:"harvest", daily:false, freq:14,points:80, desc:"Panen prepupa untuk pakan ternak" },
    { id:"m_telur",        label:"Siklus bertelur",     icon:"🥚", type:"choice",  daily:false, freq:14,points:50, desc:"Ternakkan sendiri atau beli telur lagi?" },
  ],
};

const BADGES = [
  { id:"first_step",   name:"Langkah Pertama",  icon:"🌱", desc:"Selesaikan task pertama",  condition: s => s.totalPoints >= 20 },
  { id:"week_streak",  name:"7 Hari Beruntun",   icon:"🔥", desc:"Streak 7 hari",            condition: s => s.streak >= 7 },
  { id:"first_harvest",name:"Panen Perdana",     icon:"🌾", desc:"Panen pertama kalimu",     condition: s => s.totalHarvest >= 1 },
  { id:"kg_club",      name:"Klub 10 Kg",        icon:"⚖️", desc:"Olah 10 kg sampah",        condition: s => s.totalWaste >= 10 },
  { id:"month_streak", name:"Konsisten Sebulan", icon:"📅", desc:"Streak 30 hari",           condition: s => s.streak >= 30 },
  { id:"multi_tool",   name:"Multi-Tool",        icon:"🛠️", desc:"Pakai 2+ alat sekaligus",  condition: s => s.activeTools >= 2 },
];

const LEVELS = [
  { min:0,    name:"Pemula Hijau" },
  { min:100,  name:"Komposter Muda" },
  { min:300,  name:"Pengolah Handal" },
  { min:600,  name:"Maestro Organik" },
  { min:1000, name:"Pahlawan Bumi" },
  { min:2000, name:"Legenda Sampah" },
];

function getLevelInfo(points) {
  let level = LEVELS[0], next = LEVELS[1];
  for (let i = 0; i < LEVELS.length; i++) {
    if (points >= LEVELS[i].min) { level = LEVELS[i]; next = LEVELS[i+1]||null; }
  }
  const progress = next ? ((points - level.min)/(next.min - level.min))*100 : 100;
  return { ...level, progress, next, idx: LEVELS.indexOf(level)+1 };
}

function fmtTime() {
  return new Date().toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"});
}
function fmtDate() {
  return new Date().toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
}

// ─── SHARE CARD (infographic) ─────────────────────────────────────────────────
function ShareCard({ state }) {
  const lvl    = getLevelInfo(state.totalPoints);
  const allTasks = state.tools.flatMap(t => (TASKS[t]||[]).filter(x=>x.daily).map(x=>({...x,toolId:t})));
  const doneTasks = allTasks.filter(t => (state.todayDone||[]).includes(`${t.toolId}-${t.id}`));
  const todayXP   = doneTasks.reduce((a,t)=>a+t.points,0);
  const todayKg   = (state.todayWaste||0);
  const co2       = (todayKg * 2.5).toFixed(2);
  const toolNames = state.tools.map(t=>TOOLS[t]).map(t=>`${t.icon} ${t.name}`).join(" & ");
  const bravo     = todayKg >= 1 ? "Luar Biasa! 🌿" : todayKg >= 0.3 ? "Mantap! 🌿" : "Ayo terus! 🌿";
  const sub       = todayKg > 0 ? "Sampahmu tidak berakhir di TPA hari ini. 🤍" : "Mulai isi task harianmu ya! 💚";
  const xpNext    = lvl.next ? lvl.next.min : lvl.min;
  const xpCur     = state.totalPoints;
  const xpPrev    = lvl.min;
  const xpPct     = lvl.next ? Math.round(((xpCur - xpPrev)/(xpNext - xpPrev))*100) : 100;

  // scale to 360px wide preview inside app
  const W = 360, H = 450;

  return (
    <div style={{
      width: W, background:"#F0EDD8", borderRadius:20, overflow:"hidden",
      fontFamily:"'Nunito',sans-serif", boxShadow:"0 8px 40px rgba(0,0,0,0.35)",
      border:"2px solid #2D6A2A", flexShrink:0,
      fontSize: "62%", // scale text for preview
    }}>
      {/* Top accent */}
      <div style={{height:5,background:"#1B4332"}}/>

      {/* Header */}
      <div style={{background:"#F0EDD8",padding:"16px 20px 10px",position:"relative"}}>
        <div style={{fontSize:"1.5em",fontWeight:900,letterSpacing:2,textTransform:"uppercase",color:"#2D6A2A",marginBottom:2,display:"flex",alignItems:"center",gap:6}}>
          🌿 Aksi Hijau Hari Ini
        </div>
        <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"3.2em",color:"#1B4332",lineHeight:1,letterSpacing:-1}}>
          cricula<span style={{color:"#3A8C35"}}>🌱</span>
        </div>
        <div style={{display:"inline-flex",alignItems:"center",gap:6,background:"#E0F0D8",border:"2px solid #2D6A2A",borderRadius:100,padding:"3px 12px",marginTop:6,fontSize:"1.1em",fontWeight:800,color:"#1B4332"}}>
          📍 {toolNames || "Belum ada alat"}
        </div>
        <div style={{position:"absolute",top:16,right:20,textAlign:"right"}}>
          <div style={{fontSize:"1.1em"}}>☀️</div>
          <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"2.2em",color:"#1B4332",lineHeight:1}}>{fmtTime()}</div>
          <div style={{fontSize:"1em",color:"#5A8A56",fontWeight:700}}>{fmtDate()}</div>
        </div>
      </div>

      {/* Hero stat */}
      <div style={{background:"#1B4332",margin:"0 12px",borderRadius:16,padding:"14px 18px",display:"flex",alignItems:"flex-start",gap:12,position:"relative",overflow:"hidden"}}>
        <div style={{flex:1}}>
          <div style={{fontSize:"1.1em",fontWeight:900,letterSpacing:2,textTransform:"uppercase",color:"#A8D878",marginBottom:2}}>Total Organik Terkelola Hari Ini</div>
          <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"3.6em",color:"#fff",lineHeight:1,display:"flex",alignItems:"baseline",gap:6}}>
            {todayKg.toFixed(2)}<span style={{fontSize:"0.5em",color:"#A8D878"}}>kg</span>
          </div>
          <div style={{fontFamily:"'DM Serif Display',serif",fontStyle:"italic",fontSize:"1.5em",color:"#F5C518",marginTop:2}}>{bravo}</div>
          <div style={{fontSize:"1.1em",color:"#7ABF6A",fontWeight:600,marginTop:2}}>{sub}</div>
        </div>
        <div style={{fontSize:"3.2em",opacity:0.9}}>🗑️</div>
      </div>

      {/* 3 stat pills */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,padding:"10px 12px"}}>
        {[
          {bg:"#E8F5D8",icon:"⚖️",val:`${todayKg.toFixed(2)} kg`,label:"TEROLAH",sub:"Yay! Terus begitu 🌿",vc:"#1B4332",lc:"#555"},
          {bg:"#FFF0E0",icon:"🔥",val:`${state.streak||0} hari`,label:"STREAK",sub:"Konsisten terus! 🔥",vc:"#E8521A",lc:"#E8521A"},
          {bg:"#FFFAE0",icon:"⭐",val:`+${todayXP}`,label:"XP HARI INI",sub:"XP bertambah! ✨",vc:"#C8A000",lc:"#C8A000"},
        ].map((s,i)=>(
          <div key={i} style={{background:"#fff",borderRadius:12,padding:"10px 8px",textAlign:"center",border:"2px solid #E8E8DC"}}>
            <div style={{width:28,height:28,borderRadius:"50%",background:s.bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.2em",margin:"0 auto 4px"}}>{s.icon}</div>
            <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.5em",color:s.vc,lineHeight:1}}>{s.val}</div>
            <div style={{fontSize:"0.85em",fontWeight:900,color:s.lc,marginTop:1}}>{s.label}</div>
            <div style={{fontSize:"0.8em",color:"#AAA",marginTop:2}}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Missions */}
      <div style={{margin:"0 12px 10px",background:"#fff",borderRadius:14,padding:"12px 16px",border:"2px solid #E8E8DC",display:"flex",gap:10}}>
        <div style={{flex:1}}>
          <div style={{fontSize:"1em",fontWeight:900,letterSpacing:1,textTransform:"uppercase",color:"#2D6A2A",marginBottom:8,display:"flex",alignItems:"center",gap:6}}>🌿 Misi Selesai</div>
          {doneTasks.length === 0 && (
            <div style={{fontSize:"1.1em",color:"#AAA",fontStyle:"italic"}}>Belum ada misi selesai hari ini</div>
          )}
          {doneTasks.slice(0,3).map((t,i)=>(
            <div key={i} style={{display:"flex",alignItems:"flex-start",gap:8,marginBottom:6}}>
              <div style={{width:18,height:18,borderRadius:"50%",background:"#1B4332",color:"#A8D878",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.85em",fontWeight:900,flexShrink:0,marginTop:1}}>✓</div>
              <div>
                <div style={{fontSize:"1.15em",fontWeight:800,color:"#1B4332"}}>{t.icon} {t.label}</div>
                <div style={{fontSize:"0.9em",color:"#888",fontWeight:600}}>{t.desc}</div>
              </div>
            </div>
          ))}
          {doneTasks.length > 3 && <div style={{fontSize:"1em",color:"#5A8A56",fontWeight:700}}>+{doneTasks.length-3} misi lainnya</div>}
        </div>
        <div style={{fontSize:"2.8em",display:"flex",alignItems:"flex-end"}}>🌱</div>
      </div>

      {/* Impact */}
      <div style={{margin:"0 12px 10px",background:"#1B4332",borderRadius:14,padding:"12px 16px",position:"relative",overflow:"hidden"}}>
        <div style={{fontSize:"1em",fontWeight:900,letterSpacing:1,textTransform:"uppercase",color:"#A8D878",marginBottom:10,display:"flex",alignItems:"center",gap:6}}>🌿 Dampak Baikmu Hari Ini</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
          <div>
            <div style={{fontSize:"0.85em",fontWeight:900,letterSpacing:1,textTransform:"uppercase",color:"#7ABF6A",marginBottom:4}}>CO₂ Dikurangi</div>
            <div style={{fontWeight:900,color:"#A8D878",border:"2px solid #A8D878",borderRadius:8,padding:"2px 8px",display:"inline-block",fontSize:"1em",marginBottom:4}}>CO₂</div>
            <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.8em",color:"#fff",lineHeight:1}}>{co2} kg</div>
            <div style={{fontSize:"0.85em",color:"#7ABF6A",fontWeight:600,marginTop:2}}>Udara lebih bersih! 🌬️</div>
          </div>
          <div>
            <div style={{fontSize:"0.85em",fontWeight:900,letterSpacing:1,textTransform:"uppercase",color:"#7ABF6A",marginBottom:4}}>Level Kamu</div>
            <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.3em",color:"#F5C518",lineHeight:1.2}}>{lvl.name} 🌿</div>
            <div style={{background:"rgba(255,255,255,0.12)",borderRadius:100,height:7,overflow:"hidden",margin:"6px 0 3px"}}>
              <div style={{height:"100%",background:"#F5C518",borderRadius:100,width:`${xpPct}%`}}/>
            </div>
            <div style={{fontSize:"0.8em",color:"#7ABF6A",fontWeight:700}}>{xpCur} / {xpNext} XP</div>
          </div>
          <div>
            <div style={{fontSize:"0.85em",fontWeight:900,letterSpacing:1,textTransform:"uppercase",color:"#7ABF6A",marginBottom:4}}>Total Bulan Ini</div>
            <div style={{fontSize:"2em"}}>🌿</div>
            <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.8em",color:"#fff",lineHeight:1}}>{(state.totalWaste||0).toFixed(1)} kg</div>
            <div style={{fontSize:"0.85em",color:"#7ABF6A",fontWeight:600,marginTop:2}}>Dampak makin besar! 💚</div>
          </div>
        </div>
      </div>

      {/* Closing */}
      <div style={{margin:"0 12px 10px",background:"#E8F5D8",borderRadius:14,padding:"12px 16px",display:"flex",alignItems:"center",gap:12,border:"2px solid #C0DFA8"}}>
        <div style={{fontSize:"2.2em",flexShrink:0}}>🌍</div>
        <div>
          <div style={{fontSize:"1.15em",fontWeight:900,color:"#1B4332",marginBottom:2}}>Bumi berterima kasih padamu! 💚</div>
          <div style={{fontSize:"1em",color:"#5A8A56",fontWeight:600,lineHeight:1.5}}>Konsistensi kecilmu hari ini adalah perubahan besar untuk masa depan.</div>
        </div>
      </div>

      {/* Footer */}
      <div style={{background:"#1B4332",margin:"0 12px 14px",borderRadius:12,padding:"10px 16px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div style={{fontSize:"1.1em",fontWeight:900,color:"#A8D878"}}>@cricula.id</div>
        <div style={{fontSize:"1em",color:"#7ABF6A",fontWeight:700}}>Satu aksi kecil untuk bumi 🌿</div>
      </div>
    </div>
  );
}

// ─── SHARE MODAL ──────────────────────────────────────────────────────────────
function ShareModal({ state, onClose }) {
  return (
    <div style={{
      position:"fixed", inset:0, background:"rgba(10,25,15,0.92)",
      zIndex:200, display:"flex", flexDirection:"column",
      alignItems:"center", padding:"20px 16px 32px", overflowY:"auto",
    }}>
      <div style={{width:"100%",maxWidth:420}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <div>
            <div style={{fontFamily:"'DM Serif Display',serif",color:C.cream,fontSize:22}}>Share Aktivitas</div>
            <div style={{fontFamily:"'Nunito',sans-serif",color:C.greenL,fontSize:12,marginTop:2}}>Seperti Strava, tapi untuk komposmu 🌿</div>
          </div>
          <button onClick={onClose} style={{background:"rgba(255,255,255,0.1)",border:"none",borderRadius:"50%",width:36,height:36,color:C.cream,fontSize:20,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>×</button>
        </div>

        <ShareCard state={state}/>

        <div style={{
          marginTop:16, background:"rgba(245,197,24,0.1)",
          border:`1px solid ${C.yellow}44`, borderRadius:14,
          padding:"14px 18px",
          fontFamily:"'Nunito',sans-serif", fontSize:13, color:C.greenL, lineHeight:1.7,
        }}>
          <div style={{fontWeight:900,color:C.yellow,marginBottom:4}}>📸 Cara share ke Instagram:</div>
          Screenshot halaman ini → crop bagian kartu → post ke IG Feed atau Stories kamu!
          <br/><span style={{color:C.muted,fontSize:11}}>Gunakan #CriculaId #PilahSampah #KomposRumah</span>
        </div>
      </div>
    </div>
  );
}

// ─── TOAST ────────────────────────────────────────────────────────────────────
function Toast({ msg, onDone }) {
  useEffect(()=>{ const t=setTimeout(onDone,2500); return ()=>clearTimeout(t); },[]);
  return (
    <div style={{
      position:"fixed",bottom:88,left:"50%",transform:"translateX(-50%)",
      background:C.green,color:C.yellow,padding:"12px 24px",
      borderRadius:100,fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:14,
      zIndex:999,boxShadow:"0 4px 24px rgba(0,0,0,0.4)",
      animation:"slideUp 0.3s ease",whiteSpace:"nowrap",border:`2px solid ${C.yellow}`,
    }}>{msg}</div>
  );
}

// ─── ONBOARDING ───────────────────────────────────────────────────────────────
function OnboardingScreen({ onComplete }) {
  const [selected, setSelected] = useState([]);
  const [step, setStep] = useState(0);
  const toggle = id => setSelected(p => p.includes(id)?p.filter(x=>x!==id):[...p,id]);

  if (step===0) return (
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:C.green,padding:32,textAlign:"center",position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",top:-60,right:-40,fontSize:180,opacity:0.06,transform:"rotate(20deg)"}}>🌿</div>
      <div style={{position:"absolute",bottom:-40,left:-60,fontSize:200,opacity:0.04,transform:"rotate(-15deg)"}}>🍃</div>
      <div style={{background:C.yellow,borderRadius:24,width:80,height:80,display:"flex",alignItems:"center",justifyContent:"center",fontSize:40,marginBottom:24,boxShadow:"0 8px 32px rgba(0,0,0,0.2)"}}>🌱</div>
      <h1 style={{fontFamily:"'DM Serif Display',serif",fontSize:56,color:C.cream,marginBottom:8,lineHeight:1,letterSpacing:-1}}>
        Cri<span style={{color:C.yellow}}>cula</span>
      </h1>
      <p style={{fontFamily:"'Nunito',sans-serif",color:C.greenL,fontSize:16,marginBottom:6,maxWidth:280}}>Tracker pengolahan sampah organik rumah tangga</p>
      <p style={{fontFamily:"'Nunito',sans-serif",color:"rgba(82,183,136,0.7)",fontSize:13,marginBottom:52,maxWidth:280}}>Seperti Strava, tapi untuk kompos & maggotmu 🐛</p>
      <button onClick={()=>setStep(1)} style={{background:C.yellow,color:C.green,border:"none",padding:"16px 44px",borderRadius:100,fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:16,cursor:"pointer",boxShadow:"0 8px 32px rgba(245,197,24,0.3)"}}>
        Mulai Sekarang →
      </button>
    </div>
  );

  return (
    <div style={{minHeight:"100vh",background:C.green,padding:"32px 20px",color:C.cream}}>
      <div style={{maxWidth:480,margin:"0 auto"}}>
        <div style={{background:C.yellow,display:"inline-block",borderRadius:12,padding:"4px 14px",marginBottom:16,fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:11,letterSpacing:3,textTransform:"uppercase",color:C.green}}>Langkah 1 dari 1</div>
        <h2 style={{fontFamily:"'DM Serif Display',serif",fontSize:34,marginBottom:6,lineHeight:1.1}}>Pilih alatmu</h2>
        <p style={{fontFamily:"'Nunito',sans-serif",color:C.greenL,fontSize:14,marginBottom:28}}>Pilih semua alat pengolah sampah yang kamu gunakan di rumah</p>
        <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:32}}>
          {Object.values(TOOLS).map(tool=>{
            const active=selected.includes(tool.id);
            return (
              <div key={tool.id} onClick={()=>toggle(tool.id)} style={{background:active?C.yellow:"rgba(255,255,255,0.06)",border:`2px solid ${active?C.yellow:"rgba(255,255,255,0.1)"}`,borderRadius:18,padding:"16px 20px",display:"flex",alignItems:"center",gap:16,cursor:"pointer",transition:"all 0.2s"}}>
                <span style={{fontSize:30}}>{tool.icon}</span>
                <div style={{flex:1}}>
                  <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:16,color:active?C.green:C.cream}}>{tool.name}</div>
                  <div style={{fontFamily:"'Nunito',sans-serif",color:active?C.green2:C.greenL,fontSize:12,marginTop:2}}>{tool.desc}</div>
                </div>
                <div style={{width:26,height:26,borderRadius:100,background:active?C.green:"rgba(255,255,255,0.1)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,color:active?C.yellow:"transparent",fontWeight:900,transition:"all 0.2s"}}>✓</div>
              </div>
            );
          })}
        </div>
        <button disabled={!selected.length} onClick={()=>onComplete(selected)} style={{width:"100%",background:selected.length?C.yellow:"rgba(255,255,255,0.1)",color:selected.length?C.green:C.greenL,border:"none",padding:16,borderRadius:100,fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:16,cursor:selected.length?"pointer":"not-allowed",transition:"all 0.2s"}}>
          {selected.length?`Mulai dengan ${selected.length} alat →`:"Pilih minimal 1 alat"}
        </button>
      </div>
    </div>
  );
}

// ─── MODALS ───────────────────────────────────────────────────────────────────
function VolumeModal({ tool, onSave, onClose }) {
  const [liters, setLiters] = useState(0.5);
  const max=TOOLS[tool].maxVolume, pct=Math.min((liters/max)*100,100);
  const warn=liters>max*0.85, danger=liters>max;
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(15,36,25,0.85)",display:"flex",alignItems:"flex-end",justifyContent:"center",zIndex:100}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.green,borderRadius:"24px 24px 0 0",padding:28,width:"100%",maxWidth:480,borderTop:`3px solid ${C.yellow}`}}>
        <h3 style={{fontFamily:"'DM Serif Display',serif",color:C.cream,fontSize:22,marginBottom:4}}>Berapa banyak hari ini?</h3>
        <p style={{fontFamily:"'Nunito',sans-serif",color:C.greenL,fontSize:13,marginBottom:20}}>Max {TOOLS[tool].name}: {max} liter</p>
        <div style={{background:"rgba(255,255,255,0.1)",borderRadius:100,height:10,marginBottom:8,overflow:"hidden"}}>
          <div style={{width:`${pct}%`,height:"100%",background:danger?C.orange:warn?C.yellow:C.greenL,borderRadius:100,transition:"all 0.3s"}}/>
        </div>
        <div style={{fontFamily:"'Nunito',sans-serif",fontSize:13,marginBottom:20,color:danger?C.orange:warn?C.yellow:C.greenL}}>
          {danger?"⚠️ Melebihi kapasitas!":warn?"⚠️ Hampir penuh":`${(max-liters).toFixed(1)}L tersisa`}
        </div>
        <div style={{marginBottom:16}}>
          <div style={{fontFamily:"'DM Serif Display',serif",color:C.cream,fontSize:40,textAlign:"center",marginBottom:8}}>{liters.toFixed(1)} L</div>
          <input type="range" min={0.1} max={max+2} step={0.1} value={liters} onChange={e=>setLiters(parseFloat(e.target.value))} style={{width:"100%",accentColor:C.yellow}}/>
        </div>
        <p style={{fontFamily:"'Nunito',sans-serif",color:C.greenL,fontSize:12,marginBottom:8}}>Atau pilih ukuran relatif:</p>
        <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:24}}>
          {VOLUME_SCALES.map(s=>(
            <button key={s.label} onClick={()=>setLiters(s.value)} style={{background:liters===s.value?C.yellow:"rgba(255,255,255,0.08)",border:"none",borderRadius:100,padding:"6px 12px",color:liters===s.value?C.green:C.cream,fontFamily:"'Nunito',sans-serif",fontSize:12,fontWeight:800,cursor:"pointer",transition:"all 0.15s"}}>{s.emoji} {s.label}</button>
          ))}
        </div>
        <button disabled={danger} onClick={()=>onSave(liters)} style={{width:"100%",background:danger?"rgba(255,255,255,0.1)":C.yellow,color:danger?C.greenL:C.green,border:"none",padding:14,borderRadius:100,fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:16,cursor:danger?"not-allowed":"pointer"}}>Simpan</button>
      </div>
    </div>
  );
}

function MaggotModal({ onSave, onClose }) {
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(15,36,25,0.85)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:100,padding:20}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.green,borderRadius:24,padding:28,maxWidth:380,width:"100%",border:`3px solid ${C.yellow}`}}>
        <div style={{fontSize:48,textAlign:"center",marginBottom:12}}>🥚</div>
        <h3 style={{fontFamily:"'DM Serif Display',serif",color:C.cream,fontSize:22,textAlign:"center",marginBottom:8}}>Siklus Bertelur</h3>
        <p style={{fontFamily:"'Nunito',sans-serif",color:C.greenL,fontSize:14,textAlign:"center",marginBottom:24}}>Apakah beberapa maggot akan kamu biarkan jadi lalat BSF untuk bertelur sendiri?</p>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {[
            {val:"breed",icon:"✅",label:"Ya, ternakkan sendiri",sub:"Hemat biaya, butuh kandang lalat",col:C.greenL},
            {val:"buy",  icon:"🛒",label:"Tidak, beli telur lagi",sub:"Lebih praktis, perlu anggaran beli telur BSF",col:C.yellow},
          ].map(o=>(
            <button key={o.val} onClick={()=>onSave(o.val)} style={{background:"rgba(255,255,255,0.06)",border:`2px solid ${o.col}44`,borderRadius:14,padding:"14px 20px",color:o.col,fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:15,cursor:"pointer",textAlign:"left"}}>
              {o.icon} {o.label}<br/><span style={{fontWeight:400,fontSize:12,opacity:0.75}}>{o.sub}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── TABS ─────────────────────────────────────────────────────────────────────
function HomeTab({ state, onTaskDone, onShare }) {
  const lvl = getLevelInfo(state.totalPoints);
  const today = new Date().toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long"});
  const allTasks = state.tools.flatMap(t=>(TASKS[t]||[]).filter(x=>x.daily).map(x=>({...x,toolId:t})));
  const done = state.todayDone||[];
  const donePct = allTasks.length?Math.round((done.length/allTasks.length)*100):0;

  return (
    <div style={{padding:"20px 20px 100px"}}>
      {/* Header */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
        <div>
          <p style={{fontFamily:"'Nunito',sans-serif",color:C.greenL,fontSize:12,margin:0}}>{today}</p>
          <h2 style={{fontFamily:"'DM Serif Display',serif",color:C.cream,fontSize:26,margin:"4px 0 0"}}>Halo, Komposer! 👋</h2>
        </div>
        <button onClick={onShare} style={{background:C.yellow,border:"none",borderRadius:14,padding:"8px 16px",fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:13,color:C.green,cursor:"pointer",display:"flex",alignItems:"center",gap:6,boxShadow:"0 4px 16px rgba(245,197,24,0.3)"}}>
          📤 Share
        </button>
      </div>

      {/* Level */}
      <div style={{background:C.green2,borderRadius:20,padding:20,marginBottom:14,border:`2px solid rgba(245,197,24,0.25)`,position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:-20,right:-20,fontSize:100,opacity:0.06}}>🌿</div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div>
            <div style={{fontFamily:"'Nunito',sans-serif",color:C.greenL,fontSize:10,fontWeight:900,letterSpacing:1,textTransform:"uppercase"}}>Level {lvl.idx}</div>
            <div style={{fontFamily:"'DM Serif Display',serif",color:C.cream,fontSize:20}}>{lvl.name}</div>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontFamily:"'DM Serif Display',serif",color:C.yellow,fontSize:28}}>{state.totalPoints.toLocaleString()}</div>
            <div style={{fontFamily:"'Nunito',sans-serif",color:C.greenL,fontSize:10}}>poin total</div>
          </div>
        </div>
        <div style={{marginTop:12,background:"rgba(15,36,25,0.4)",borderRadius:100,height:8,overflow:"hidden"}}>
          <div style={{width:`${lvl.progress}%`,height:"100%",background:C.yellow,borderRadius:100,transition:"width 0.5s"}}/>
        </div>
        {lvl.next&&<div style={{fontFamily:"'Nunito',sans-serif",color:C.greenL,fontSize:10,marginTop:5}}>{lvl.next.min-state.totalPoints} poin → {lvl.next.name}</div>}
      </div>

      {/* Stats */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:20}}>
        {[
          {icon:"🔥",val:state.streak||0,label:"Hari beruntun"},
          {icon:"⚖️",val:`${(state.totalWaste||0).toFixed(1)} kg`,label:"Terolah total"},
          {icon:"🌾",val:state.totalHarvest||0,label:"Panen"},
        ].map(s=>(
          <div key={s.label} style={{background:"rgba(255,255,255,0.05)",borderRadius:14,padding:"12px 8px",textAlign:"center",border:"1.5px solid rgba(255,255,255,0.06)"}}>
            <div style={{fontSize:20}}>{s.icon}</div>
            <div style={{fontFamily:"'DM Serif Display',serif",color:C.cream,fontSize:17,marginTop:2}}>{s.val}</div>
            <div style={{fontFamily:"'Nunito',sans-serif",color:C.greenL,fontSize:9}}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tasks */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
        <h3 style={{fontFamily:"'DM Serif Display',serif",color:C.cream,fontSize:20,margin:0}}>Task Hari Ini</h3>
        <span style={{fontFamily:"'Nunito',sans-serif",color:C.yellow,fontWeight:900,fontSize:15}}>{donePct}%</span>
      </div>
      <div style={{background:"rgba(255,255,255,0.1)",borderRadius:100,height:6,marginBottom:14,overflow:"hidden"}}>
        <div style={{width:`${donePct}%`,height:"100%",background:C.yellow,borderRadius:100,transition:"width 0.5s"}}/>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {allTasks.length===0&&<p style={{fontFamily:"'Nunito',sans-serif",color:C.greenL,textAlign:"center",padding:20}}>Belum ada alat. Pergi ke pengaturan untuk memilih alat.</p>}
        {allTasks.map(task=>{
          const k=`${task.toolId}-${task.id}`;
          const isDone=done.includes(k);
          return (
            <div key={k}>
              <div style={{fontFamily:"'Nunito',sans-serif",color:C.greenL,fontSize:10,marginBottom:4,textTransform:"uppercase",letterSpacing:1}}>
                {TOOLS[task.toolId].icon} {TOOLS[task.toolId].name}
              </div>
              <div onClick={()=>!isDone&&onTaskDone(task,task.toolId)} style={{background:isDone?C.yellow:"rgba(255,255,255,0.05)",border:`2px solid ${isDone?C.yellow:"rgba(255,255,255,0.08)"}`,borderRadius:16,padding:"14px 16px",display:"flex",alignItems:"center",gap:14,cursor:isDone?"default":"pointer",transition:"all 0.2s"}}>
                <span style={{fontSize:24}}>{task.icon}</span>
                <div style={{flex:1}}>
                  <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,color:isDone?C.green:C.cream,fontSize:15,textDecoration:isDone?"line-through":"none"}}>{task.label}</div>
                  <div style={{fontFamily:"'Nunito',sans-serif",color:isDone?C.green2:C.greenL,fontSize:11,marginTop:2}}>{task.desc}</div>
                </div>
                <div style={{background:isDone?C.green:"rgba(255,255,255,0.1)",borderRadius:100,width:30,height:30,display:"flex",alignItems:"center",justifyContent:"center",fontSize:isDone?14:10,fontWeight:900,color:isDone?C.yellow:C.greenL,transition:"all 0.2s"}}>{isDone?"✓":`+${task.points}`}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatsTab({ state }) {
  const w=state.weeklyWaste||[0,0,0,0,0,0,0];
  const days=["Sen","Sel","Rab","Kam","Jum","Sab","Min"];
  const mx=Math.max(...w,1);
  return (
    <div style={{padding:"20px 20px 100px"}}>
      <h2 style={{fontFamily:"'DM Serif Display',serif",color:C.cream,fontSize:28,marginBottom:20}}>Statistik</h2>
      <div style={{background:C.green2,borderRadius:20,padding:20,marginBottom:14}}>
        <h4 style={{fontFamily:"'Nunito',sans-serif",color:C.greenL,fontSize:11,letterSpacing:2,textTransform:"uppercase",margin:"0 0 16px"}}>Sampah terolah 7 hari (kg)</h4>
        <div style={{display:"flex",alignItems:"flex-end",gap:8,height:100}}>
          {w.map((v,i)=>(
            <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
              <div style={{width:"100%",height:`${(v/mx)*80}px`,background:i===6?C.yellow:"rgba(245,197,24,0.35)",borderRadius:"4px 4px 0 0",minHeight:4,transition:"height 0.5s"}}/>
              <span style={{fontFamily:"'Nunito',sans-serif",color:C.greenL,fontSize:10}}>{days[i]}</span>
              <span style={{fontFamily:"'Nunito',sans-serif",color:C.muted,fontSize:9}}>{v.toFixed(1)}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        {[
          {icon:"⚖️",val:`${(state.totalWaste||0).toFixed(2)} kg`,label:"Total terolah"},
          {icon:"♻️",val:`${((state.totalWaste||0)*0.7).toFixed(2)} kg`,label:"CO₂ dicegah"},
          {icon:"💰",val:`Rp ${((state.totalWaste||0)*1500).toLocaleString("id-ID")}`,label:"Nilai kompos"},
          {icon:"🌾",val:`${state.totalHarvest||0}x`,label:"Total panen"},
        ].map(s=>(
          <div key={s.label} style={{background:C.green2,borderRadius:16,padding:16,textAlign:"center"}}>
            <div style={{fontSize:24,marginBottom:6}}>{s.icon}</div>
            <div style={{fontFamily:"'DM Serif Display',serif",color:C.cream,fontSize:17}}>{s.val}</div>
            <div style={{fontFamily:"'Nunito',sans-serif",color:C.greenL,fontSize:10,marginTop:4}}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BadgesTab({ state }) {
  const stats={totalPoints:state.totalPoints||0,streak:state.streak||0,totalHarvest:state.totalHarvest||0,totalWaste:state.totalWaste||0,activeTools:(state.tools||[]).length};
  return (
    <div style={{padding:"20px 20px 100px"}}>
      <h2 style={{fontFamily:"'DM Serif Display',serif",color:C.cream,fontSize:28,marginBottom:6}}>Pencapaian</h2>
      <p style={{fontFamily:"'Nunito',sans-serif",color:C.greenL,fontSize:13,marginBottom:24}}>{BADGES.filter(b=>b.condition(stats)).length}/{BADGES.length} diraih</p>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        {BADGES.map(badge=>{
          const earned=badge.condition(stats);
          return (
            <div key={badge.id} style={{background:earned?C.yellow:C.green2,borderRadius:20,padding:20,textAlign:"center",transition:"all 0.3s"}}>
              <div style={{fontSize:38,marginBottom:8,filter:earned?"none":"grayscale(1) opacity(0.4)"}}>{badge.icon}</div>
              <div style={{fontFamily:"'Nunito',sans-serif",fontWeight:900,color:earned?C.green:C.cream,fontSize:13,marginBottom:4}}>{badge.name}</div>
              <div style={{fontFamily:"'Nunito',sans-serif",color:earned?C.green2:C.greenL,fontSize:11}}>{badge.desc}</div>
              {earned&&<div style={{marginTop:8,background:C.green,color:C.yellow,borderRadius:100,padding:"3px 10px",fontFamily:"'Nunito',sans-serif",fontWeight:900,fontSize:10,display:"inline-block"}}>✓ Diraih</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [onboarded, setOnboarded]   = useState(false);
  const [tab, setTab]               = useState("home");
  const [volumeModal, setVolumeModal] = useState(null);
  const [maggotModal, setMaggotModal] = useState(false);
  const [shareModal, setShareModal]   = useState(false);
  const [toast, setToast]           = useState(null);
  const [pendingTask, setPendingTask] = useState(null);

  const [state, setState] = useState({
    tools:[], totalPoints:0, streak:3,
    totalWaste:2.4, todayWaste:0, totalHarvest:0,
    todayDone:[], weeklyWaste:[0.3,0.5,0.4,0.2,0.6,0.4,0],
    wasteByTool:{},
  });

  const handleOnboard = tools => { setState(s=>({...s,tools})); setOnboarded(true); };

  const handleTaskDone = (task, toolId) => {
    const key=`${toolId}-${task.id}`;
    if((state.todayDone||[]).includes(key)) return;
    if(task.type==="volume") { setPendingTask({task,toolId}); setVolumeModal(toolId); }
    else if(task.type==="harvest") {
      setState(s=>({...s,todayDone:[...(s.todayDone||[]),key],totalPoints:s.totalPoints+task.points,totalHarvest:(s.totalHarvest||0)+1}));
      setToast(`🌾 Panen! +${task.points} poin`);
    } else if(task.type==="choice"&&toolId==="maggot") { setPendingTask({task,toolId}); setMaggotModal(true); }
    else {
      setState(s=>({...s,todayDone:[...(s.todayDone||[]),key],totalPoints:s.totalPoints+task.points}));
      setToast(`✅ ${task.label} selesai! +${task.points} poin`);
    }
  };

  const handleVolumeSave = liters => {
    if(!pendingTask) return;
    const {task,toolId}=pendingTask, key=`${toolId}-${task.id}`, kg=liters*0.3;
    setState(s=>({
      ...s,
      todayDone:[...(s.todayDone||[]),key],
      totalPoints:s.totalPoints+task.points,
      totalWaste:(s.totalWaste||0)+kg,
      todayWaste:(s.todayWaste||0)+kg,
      wasteByTool:{...s.wasteByTool,[toolId]:((s.wasteByTool||{})[toolId]||0)+kg},
      weeklyWaste:s.weeklyWaste.map((v,i)=>i===6?v+kg:v),
    }));
    setToast(`📥 ${liters.toFixed(1)}L masuk! +${task.points} poin`);
    setVolumeModal(null); setPendingTask(null);
  };

  const handleMaggotChoice = choice => {
    const {task,toolId}=pendingTask, key=`${toolId}-${task.id}`;
    setState(s=>({...s,todayDone:[...(s.todayDone||[]),key],totalPoints:s.totalPoints+task.points}));
    setToast(choice==="buy"?"🛒 Jangan lupa beli telur BSF lagi!":"🐛 Koloni BSF-mu mandiri!");
    setMaggotModal(false); setPendingTask(null);
  };

  if(!onboarded) return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Nunito:wght@400;700;800;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        @keyframes slideUp{from{transform:translate(-50%,20px);opacity:0}to{transform:translate(-50%,0);opacity:1}}
        body{background:${C.green};}
      `}</style>
      <OnboardingScreen onComplete={handleOnboard}/>
    </>
  );

  const tabs=[{id:"home",icon:"🏠",label:"Home"},{id:"stats",icon:"📊",label:"Statistik"},{id:"badges",icon:"🏅",label:"Badge"}];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Nunito:wght@400;700;800;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        html,body{background:${C.dark};min-height:100vh;}
        input[type=range]{-webkit-appearance:none;width:100%;height:6px;border-radius:100px;background:rgba(255,255,255,0.15);outline:none;}
        input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;border-radius:50%;background:${C.yellow};cursor:pointer;}
        @keyframes slideUp{from{transform:translate(-50%,20px);opacity:0}to{transform:translate(-50%,0);opacity:1}}
        ::-webkit-scrollbar{width:0;}
      `}</style>

      <div style={{minHeight:"100vh",background:`linear-gradient(160deg,${C.dark} 0%,${C.green} 60%,${C.dark} 100%)`,color:C.cream,maxWidth:480,margin:"0 auto",position:"relative"}}>
        {tab==="home"   && <HomeTab state={state} onTaskDone={handleTaskDone} onShare={()=>setShareModal(true)}/>}
        {tab==="stats"  && <StatsTab state={state}/>}
        {tab==="badges" && <BadgesTab state={state}/>}

        {/* Bottom nav */}
        <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:480,background:"rgba(15,36,25,0.97)",backdropFilter:"blur(20px)",borderTop:`2px solid ${C.yellow}22`,display:"flex",justifyContent:"space-around",padding:"8px 0 16px"}}>
          {tabs.map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)} style={{background:"none",border:"none",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:3,padding:"8px 24px",borderRadius:14,transition:"all 0.2s"}}>
              <span style={{fontSize:22}}>{t.icon}</span>
              <span style={{fontFamily:"'Nunito',sans-serif",fontSize:11,fontWeight:900,color:tab===t.id?C.yellow:C.greenL}}>{t.label}</span>
            </button>
          ))}
        </div>

        {volumeModal && <VolumeModal tool={volumeModal} onSave={handleVolumeSave} onClose={()=>{setVolumeModal(null);setPendingTask(null);}}/>}
        {maggotModal && <MaggotModal onSave={handleMaggotChoice} onClose={()=>{setMaggotModal(false);setPendingTask(null);}}/>}
        {shareModal  && <ShareModal state={state} onClose={()=>setShareModal(false)}/>}
        {toast && <Toast msg={toast} onDone={()=>setToast(null)}/>}
      </div>
    </>
  );
}
