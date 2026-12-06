"use client";
import { useEffect,useState } from "react";
import { collection,onSnapshot,query,where } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { useHolsAuth } from "@/app/providers";
export default function LikedPage(){const {user}=useHolsAuth();const [items,setItems]=useState<any[]>([]);useEffect(()=>{if(!db||!user)return;return onSnapshot(query(collection(db,"likes"),where("userId","==",user.uid)),s=>setItems(s.docs.filter(d=>d.data().reaction==="like").map(d=>({id:d.id,...d.data()}))));},[user?.uid]);return <main className="shell" style={{paddingTop:30}}><h1>Liked videos</h1>{items.length?items.map(v=><p key={v.id}><a href={"/watch/"+v.videoId}>{v.videoTitle||v.videoId}</a></p>):<p className="glass" style={{padding:22,borderRadius:16}}>Videos you like will appear here.</p>}</main>}
