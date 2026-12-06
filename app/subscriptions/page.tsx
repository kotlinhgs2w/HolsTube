"use client";
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { useHolsAuth } from "@/app/providers";
export default function SubscriptionsPage(){const {user}=useHolsAuth();
 const [ids,setIds]=useState<string[]>([]);
 useEffect(()=>{if(!user||!db)return;return onSnapshot(query(collection(db,"subscriptions"),where("subscriberId","==",user.uid)),s=>setIds(s.docs.map(d=>d.data().channelId)));},[user?.uid]);
 return <main className="shell" style={{paddingTop:30}}><h1>Subscriptions</h1>{!user?<p>Sign in to see channels you follow.</p>:ids.length?<p>You're following {ids.length} channels. Your personalized feed will appear as subscribed creators publish videos.</p>:<p className="glass" style={{padding:24,borderRadius:18}}>No subscriptions yet. Discover creators and follow their channels.</p>}</main>
}
