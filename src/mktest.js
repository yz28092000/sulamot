// Builds supabase/_test.html from the site build, pointing at the mock backend. Run after build_sb.py.
const fs = require('fs');
fs.writeFileSync('supabase/_test.html', fs.readFileSync('supabase/sulamot-supabase.html', 'utf8')
  .replace('https://YOUR-PROJECT.supabase.co', 'https://t.supabase.co').replace('YOUR-ANON-KEY', 'a1')
  .replace(/ integrity="sha384-[^"]*"/, ''));
console.log('supabase/_test.html written');
