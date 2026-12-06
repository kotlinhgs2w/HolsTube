import { NextRequest, NextResponse } from "next/server";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

function firebaseAdminApp(){
  if(getApps().length) return getApps()[0];
  const projectId=process.env.FIREBASE_PROJECT_ID;
  const clientEmail=process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey=process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g,"\n");
  if(!projectId||!clientEmail||!privateKey) throw new Error("Firebase Admin credentials are not configured on the hosting site.");
  return initializeApp({credential:cert({projectId,clientEmail,privateKey})});
}

export async function POST(req:NextRequest){
  try{
    const token=req.headers.get("authorization")?.replace(/^Bearer\s+/i,"");
    if(!token) return NextResponse.json({error:"Sign in before uploading."},{status:401});
    const decoded=await getAuth(firebaseAdminApp()).verifyIdToken(token);
    const body=await req.json();
    const fileName=String(body.fileName||"video");
    const contentType=String(body.contentType||"");
    const size=Number(body.size||0);
    if(!["video/mp4","video/webm"].includes(contentType)) return NextResponse.json({error:"Only MP4 and WebM videos are supported."},{status:400});
    if(!Number.isFinite(size)||size<=0||size>50*1024*1024) return NextResponse.json({error:"The free upload limit is 50 MB per video."},{status:413});
    const supabaseUrl=process.env.SUPABASE_URL;
    const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
    if(!supabaseUrl||!serviceKey) throw new Error("Supabase server credentials are not configured on the hosting site.");
    const admin=createClient(supabaseUrl,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
    const safeName=fileName.normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g,"_").slice(-90)||"video";
    const path=decoded.uid+"/"+Date.now()+"-"+crypto.randomUUID()+"-"+safeName;
    const {data,error}=await admin.storage.from("holstube-videos").createSignedUploadUrl(path);
    if(error) throw error;
    return NextResponse.json({path:data.path,token:data.token});
  }catch(error){
    const message=error instanceof Error?error.message:"Could not prepare upload.";
    const status=message.includes("credentials are not configured")?503:401;
    return NextResponse.json({error:status===503?message:"Upload authorization failed."},{status});
  }
}
