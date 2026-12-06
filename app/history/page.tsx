"use client";
import { useEffect,useState } from "react";
export default function HistoryPage(){const [items,setItems]=useState<string[]>([]);useEffect(()=>setItems(JSON.parse(localStorage.getItem("holstube-history")||"[]")),[]);return <main className="shell" style={{paddingTop:30}}><h1>Watch history</h1>{items.length?items.map(x=><p key={x}><a href={"/watch/"+x}>Video {x}</a></p>):<p className="glass" style={{padding:24,borderRadius:18}}>Your watched videos will appear here.</p>}</main>}
