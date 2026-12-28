import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://sgjnpwiqnzshfedoqree.supabase.co";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_eu73nX8Yvxy8WGLVDQcpdg_bq9jhblP";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);