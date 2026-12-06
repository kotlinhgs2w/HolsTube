"use client";
import { useRef, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { addDoc, collection, doc, getDoc, serverTimestamp } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytesResumable, type UploadTask } from "firebase/storage";
import { ArrowLeft, FileVideo, UploadCloud } from "lucide-react";
import Link from "next/link";
import { auth, db, storage } from "@/lib/firebase/client";
import { useHolsAuth } from "@/app/providers";

export default function UploadPage(){
 const {user}=useHolsAuth();
 const [file,setFile]=useState<File|null>(null); const [title,setTitle]=useState(""); const [description,setDescription]=useState(""); const [visibility,setVisibility]=useState("public"); const [progress,setProgress]=useState(0); const [busy,setBusy]=useState(false); const [error,setError]=useState(""); const taskRef=useRef<UploadTask|null>(null);
 async function publish(){
  setError(""); if(!file||!title.trim()){setError("Choose a video and enter a title.");return;}
  if(!user||!db||!storage){setError("Sign in and configure Firebase before uploading.");return;}
  if(!["video/mp4","video/webm"].includes(file.type)||file.size>2*1024*1024*1024){setError("Only MP4/WebM videos up to 2 GB are accepted.");return;}
  setBusy(true);
  try{
   const uid=user.uid; const channelSnap=await getDoc(doc(db,"channels",uid));
   if(!channelSnap.exists())throw new Error("Your channel is not ready. Sign out and sign in again.");
   const task=uploadBytesResumable(ref(storage,"videos/"+uid+"/"+Date.now()+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"_")),file,{contentType:file.type}); taskRef.current=task;
   const url=await new Promise<string>((resolve,reject)=>{task.on("state_changed",s=>setProgress(Math.round(s.bytesTransferred/s.totalBytes*100)),reject,async()=>resolve(await getDownloadURL(task.snapshot.ref)));});
   const video=await addDoc(collection(db,"videos"),{ownerId:uid,channelId:uid,channelName:channelSnap.data().name,title:title.trim(),description:description.trim(),videoURL:url,thumbnailURL:null,durationSeconds:0,visibility,tags:[],viewCount:0,publishedAt:serverTimestamp(),createdAt:serverTimestamp()});
   location.assign("/watch/"+video.id);
  }catch(e){setError(e instanceof Error?e.message:"Upload failed.");}finally{setBusy(false);}
 }
 return <main className="shell" style={{paddingTop:32,maxWidth:850}}><Link href="/" style={{display:"inline-flex",gap:8,color:"var(--muted)",textDecoration:"none"}}><ArrowLeft size={17}/> Home</Link><h1>Upload a video</h1><p style={{color:"var(--muted)"}}>Share a new video with the HolsTube community.</p>
 <section className="glass" style={{padding:24,borderRadius:22,display:"grid",gap:16}}>
 <label onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)setFile(f);}} style={{border:"1px dashed var(--accent)",borderRadius:18,padding:30,textAlign:"center",cursor:"pointer"}}><UploadCloud size={34} color="var(--accent)"/><h3>{file?file.name:"Choose a video file"}</h3><p style={{color:"var(--muted)"}}>MP4 or WebM · Maximum 2 GB</p><input type="file" accept="video/mp4,video/webm" onChange={e=>setFile(e.target.files?.[0]||null)} hidden/></label>
 {file&&<video controls src={URL.createObjectURL(file)} style={{width:"100%",maxHeight:280,borderRadius:14,background:"#000"}}/>}
 <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Video title" style={field}/><textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Description" rows={5} style={field}/><select value={visibility} onChange={e=>setVisibility(e.target.value)} style={field}><option value="public">Public</option><option value="unlisted">Unlisted</option><option value="private">Private</option></select>
 {busy&&<div><progress value={progress} max="100" style={{width:"100%"}}/><p>{progress}% uploaded</p></div>}
 {error&&<p role="alert" style={{color:"#f87171"}}>{error}</p>}<div style={{display:"flex",gap:10,flexWrap:"wrap"}}><button className="pill-btn primary" disabled={busy||!file||!title.trim()} onClick={publish}><FileVideo size={17}/>{busy?"Uploading…":"Publish video"}</button>{busy&&<button className="pill-btn" onClick={()=>taskRef.current?.cancel()}>Cancel upload</button>}</div>
 </section></main>
}
const field:React.CSSProperties={width:"100%",padding:13,borderRadius:12,border:"1px solid var(--line)",background:"var(--surface)",color:"var(--text)",outline:"none"};
