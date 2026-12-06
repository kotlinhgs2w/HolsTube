import { collection, doc, getDoc, getDocs, limit, orderBy, query, where, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./client";

export type VideoRecord = { id:string; title:string; description:string; videoURL:string; thumbnailURL?:string|null; ownerId:string; channelId:string; channelName?:string; visibility:"public"|"unlisted"|"private"; viewCount:number; publishedAt?:unknown; tags?:string[] };

export async function listPublicVideos(max=24):Promise<VideoRecord[]> {
  if(!db) return [];
  const q=query(collection(db,"videos"),where("visibility","==","public"),orderBy("publishedAt","desc"),limit(max));
  const snap=await getDocs(q);
  return snap.docs.map(d=>({id:d.id,...d.data()} as VideoRecord));
}
export async function getVideo(id:string):Promise<VideoRecord|null>{
  if(!db)return null; const snap=await getDoc(doc(db,"videos",id));
  return !snap.exists()?null:({id:snap.id,...snap.data()} as VideoRecord);
}
export async function addVideoComment(videoId:string,authorId:string,authorName:string,text:string){
  if(!db)throw new Error("Firebase is not configured.");
  const clean=text.trim(); if(!clean||clean.length>3000)throw new Error("Comment must be 1–3000 characters.");
  return addDoc(collection(db,"comments"),{videoId,authorId,authorName,text:clean,parentId:null,createdAt:serverTimestamp()});
}
