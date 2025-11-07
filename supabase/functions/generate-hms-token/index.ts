import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { create, getNumericDate } from "https://deno.land/x/djwt@v2.8/mod.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Validation schema for HMS token request
const hmsTokenRequestSchema = z.object({
  userName: z.string()
    .trim()
    .min(1, 'User name is required')
    .max(100, 'User name must be less than 100 characters')
    .regex(/^[a-zA-Z0-9\s\-_.@]+$/, 'User name contains invalid characters'),
  role: z.enum(['instructor', 'student'], {
    errorMap: () => ({ message: 'Role must be either "instructor" or "student"' })
  }).optional()
});

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const HMS_APP_ACCESS_KEY = Deno.env.get('HMS_APP_ACCESS_KEY');
    const HMS_APP_SECRET = Deno.env.get('HMS_APP_SECRET');
    const HMS_ROOM_ID = Deno.env.get('HMS_ROOM_ID');

    if (!HMS_APP_ACCESS_KEY || !HMS_APP_SECRET || !HMS_ROOM_ID) {
      throw new Error('100ms credentials not configured. Please set HMS_APP_ACCESS_KEY, HMS_APP_SECRET, and HMS_ROOM_ID');
    }

    // Parse and validate request body
    const body = await req.json();
    const validationResult = hmsTokenRequestSchema.safeParse(body);

    if (!validationResult.success) {
      const errors = validationResult.error.errors.map(err => ({
        field: err.path.join('.'),
        message: err.message
      }));
      console.error('Validation failed:', errors);
      return new Response(
        JSON.stringify({ error: 'Validation failed', details: errors }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { userName, role } = validationResult.data;

    console.log('Generating JWT token for:', { userName, role, roomId: HMS_ROOM_ID });

    // Generate JWT auth token using 100ms credentials
    const payload = {
      access_key: HMS_APP_ACCESS_KEY,
      room_id: HMS_ROOM_ID,
      user_id: userName,
      role: role || 'student',
      type: 'app',
      version: 2,
      iat: getNumericDate(0),
      nbf: getNumericDate(0),
      exp: getNumericDate(60 * 60 * 24), // 24 hours
      jti: crypto.randomUUID(),
    };

    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(HMS_APP_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );

    const token = await create({ alg: "HS256", typ: "JWT" }, payload, key);
    
    console.log('Token generated successfully');

    return new Response(
      JSON.stringify({ token }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in generate-hms-token function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
