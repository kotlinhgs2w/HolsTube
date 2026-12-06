import { NextResponse } from "next/server";
import { firebaseConfigured } from "@/lib/firebase/client";
export const runtime="nodejs";
export async function GET(){return NextResponse.json({app:"HolsTube",status:"ok",firebaseClientConfigured:firebaseConfigured});}
