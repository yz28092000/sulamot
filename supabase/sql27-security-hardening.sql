-- sql27: security hardening (applied 2026-12-06)
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('revoke truncate, trigger, references on public.%I from anon, authenticated', t);
  end loop;
end $$;
revoke all on public.server_keys, public.ai_calls, public.tts_cache, public.tts_queue from anon, authenticated;
revoke all on public.subscriptions from anon;
revoke insert, update, delete on public.plans from anon;
grant update (weekly_mail) on public.profiles to authenticated;
