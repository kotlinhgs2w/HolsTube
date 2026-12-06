import { NextResponse } from "next/server";
export const runtime="nodejs";
export async function GET(){return NextResponse.json({app:"HolsTube",status:"ok",firebaseClientConfigured:Boolean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY&&process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID)});}
