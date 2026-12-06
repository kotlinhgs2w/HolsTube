"use client";
import { useEffect, useState } from "react";
import { listPublicVideos, type VideoRecord } from "@/lib/firebase/videos";
export default function ShortsPage(){
 const [items,setItems]=useState<VideoRecord[]>([]);
 useEffect(()=>{listPublicVideos(40).then(v=>setItems(v.filter(x=>x.videoURL)));},[]);
 return <main className="shell" style={{paddingTop:25,maxWidth:700}}><h1>Shorts</h1><p style={{color:"var(--muted)"}}>Vertical videos from HolsTube creators.</p>{items.length?items.map(v=><article key={v.id} style={{height:"min(78vh,760px)",margin:"18px auto",maxWidth:420,background:"#000",borderRadius:22,overflow:"hidden",position:"relative"}}><video src={v.videoURL} controls playsInline style={{width:"100%",height:"100%",objectFit:"contain"}}/><div style={{position:"absolute",bottom:18,left:18,right:18,color:"#fff",textShadow:"0 1px 8px #000"}}><b>{v.title}</b><p>{v.channelName}</p></div></article>):<p className="glass" style={{padding:24,borderRadius:18}}>No videos yet. Upload a vertical video to start the Shorts feed.</p>}</main>
}
