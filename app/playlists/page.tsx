"use client";
import { useEffect,useState } from "react";
import { collection,onSnapshot,query,where } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { useHolsAuth } from "@/app/providers";
export default function PlaylistsPage(){const {user}=useHolsAuth();const [items,setItems]=useState<any[]>([]);useEffect(()=>{if(!db||!user)return;return onSnapshot(query(collection(db,"playlists"),where("ownerId","==",user.uid)),s=>setItems(s.docs.map(d=>({id:d.id,...d.data()}))));},[user?.uid]);return <main className="shell" style={{paddingTop:30}}><h1>Playlists</h1>{items.length?items.map(p=><article key={p.id} className="glass" style={{padding:16,borderRadius:14,marginBottom:10}}>{p.title}</article>):<p className="glass" style={{padding:22,borderRadius:16}}>You have no playlists yet.</p>}</main>}
