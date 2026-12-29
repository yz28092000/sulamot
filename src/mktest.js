// Builds supabase/_test.html from the site build, pointing at the mock backend. Run after build_sb.py.
const fs = require('fs');
fs.writeFileSync('supabase/_test.html', fs.readFileSync('supabase/sulamot-supabase.html', 'utf8')
  .replace('https://YOUR-PROJECT.supabase.co', 'https://t.supabase.co').replace('YOUR-ANON-KEY', 'a1')
  .replace(/ integrity="sha384-[^"]*"/, ''));
console.log('supabase/_test.html written');
/* the rules of the Edge function "learner", for the mock */
const core = fs.readFileSync('../supabase/functions/learner/core.js', 'utf8').replace(/export (const|function)/g, '$1');
fs.writeFileSync('supabase/mocksb.js', fs.readFileSync('supabase/mocksb.js', 'utf8').replace(/\/\*CORE\*\/[\s\S]*?\/\*END\*\//, () => '/*CORE*/window.__learnerCore = (function () {' + core + 'return { READ, WRITE, norm, nameFits, pick, clean, overlay }; })();/*END*/'));
