import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://gfafffqxymjjsgklhyig.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdmYWZmZnF4eW1qanNna2xoeWlnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwNTk2NzksImV4cCI6MjExMTYzNTY3OX0.sDeX24HCcoVBopaUFRb-I2dm3oNl9zPAhlwy_l6TY58';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
export const configInfo = {
  url: SUPABASE_URL,
  projectRef: 'gfafffqxymjjsgklhyig',
  region: 'us-east-2'
};
