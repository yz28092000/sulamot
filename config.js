/* הגדרות החיבור ל־Supabase: ממלאים את שתי השורות הראשונות
   (Supabase ← Project Settings ← API).
   המפתח anon הוא ציבורי בכוונה; האבטחה נאכפת ב־RLS (supabase/supabase-setup.sql).
   לעולם לא לשים כאן את מפתח service_role. */
window.SB_CFG = {
  url: "https://YOUR-PROJECT.supabase.co",
  anon: "YOUR-ANON-KEY",
  admin: "yz28092000@gmail.com"
};
