"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { addDoc, collection, onSnapshot, orderBy, query, where, deleteDoc, doc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { ThumbsUp, Share2, MessageCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { auth, db } from "@/lib/firebase/client";
import { getVideo, type VideoRecord } from "@/lib/firebase/videos";

type Comment={id:string;text:string;authorName:string;authorId:string};
export default function WatchPage(){
 const params=useParams<{id:string}>(); const [video,setVideo]=useState<VideoRecord|null>(null); const [comments,setComments]=useState<Comment[]>([]); const [user,setUser]=useState(auth?.currentUser??null); const [text,setText]=useState(""); const [error,setError]=useState("");
 useEffect(()=>{getVideo(params.id).then(setVideo).catch(e=>setError(e.message));if(auth)return onAuthStateChanged(auth,setUser);},[params.id]);
 useEffect(()=>{if(!db)return;const q=query(collection(db,"comments"),where("videoId","==",params.id),orderBy("createdAt","desc"));return onSnapshot(q,s=>setComments(s.docs.map(d=>({id:d.id,...d.data()} as Comment))));},[params.id]);
 async function comment(){if(!user||!db){setError("Sign in to comment.");return;}if(!text.trim())return;try{await addDoc(collection(db,"comments"),{videoId:params.id,authorId:user.uid,authorName:user.displayName||"Creator",text:text.trim(),parentId:null,createdAt:new Date()});setText("");}catch(e){setError(e instanceof Error?e.message:"Could not post comment.");}}
 if(!video)return <main className="shell" style={{padding:32}}><Link href="/">← Home</Link><h2>{error||"Loading video…"}</h2></main>;
 return <main className="shell" style={{paddingTop:25,maxWidth:1200}}><Link href="/" style={{color:"var(--muted)",textDecoration:"none"}}><ArrowLeft size={16}/> Back</Link><div style={{display:"grid",gridTemplateColumns:"minmax(0,1fr) 300px",gap:24,marginTop:18}}><section><video controls playsInline style={{width:"100%",aspectRatio:"16/9",background:"#000",borderRadius:18}} src={video.videoURL}/><h1>{video.title}</h1><p style={{color:"var(--muted)"}}>{video.channelName||"HolsTube creator"} · {video.viewCount||0} views</p><p style={{whiteSpace:"pre-wrap"}}>{video.description}</p><button className="pill-btn" onClick={()=>navigator.clipboard.writeText(location.href)}><Share2 size={16}/> Share</button><h2>Comments ({comments.length})</h2><div style={{display:"flex",gap:8}}><input value={text} onChange={e=>setText(e.target.value)} placeholder={user?"Add a comment…":"Sign in to comment"} style={field}/><button className="pill-btn primary" onClick={comment}>Post</button></div>{error&&<p role="alert" style={{color:"#f87171"}}>{error}</p>}{comments.map(c=><article key={c.id} className="glass" style={{padding:14,borderRadius:14,marginTop:10}}><b>{c.authorName}</b><p>{c.text}</p>{user?.uid===c.authorId&&<button className="pill-btn" onClick={()=>db&&deleteDoc(doc(db,"comments",c.id))}>Delete</button>}</article>)}</section><aside className="glass" style={{padding:18,borderRadius:18,height:"fit-content"}}><h3>Up next</h3><p style={{color:"var(--muted)"}}>More videos will appear here as the public catalog grows.</p></aside></div></main>
}
const field:React.CSSProperties={flex:1,minWidth:0,padding:12,borderRadius:12,border:"1px solid var(--line)",background:"var(--surface)",color:"var(--text)"};
