"use client";
import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { Moon, Sun, Monitor, LogOut } from "lucide-react";
import { auth,db } from "@/lib/firebase/client";
import { useHolsAuth } from "@/app/providers";
import { doc,updateDoc } from "firebase/firestore";
export default function SettingsPage(){
 const {user}=useHolsAuth();
 const [theme,setTheme]=useState("system");
 useEffect(()=>{const v=localStorage.getItem("holstube-theme")||"system";setTheme(v);apply(v);},[]);
 function apply(v:string){if(v==="system"){const dark=matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.dataset.theme=dark?"dark":"light";}else document.documentElement.dataset.theme=v;}
 async function choose(v:string){setTheme(v);localStorage.setItem("holstube-theme",v);apply(v);if(user&&db)try{await updateDoc(doc(db,"users",user.uid),{"settings.theme":v});}catch{}}
 return <main className="shell" style={{paddingTop:30,maxWidth:850}}><h1>Settings</h1><p style={{color:"var(--muted)"}}>Personalize your HolsTube experience.</p><section className="glass" style={{padding:22,borderRadius:20}}><h2>Appearance</h2><p style={{color:"var(--muted)"}}>Choose how HolsTube looks on this device.</p><div style={{display:"flex",gap:10,flexWrap:"wrap"}}>{[{v:"dark",label:"Dark",I:Moon},{v:"light",label:"Light",I:Sun},{v:"system",label:"System",I:Monitor}].map(({v,label,I})=><button key={v} className={"pill-btn "+(theme===v?"primary":"")} onClick={()=>choose(v)}><I size={17}/>{label}</button>)}</div></section><section className="glass" style={{padding:22,borderRadius:20,marginTop:15}}><h2>Account</h2><p>{user?.email||"Not signed in"}</p>{user&&<button className="pill-btn" onClick={()=>auth&&signOut(auth).then(()=>location.assign("/"))}><LogOut size={17}/> Sign out</button>}</section></main>
}
