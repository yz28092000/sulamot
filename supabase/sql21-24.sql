-- sql21: announcement start date
alter table public.announcements add column if not exists from_date date;
-- sql22: plans, subscriptions, my_subscription(), weekly mail preference, private backups bucket (see migration in the project)
-- sql23: server_keys (cron key, server-only), pg_cron + pg_net, daily job 'sulamot-daily-mailer' at 06:05 UTC calling the mailer function
-- sql24: grants for service_role and for the new tables
