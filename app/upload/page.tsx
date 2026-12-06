"use client";
import { useState } from "react";
import { addDoc, collection, doc, getDoc, serverTimestamp } from "firebase/firestore";
import { FileVideo, UploadCloud, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { auth, db } from "@/lib/firebase/client";
import { useHolsAuth } from "@/app/providers";
import { supabase, supabaseConfigured } from "@/lib/supabase/client";

const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

export default function UploadPage(){
 const {user}=useHolsAuth();
 const [file,setFile]=useState<File|null>(null);
 const [title,setTitle]=useState("");
 const [description,setDescription]=useState("");
 const [visibility,setVisibility]=useState("public");
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 async function publish(){
  setError("");
  if(!file||!title.trim()){setError("Choose a video and enter a title.");return;}
  if(!user||!auth||!db){setError("Sign in and configure Firebase before uploading.");return;}
  if(!supabaseConfigured||!supabase){setError("Video storage is not configured yet.");return;}
  if(!["video/mp4","video/webm"].includes(file.type)||file.size>MAX_VIDEO_BYTES){setError("Only MP4/WebM videos up to 50 MB are accepted on the free plan.");return;}
  setBusy(true);
  try{
   const channelSnap=await getDoc(doc(db,"channels",user.uid));
   if(!channelSnap.exists())throw new Error("Your channel is not ready. Sign out and sign in again.");
   const token=await user.getIdToken();
   const {data:signedData,error:signError}=await supabase.functions.invoke("sign-upload",{
    body:{fileName:file.name,contentType:file.type,size:file.size},
    headers:{Authorization:"Bearer "+token}
   });
   if(signError||!signedData?.path||!signedData?.token)throw new Error(signError?.message||"Could not prepare the upload. Check the Supabase Edge Function setup.");
   const {error:uploadError}=await supabase.storage.from("holstube-videos").uploadToSignedUrl(signedData.path,signedData.token,file,{contentType:file.type,upsert:false});
   if(uploadError)throw uploadError;
   const {data:publicData}=supabase.storage.from("holstube-videos").getPublicUrl(signedData.path);
   const video=await addDoc(collection(db,"videos"),{ownerId:user.uid,channelId:user.uid,channelName:channelSnap.data().name,title:title.trim(),description:description.trim(),videoURL:publicData.publicUrl,thumbnailURL:null,durationSeconds:0,visibility,tags:[],viewCount:0,publishedAt:serverTimestamp(),createdAt:serverTimestamp(),storageProvider:"supabase"});
   location.assign("/watch/"+video.id);
  }catch(e){setError(e instanceof Error?e.message:"Upload failed.");}
  finally{setBusy(false);}
 }
 return <main className="shell" style={{paddingTop:32,maxWidth:850}}><Link href="/" style={{display:"inline-flex",gap:8,color:"var(--muted)",textDecoration:"none"}}><ArrowLeft size={17}/> Home</Link><h1>Upload a video</h1><p style={{color:"var(--muted)"}}>Free storage is limited to 50 MB per video. Videos are stored in your HolsTube storage bucket.</p>
 <section className="glass" style={{padding:24,borderRadius:22,display:"grid",gap:16}}>
 <label onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)setFile(f);}} style={{border:"1px dashed var(--accent)",borderRadius:18,padding:30,textAlign:"center",cursor:"pointer"}}><UploadCloud size={34} color="var(--accent)"/><h3>{file?file.name:"Choose a video file"}</h3><p style={{color:"var(--muted)"}}>MP4 or WebM · Maximum 50 MB</p><input type="file" accept="video/mp4,video/webm" onChange={e=>setFile(e.target.files?.[0]||null)} hidden/></label>
 {file&&<video controls src={URL.createObjectURL(file)} style={{width:"100%",maxHeight:280,borderRadius:14,background:"#000"}}/>}
 <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Video title" style={field}/><textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Description" rows={5} style={field}/><select value={visibility} onChange={e=>setVisibility(e.target.value)} style={field}><option value="public">Public</option><option value="unlisted">Unlisted</option><option value="private">Private</option></select>
 {error&&<p role="alert" style={{color:"#f87171"}}>{error}</p>}<button className="pill-btn primary" disabled={busy||!file||!title.trim()} onClick={publish}><FileVideo size={17}/>{busy?"Uploading…":"Publish video"}</button>
 </section></main>
}
const field:React.CSSProperties={width:"100%",padding:13,borderRadius:12,border:"1px solid var(--line)",background:"var(--surface)",color:"var(--text)",outline:"none"};
