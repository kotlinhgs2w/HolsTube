"use client";
import { useEffect,useState } from "react";
import { collection,onSnapshot,orderBy,query,where } from "firebase/firestore";
import { auth,db } from "@/lib/firebase/client";
export default function NotificationsPage(){const [items,setItems]=useState<any[]>([]);useEffect(()=>{if(!db||!auth?.currentUser)return;return onSnapshot(query(collection(db,"notifications"),where("userId","==",auth.currentUser.uid),orderBy("createdAt","desc")),s=>setItems(s.docs.map(d=>({id:d.id,...d.data()}))));},[]);return <main className="shell" style={{paddingTop:30}}><h1>Notifications</h1>{items.length?items.map(n=><article className="glass" key={n.id} style={{padding:16,borderRadius:14,marginBottom:10}}>{n.message||"New activity on your channel"}</article>):<p className="glass" style={{padding:22,borderRadius:16}}>No notifications yet.</p>}</main>}
