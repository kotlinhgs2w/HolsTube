"use client";
import { useEffect,useState } from "react";
import { collection,onSnapshot,orderBy,query,where } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { useHolsAuth } from "@/app/providers";
export default function NotificationsPage(){const {user}=useHolsAuth();const [items,setItems]=useState<any[]>([]);useEffect(()=>{if(!db||!user)return;return onSnapshot(query(collection(db,"notifications"),where("userId","==",user.uid),orderBy("createdAt","desc")),s=>setItems(s.docs.map(d=>({id:d.id,...d.data()}))));},[user?.uid]);return <main className="shell" style={{paddingTop:30}}><h1>Notifications</h1>{items.length?items.map(n=><article className="glass" key={n.id} style={{padding:16,borderRadius:14,marginBottom:10}}>{n.message||"New activity on your channel"}</article>):<p className="glass" style={{padding:22,borderRadius:16}}>No notifications yet.</p>}</main>}
