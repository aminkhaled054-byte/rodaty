-- إشعارات الواجب: اشتراكات Web Push لكل طفل
create table if not exists push_subscriptions (
  id text primary key,
  child_id text not null,
  nursery_id text,
  endpoint text not null unique,
  p256dh text,
  auth text,
  created_at timestamptz not null default now()
);
create index if not exists push_sub_child_idx on push_subscriptions(child_id);
