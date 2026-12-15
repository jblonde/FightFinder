/* ==================================
   FIGHTFINDER - SUPABASE
================================== */

const SUPABASE_URL =
    "https://hkyaaceecdrekqiofshc.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_F1zManO4bjJXkWIb5MLyhA_FO_dz--r";

// Crear cliente de Supabase
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("✅ Supabase inicializado correctamente");