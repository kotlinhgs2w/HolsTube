"use client";

import { useEffect, useMemo, useState } from "react";
import { Bell, Compass, Flame, Home, Library, ListVideo, Menu, Moon, Plus, Search, Settings, Sun, ThumbsUp, Upload, UserRound, Video, X } from "lucide-react";

const categories = ["For you", "Music", "Gaming", "Live", "Technology", "Design", "Education", "Podcasts"];
const videos = [
  { id:"aurora", title:"Building a calmer digital workspace", channel:"Studio North", views:"128K views", age:"2 days ago", duration:"12:48", category:"Design", tint:"violet" },
  { id:"night-drive", title:"Midnight drive through a neon city", channel:"Motion Archive", views:"84K views", age:"1 week ago", duration:"08:21", category:"Music", tint:"pink" },
  { id:"space", title:"The beautiful scale of our universe", channel:"Orbit Explained", views:"1.2M views", age:"3 weeks ago", duration:"18:06", category:"Education", tint:"blue" },
  { id:"setup", title:"My minimal creator desk setup", channel:"Mika Creates", views:"56K views", age:"5 days ago", duration:"16:32", category:"Technology", tint:"violet" },
  { id:"game", title:"A quiet evening in an open world", channel:"Pixel Haven", views:"203K views", age:"1 day ago", duration:"24:10", category:"Gaming", tint:"pink" },
  { id:"sound", title:"Deep focus — ambient soundscapes", channel:"Soft Signal", views:"642K views", age:"1 month ago", duration:"1:02:14", category:"Music", tint:"blue" }
];

export default function HomePage() {
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("For you");
  const [theme,setTheme] = useState("dark");
  const [sidebar,setSidebar] = useState(true);
  const [menu,setMenu] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("holstube-theme") || "dark";
    setTheme(saved);
    document.documentElement.dataset.theme = saved;
  }, []);
  function changeTheme(next:string) {
    setTheme(next); localStorage.setItem("holstube-theme",next);
    document.documentElement.dataset.theme = next;
  }
  const filtered = useMemo(() => videos.filter(v => (category === "For you" || v.category === category) && (v.title+" "+v.channel).toLowerCase().includes(query.toLowerCase())),[query,category]);

  const nav = [
    {label:"Home",icon:Home},{label:"Shorts",icon:Flame},{label:"Subscriptions",icon:Compass},
    {label:"History",icon:Library},{label:"Playlists",icon:ListVideo},{label:"Your videos",icon:Video},
    {label:"Liked videos",icon:ThumbsUp},{label:"Settings",icon:Settings}
  ];
  return <main>
    <header className="topbar">
      <button className="icon-btn hide-mobile" aria-label="Toggle sidebar" onClick={()=>setSidebar(!sidebar)}><Menu size={19}/></button>
      <a className="brand" href="/"><img src="/branding/holstube-mark.svg" alt="HolsTube"/><span>Hols<span>Tube</span></span></a>
      <label className="search"><Search size={18} color="var(--muted)"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search videos and creators"/>{query && <button aria-label="Clear search" onClick={()=>setQuery("")} style={{border:0,background:"none",color:"var(--muted)"}}><X size={17}/></button>}</label>
      <button className="icon-btn hide-mobile" aria-label="Upload video" onClick={()=>location.assign("/upload")}><Upload size={18}/></button>
      <button className="icon-btn hide-mobile" aria-label="Notifications" onClick={()=>alert("Sign in to view notifications.")}><Bell size={18}/></button>
      <button className="icon-btn" aria-label="Toggle theme" onClick={()=>changeTheme(theme==="dark"?"light":"dark")}>{theme==="dark"?<Sun size={18}/>:<Moon size={18}/>}</button>
      <button className="icon-btn hide-mobile" aria-label="Account" onClick={()=>location.assign("/auth")}><UserRound size={18}/></button>
    </header>
    <div className="shell layout">
      {sidebar && <aside className="sidebar glass">{nav.map(({label,icon:Icon},i)=><button key={label} className={"navitem "+(i===0?"active":"")} onClick={()=>i===7?location.assign("/settings"):i===5?location.assign("/upload"):i===1?location.assign("/shorts"):i===2?location.assign("/subscriptions"):i===3?location.assign("/history"):alert("Sign in to use "+label.toLowerCase()+".")}><Icon size={19}/>{label}</button>)}</aside>}
      <section>
        <div className="section-head"><div><h1>Discover something new.</h1><p>Your next favorite video is waiting.</p></div><button className="pill-btn primary hide-mobile" onClick={()=>location.assign("/upload")}><Plus size={17}/> Create</button></div>
        <div className="chips">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={"chip "+(category===c?"active":"")}>{c}</button>)}</div>
        {filtered.length ? <div className="video-grid">{filtered.map((v,i)=><article className="video-card" key={v.id} onClick={()=>location.assign("/watch/"+v.id)} style={{cursor:"pointer"}}><div className="thumb"><span className="orb" style={{background:v.tint==="pink"?"radial-gradient(circle at 30% 25%,#fbcfe8,#db2777 48%,#4a044e)":v.tint==="blue"?"radial-gradient(circle at 30% 25%,#bfdbfe,#2563eb 48%,#172554)":undefined}}/><span className="duration">{v.duration}</span></div><div className="video-meta"><div className="avatar">{v.channel[0]}</div><div><h3>{v.title}</h3><p>{v.channel}</p><p>{v.views} · {v.age}</p></div></div></article>)}</div> : <div className="glass" style={{padding:38,borderRadius:20,textAlign:"center",color:"var(--muted)"}}>No videos match this search. Try another title or category.</div>}
      </section>
    </div>
    <nav className="mobile-nav">{[{label:"Home",icon:Home},{label:"Shorts",icon:Flame},{label:"Create",icon:Plus},{label:"Subs",icon:Compass},{label:"You",icon:UserRound}].map(({label,icon:Icon},i)=><button key={label} className={i===0?"active":""} onClick={()=>i===2?location.assign("/upload"):i===4?location.assign("/auth"):i===1?location.assign("/shorts"):i===3?location.assign("/subscriptions"):location.assign("/")}><Icon size={19}/>{label}</button>)}</nav>
  </main>;
}
