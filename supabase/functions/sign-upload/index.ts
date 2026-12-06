import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createRemoteJWKSet, jwtVerify } from "https://deno.land/x/jose@v5.9.6/index.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return Response.json({ error: "Method not allowed." }, { status: 405, headers: corsHeaders });

  try {
    const projectId = Deno.env.get("FIREBASE_PROJECT_ID");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!projectId || !supabaseUrl || !serviceKey) {
      return Response.json({ error: "Backend secrets are not configured." }, { status: 503, headers: corsHeaders });
    }

    const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    if (!token) return Response.json({ error: "Sign in before uploading." }, { status: 401, headers: corsHeaders });

    const jwks = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));
    const { payload } = await jwtVerify(token, jwks, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
    });
    if (!payload.sub) return Response.json({ error: "Invalid account token." }, { status: 401, headers: corsHeaders });

    const body = await req.json();
    const contentType = String(body.contentType || "");
    const size = Number(body.size || 0);
    const fileName = String(body.fileName || "video");
    if (!["video/mp4", "video/webm"].includes(contentType)) {
      return Response.json({ error: "Only MP4 and WebM videos are supported." }, { status: 400, headers: corsHeaders });
    }
    if (!Number.isFinite(size) || size <= 0 || size > 50 * 1024 * 1024) {
      return Response.json({ error: "The upload limit is 50 MB per video." }, { status: 413, headers: corsHeaders });
    }

    const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const safeName = fileName.normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g, "_").slice(-90) || "video";
    const path = `${payload.sub}/${Date.now()}-${crypto.randomUUID()}-${safeName}`;
    const { data, error } = await admin.storage.from("holstube-videos").createSignedUploadUrl(path);
    if (error) throw error;
    return Response.json({ path: data.path, token: data.token }, { headers: corsHeaders });
  } catch (error) {
    console.error("sign-upload failed", error);
    return Response.json({ error: "Upload authorization failed. Check your sign-in and backend setup." }, { status: 401, headers: corsHeaders });
  }
});
