"use client";
import { useEffect,useState } from "react";
import { useParams } from "next/navigation";
import { collection,doc,getDoc,onSnapshot,query,where,addDoc,deleteDoc,setDoc,getDocs } from "firebase/firestore";
import { auth,db } from "@/lib/firebase/client";
import type { VideoRecord } from "@/lib/firebase/videos";
import { useHolsAuth } from "@/app/providers";
export default function ChannelPage(){
 const {user}=useHolsAuth();
 const {id}=useParams<{id:string}>();const [channel,setChannel]=useState<any>(null);const [videos,setVideos]=useState<VideoRecord[]>([]);const [subscribed,setSubscribed]=useState(false);
 useEffect(()=>{if(!db)return;getDoc(doc(db,"channels",id)).then(s=>setChannel(s.exists()?s.data():null));const q=query(collection(db,"videos"),where("channelId","==",id),where("visibility","==","public"));return onSnapshot(q,s=>setVideos(s.docs.map(d=>({id:d.id,...d.data()} as VideoRecord))));},[id]);
 useEffect(()=>{if(!db||!user)return;const q=query(collection(db,"subscriptions"),where("subscriberId","==",user.uid),where("channelId","==",id));return onSnapshot(q,s=>setSubscribed(!s.empty));},[id,user?.uid]);
 async function toggle(){if(!user||!db){location.assign("/auth");return;}const q=query(collection(db,"subscriptions"),where("subscriberId","==",user.uid),where("channelId","==",id));const s=await getDocs(q);const subRef=doc(db,"subscriptions",id+"_"+user.uid);if(s.empty)await setDoc(subRef,{subscriberId:auth.currentUser.uid,channelId:id,createdAt:new Date()});else await deleteDoc(subRef);}
 if(!channel)return <main className="shell" style={{padding:30}}><h1>Channel not found</h1></main>;
 return <main className="shell" style={{paddingTop:24}}><div className="glass" style={{height:180,borderRadius:22,background:"linear-gradient(120deg,#1e1036,#6d28d9,#160b26)"}}/><div style={{display:"flex",gap:18,alignItems:"center",padding:"22px 5px"}}><div className="avatar" style={{width:82,height:82,fontSize:30}}>{(channel.name||"H")[0]}</div><div style={{flex:1}}><h1 style={{margin:"0 0 6px"}}>{channel.name}</h1><p style={{color:"var(--muted)",margin:0}}>{channel.description||"Welcome to my channel."}</p></div><button className="pill-btn primary" onClick={toggle}>{subscribed?"Subscribed":"Subscribe"}</button></div><h2>Videos</h2><div className="video-grid">{videos.map(v=><article key={v.id} className="video-card" onClick={()=>location.assign("/watch/"+v.id)}><div className="thumb">{v.thumbnailURL&&<img src={v.thumbnailURL} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>}</div><h3>{v.title}</h3></article>)}</div></main>;
}
