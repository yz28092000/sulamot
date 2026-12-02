# סולמאות

תוכנה ללימוד קריאה וכתיבה בעברית, עם חשבונות משתמשים (Supabase), לוח ניהול, הודעות בין המנהל למורים, הזמנות עם נוסח מוכן, והקלטת קריאה בקול (כרום).

## מבנה
- `index.html` – התוכנה (קובץ אחד)
- `config.js` – פרטי החיבור ל־Supabase
- `supabase/supabase-setup.sql` – טבלאות והרשאות (RLS)

## התקנה
1. **Supabase:** SQL Editor ← מדביקים את `supabase/supabase-setup.sql` ← Run. אפשר ורצוי להריץ שוב אחרי כל עדכון של הקובץ; הנתונים נשמרים.
2. **Authentication ← Providers ← Email:** משאירים **Confirm email** דלוק.
3. **config.js:** ממלאים `url` ו־`anon` מ־Project Settings ← API.
4. **GitHub Pages:** Settings ← Pages ← Source: **GitHub Actions**. כל push ל־`main` מפרסם אוטומטית.
5. **Authentication ← URL Configuration:** מגדירים את כתובת האתר (`https://<user>.github.io/<repo>/`) ב־Site URL וב־Redirect URLs.
6. נרשמים עם מייל המנהל, מאשרים, ונכנסים – "לוח ניהול" יופיע.

## הערות
- מייל המנהל מוגדר ב־`config.js` וב־`is_admin()` בקובץ ה־SQL; לשנות בשניהם.
- אל תעלו מפתח `service_role` לגיט.
