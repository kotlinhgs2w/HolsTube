"use client";
import { useState } from "react";
import { createUserWithEmailAndPassword, GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup, updateProfile, sendEmailVerification, sendPasswordResetEmail, type User } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { ArrowLeft, Mail, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { auth, db, firebaseConfigured } from "@/lib/firebase/client";

export default function AuthPage(){
 const [mode,setMode]=useState<"login"|"register">("login");
 const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
 const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const [notice,setNotice]=useState("");
 async function finish(user:User,redirect=true){
  if(!db)return;
  await setDoc(doc(db,"users",user.uid),{displayName:user.displayName||name||"HolsTube creator",photoURL:user.photoURL||null,createdAt:serverTimestamp(),settings:{theme:"system",autoplay:true}},{merge:true});
  await setDoc(doc(db,"channels",user.uid),{ownerId:user.uid,name:user.displayName||name||"My channel",description:"",avatarURL:user.photoURL||null,bannerURL:null,subscriberCount:0,visibility:"public",createdAt:serverTimestamp()},{merge:true});
  if(redirect)location.assign("/");
 }
 async function submit(e:React.FormEvent){
  e.preventDefault();setBusy(true);setError("");setNotice("");
  try{
   if(!auth||!db)throw new Error("Firebase is not configured. Add the NEXT_PUBLIC_FIREBASE_* values to .env.local.");
   if(mode==="register"){
    const cred=await createUserWithEmailAndPassword(auth,email,password);
    if(name.trim())await updateProfile(cred.user,{displayName:name.trim()});
    await finish(cred.user,false);
    await sendEmailVerification(cred.user);
    setNotice("Verification email sent. Verify your address, then sign in.");
    setMode("login");
   }else{
    const cred=await signInWithEmailAndPassword(auth,email,password);
    if(!cred.user.emailVerified){await sendEmailVerification(cred.user);setNotice("Please verify your email. A new verification message was sent.");return;}
    await finish(cred.user);
   }
  }catch(err){setError(err instanceof Error?err.message:"Authentication failed.");}
  finally{setBusy(false);}
 }
 async function resetPassword(){
  setError("");setNotice("");
  if(!auth||!email){setError("Enter your email address first.");return;}
  try{await sendPasswordResetEmail(auth,email);setNotice("Password reset email sent.");}
  catch(e){setError(e instanceof Error?e.message:"Could not send reset email.");}
 }
 async function google(){
  setBusy(true);setError("");setNotice("");
  try{if(!auth||!db)throw new Error("Firebase is not configured.");const cred=await signInWithPopup(auth,new GoogleAuthProvider());await finish(cred.user);}
  catch(err){setError(err instanceof Error?err.message:"Google sign-in failed.");}
  finally{setBusy(false);}
 }
 return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:20}}><section className="glass" style={{width:"min(440px,100%)",padding:30,borderRadius:26}}>
 <Link href="/" style={{display:"inline-flex",gap:8,alignItems:"center",color:"var(--muted)",textDecoration:"none",fontSize:13}}><ArrowLeft size={16}/> Back to HolsTube</Link>
 <div style={{textAlign:"center",padding:"24px 0 18px"}}><img src="/branding/holstube-mark.svg" width="70" alt="HolsTube"/><h1 style={{margin:"12px 0 5px"}}>{mode==="login"?"Welcome back":"Create your account"}</h1><p style={{margin:0,color:"var(--muted)"}}>Your place for videos and creators.</p></div>
 {!firebaseConfigured&&<p style={{padding:12,borderRadius:12,background:"rgba(245,158,11,.12)",color:"#fbbf24",fontSize:13}}>Firebase setup required: configure your environment variables before signing in.</p>}
 <form onSubmit={submit} style={{display:"grid",gap:12}}>
 {mode==="register"&&<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Your display name" style={field}/>}
 <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address" style={field}/>
 <input required minLength={6} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" style={field}/>
 {error&&<p role="alert" style={{color:"#f87171",fontSize:13}}>{error}</p>}
 {notice&&<p role="status" style={{color:"#86efac",fontSize:13}}>{notice}</p>}
 {mode==="login"&&<button type="button" onClick={resetPassword} style={{border:0,background:"none",color:"var(--accent)",textAlign:"right"}}>Forgot password?</button>}
 <button disabled={busy} className="pill-btn primary" style={{padding:13}}>{busy?"Please wait…":mode==="login"?"Sign in":"Create account"}</button>
 </form>
 <button disabled={busy} className="pill-btn" style={{width:"100%",marginTop:12,padding:12}} onClick={google}><Mail size={16}/> Continue with Google</button>
 <p style={{textAlign:"center",color:"var(--muted)",fontSize:13,marginTop:20}}>{mode==="login"?"New to HolsTube?":"Already have an account?"} <button onClick={()=>{setMode(mode==="login"?"register":"login");setError("");setNotice("");}} style={{border:0,background:"none",color:"var(--accent)",fontWeight:700}}>{mode==="login"?"Create account":"Sign in"}</button></p>
 <p style={{display:"flex",alignItems:"center",justifyContent:"center",gap:6,color:"var(--muted)",fontSize:11}}><ShieldCheck size={13}/> Secure authentication powered by Firebase</p>
 </section></main>;
}
const field:React.CSSProperties={width:"100%",padding:13,borderRadius:12,border:"1px solid var(--line)",background:"var(--surface)",color:"var(--text)",outline:"none"};
