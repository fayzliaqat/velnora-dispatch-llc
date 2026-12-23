begin;
create schema if not exists inbox;
revoke all on schema inbox from public;
set local search_path=inbox;
create table if not exists admins(id uuid primary key default gen_random_uuid(),email text unique not null,password text not null,factor text not null,last_step bigint default 0,created timestamptz default now());
create table if not exists sessions(token text primary key,owner uuid references admins on delete cascade not null,expires timestamptz not null);
create table if not exists leads(id uuid primary key,created timestamptz default now(),kind text not null check(kind in ('contact','carrier')),name text not null,email text not null,phone text not null,details jsonb not null,status text not null default 'New' check(status in ('New','Contacted','Qualified','Follow-up','Onboarded','Closed')),follow date);
create index if not exists queue on leads(status,created desc);
create index if not exists upcoming on leads(follow);
create table if not exists audit(id uuid primary key default gen_random_uuid(),owner uuid references admins on delete set null,lead uuid references leads on delete set null,event text not null,created timestamptz default now());
create index if not exists history on audit(lead,created);
create table if not exists notes(id uuid primary key default gen_random_uuid(),owner uuid references admins on delete set null,lead uuid references leads on delete cascade,body text not null,created timestamptz default now());
create table if not exists mail(id uuid primary key default gen_random_uuid(),lead uuid references leads on delete cascade,target text check(target in ('owner','receipt')),state text default 'pending',attempts int default 0,due timestamptz default now(),unique(lead,target));
create table if not exists limits(bucket text primary key,hits int default 1,expires timestamptz not null);
create table if not exists metrics(day date default current_date,event text,total bigint default 1,primary key(day,event));
do $$
declare t text;
begin
foreach t in array array['admins','sessions','leads','audit','notes','mail','limits','metrics'] loop
execute format('alter table inbox.%I enable row level security',t);
execute format('drop policy if exists server on inbox.%I',t);
execute format('create policy server on inbox.%I to dispatch using(true) with check(true)',t);
end loop;
end $$;
grant usage on schema inbox to dispatch;
grant select,insert,update on leads,mail,metrics to dispatch;
grant select,insert on audit,notes to dispatch;
grant select,insert,delete on sessions to dispatch;
grant select,insert,update,delete on limits to dispatch;
grant select,update(last_step) on admins to dispatch;
commit;
