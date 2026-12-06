"use client";
import { useEffect,useState } from "react";
import { collection,onSnapshot,query,where } from "firebase/firestore";
import { auth,db } from "@/lib/firebase/client";
export default function LikedPage(){const [items,setItems]=useState<any[]>([]);useEffect(()=>{if(!db||!auth?.currentUser)return;return onSnapshot(query(collection(db,"likes"),where("userId","==",auth.currentUser.uid)),s=>setItems(s.docs.map(d=>({id:d.id,...d.data()}))));},[]);return <main className="shell" style={{paddingTop:30}}><h1>Liked videos</h1>{items.length?items.map(v=><p key={v.id}><a href={"/watch/"+v.videoId}>{v.videoTitle||v.videoId}</a></p>):<p className="glass" style={{padding:22,borderRadius:16}}>Videos you like will appear here.</p>}</main>}
