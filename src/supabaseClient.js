
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://uudxdmcooqghsmvtrviv.supabase.co";

const supabaseKey = "sb_publishable_bBO8iXG6SSwA4MXkrRd3XA_Z7aeFAX4";

export const supabase = createClient(supabaseUrl, supabaseKey);
