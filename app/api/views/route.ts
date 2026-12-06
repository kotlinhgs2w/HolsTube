import { NextRequest, NextResponse } from "next/server";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

export const runtime = "nodejs";
function adminApp(){
 if(getApps().length)return getApps()[0];
 const projectId=process.env.FIREBASE_PROJECT_ID;
 const clientEmail=process.env.FIREBASE_CLIENT_EMAIL;
 const privateKey=process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g,"\n");
 if(!projectId||!clientEmail||!privateKey)throw new Error("Firebase Admin credentials are not configured.");
 return initializeApp({credential:cert({projectId,clientEmail,privateKey})});
}
export async function POST(req:NextRequest){
 try{
  const token=req.headers.get("authorization")?.replace(/^Bearer\s+/i,"");
  if(!token)return NextResponse.json({error:"Authentication required."},{status:401});
  const app=adminApp();const decoded=await getAuth(app).verifyIdToken(token);
  const body=await req.json();const videoId=String(body.videoId||"");
  if(!/^[A-Za-z0-9_-]{8,150}$/.test(videoId))return NextResponse.json({error:"Invalid video ID."},{status:400});
  const db=getFirestore(app);const videoRef=db.collection("videos").doc(videoId);
  const viewRef=db.collection("viewEvents").doc(videoId+"_"+decoded.uid);
  const result=await db.runTransaction(async tx=>{
   const [video,event]=await Promise.all([tx.get(videoRef),tx.get(viewRef)]);
   if(!video.exists||video.data()?.visibility!=="public")return "unavailable";
   if(event.exists)return "already-counted";
   tx.create(viewRef,{videoId,userId:decoded.uid,createdAt:FieldValue.serverTimestamp()});
   tx.update(videoRef,{viewCount:FieldValue.increment(1)});
   return "counted";
  });
  if(result==="unavailable")return NextResponse.json({error:"Video not found."},{status:404});
  return NextResponse.json({ok:true,counted:result==="counted"});
 }catch(error){
  const message=error instanceof Error?error.message:"View could not be recorded.";
  const status=message.includes("Firebase Admin credentials")?503:401;
  return NextResponse.json({error:status===503?message:"Invalid authentication token."},{status});
 }
}
