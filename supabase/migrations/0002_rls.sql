-- Row Level Security policies for YourSchoolHolidays.com.
-- Principle: parents never see other parents' private data; vendors never
-- edit another vendor's activities; only admins approve/moderate content;
-- client-side role checks are never trusted on their own.

create or replace function is_admin(uid uuid) returns boolean as $$
  select exists (select 1 from profiles where id = uid and role = 'admin');
$$ language sql stable security definer set search_path = public;

create or replace function is_vendor_member(vid uuid, uid uuid) returns boolean as $$
  select exists (select 1 from vendor_users where vendor_id = vid and user_id = uid)
      or exists (select 1 from vendors where id = vid and owner_user_id = uid);
$$ language sql stable security definer set search_path = public;

-- Vendors may only move activities between draft/pending. Only admins can
-- approve, reject or expire. Enforced server-side regardless of client role.
create or replace function enforce_activity_status() returns trigger as $$
begin
  if is_admin(auth.uid()) then
    return new;
  end if;
  if new.status not in ('draft', 'pending') then
    new.status := 'pending';
  end if;
  if tg_op = 'UPDATE' and old.status in ('approved', 'rejected', 'expired') and new.status <> old.status then
    new.status := old.status;
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger activities_enforce_status
  before insert or update on activities
  for each row execute function enforce_activity_status();

create or replace function enforce_vendor_status() returns trigger as $$
begin
  if is_admin(auth.uid()) then
    return new;
  end if;
  if tg_op = 'UPDATE' then
    new.status := old.status;
    new.verified := old.verified;
    new.plan := old.plan;
  else
    new.status := 'pending';
    new.verified := false;
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger vendors_enforce_status
  before insert or update on vendors
  for each row execute function enforce_vendor_status();

alter table profiles enable row level security;
alter table locations enable row level security;
alter table children enable row level security;
alter table parent_preferences enable row level security;
alter table vendors enable row level security;
alter table vendor_users enable row level security;
alter table categories enable row level security;
alter table activities enable row level security;
alter table activity_categories enable row level security;
alter table activity_images enable row level security;
alter table activity_dates enable row level security;
alter table saved_activities enable row level security;
alter table booking_clicks enable row level security;
alter table subscriptions enable row level security;
alter table payments enable row level security;
alter table reviews enable row level security;
alter table reports enable row level security;
alter table notifications enable row level security;
alter table audit_logs enable row level security;
alter table ai_recommendations enable row level security;
alter table analytics_events enable row level security;

-- profiles: strictly private to the owner (+ admin)
create policy "profiles_select_own_or_admin" on profiles for select
  using (id = auth.uid() or is_admin(auth.uid()));
create policy "profiles_update_own" on profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

-- locations: public lookup table
create policy "locations_public_read" on locations for select using (true);
create policy "locations_admin_write" on locations for all
  using (is_admin(auth.uid())) with check (is_admin(auth.uid()));

-- children: only the parent who owns them
create policy "children_owner_all" on children for all
  using (parent_id = auth.uid()) with check (parent_id = auth.uid());

-- parent_preferences: only the parent
create policy "prefs_owner_all" on parent_preferences for all
  using (parent_id = auth.uid()) with check (parent_id = auth.uid());

-- vendors: public sees approved vendors; owners/staff see their own always
create policy "vendors_public_read_approved" on vendors for select
  using (status = 'approved' or is_vendor_member(id, auth.uid()) or is_admin(auth.uid()));
create policy "vendors_owner_insert" on vendors for insert
  with check (owner_user_id = auth.uid());
create policy "vendors_owner_update" on vendors for update
  using (is_vendor_member(id, auth.uid()) or is_admin(auth.uid()));

-- vendor_users: members of the vendor can view; owner manages staff
create policy "vendor_users_member_read" on vendor_users for select
  using (is_vendor_member(vendor_id, auth.uid()) or is_admin(auth.uid()));
create policy "vendor_users_owner_write" on vendor_users for all
  using (
    exists (select 1 from vendors v where v.id = vendor_id and v.owner_user_id = auth.uid())
    or is_admin(auth.uid())
  );

-- categories: public lookup, admin-managed
create policy "categories_public_read" on categories for select using (true);
create policy "categories_admin_write" on categories for insert
  with check (is_admin(auth.uid()));
create policy "categories_admin_update" on categories for update
  using (is_admin(auth.uid()));
create policy "categories_admin_delete" on categories for delete
  using (is_admin(auth.uid()));

-- activities: public sees approved; vendor members manage their own; admin all
create policy "activities_public_read_approved" on activities for select
  using (status = 'approved' or is_vendor_member(vendor_id, auth.uid()) or is_admin(auth.uid()));
create policy "activities_vendor_insert" on activities for insert
  with check (is_vendor_member(vendor_id, auth.uid()));
create policy "activities_vendor_update" on activities for update
  using (is_vendor_member(vendor_id, auth.uid()) or is_admin(auth.uid()));
create policy "activities_vendor_delete" on activities for delete
  using (is_vendor_member(vendor_id, auth.uid()) or is_admin(auth.uid()));

-- activity_categories / activity_images / activity_dates follow the activity
create policy "activity_categories_read" on activity_categories for select
  using (exists (
    select 1 from activities a where a.id = activity_id
    and (a.status = 'approved' or is_vendor_member(a.vendor_id, auth.uid()) or is_admin(auth.uid()))
  ));
create policy "activity_categories_write" on activity_categories for all
  using (exists (
    select 1 from activities a where a.id = activity_id
    and (is_vendor_member(a.vendor_id, auth.uid()) or is_admin(auth.uid()))
  ));

create policy "activity_images_read" on activity_images for select
  using (exists (
    select 1 from activities a where a.id = activity_id
    and (a.status = 'approved' or is_vendor_member(a.vendor_id, auth.uid()) or is_admin(auth.uid()))
  ));
create policy "activity_images_write" on activity_images for all
  using (exists (
    select 1 from activities a where a.id = activity_id
    and (is_vendor_member(a.vendor_id, auth.uid()) or is_admin(auth.uid()))
  ));

create policy "activity_dates_read" on activity_dates for select
  using (exists (
    select 1 from activities a where a.id = activity_id
    and (a.status = 'approved' or is_vendor_member(a.vendor_id, auth.uid()) or is_admin(auth.uid()))
  ));
create policy "activity_dates_write" on activity_dates for all
  using (exists (
    select 1 from activities a where a.id = activity_id
    and (is_vendor_member(a.vendor_id, auth.uid()) or is_admin(auth.uid()))
  ));

-- saved_activities: only the owning parent
create policy "saved_owner_all" on saved_activities for all
  using (parent_id = auth.uid()) with check (parent_id = auth.uid());

-- booking_clicks: anyone can record a click; only the vendor + admin can read
create policy "booking_clicks_insert_any" on booking_clicks for insert with check (true);
create policy "booking_clicks_read_owner" on booking_clicks for select
  using (
    exists (select 1 from activities a where a.id = activity_id and is_vendor_member(a.vendor_id, auth.uid()))
    or is_admin(auth.uid())
  );

-- subscriptions / payments: vendor can read own; writes are admin/service only
create policy "subscriptions_vendor_read" on subscriptions for select
  using (is_vendor_member(vendor_id, auth.uid()) or is_admin(auth.uid()));
create policy "subscriptions_admin_write" on subscriptions for all
  using (is_admin(auth.uid()));
create policy "payments_vendor_read" on payments for select
  using (is_vendor_member(vendor_id, auth.uid()) or is_admin(auth.uid()));
create policy "payments_admin_write" on payments for all
  using (is_admin(auth.uid()));

-- reviews: public read; a parent can write/update/delete only their own review
create policy "reviews_public_read" on reviews for select using (true);
create policy "reviews_owner_write" on reviews for insert
  with check (parent_id = auth.uid());
create policy "reviews_owner_update" on reviews for update
  using (parent_id = auth.uid());
create policy "reviews_owner_delete" on reviews for delete
  using (parent_id = auth.uid() or is_admin(auth.uid()));

-- reports: anyone can file a report; only admin can read/resolve
create policy "reports_insert_any" on reports for insert with check (true);
create policy "reports_admin_read" on reports for select using (is_admin(auth.uid()));
create policy "reports_admin_update" on reports for update using (is_admin(auth.uid()));

-- notifications: user reads/marks their own; only admin/service creates
create policy "notifications_owner_read" on notifications for select
  using (user_id = auth.uid() or is_admin(auth.uid()));
create policy "notifications_owner_update" on notifications for update
  using (user_id = auth.uid());
create policy "notifications_admin_insert" on notifications for insert
  with check (is_admin(auth.uid()));

-- audit_logs: admin only
create policy "audit_logs_admin_all" on audit_logs for all using (is_admin(auth.uid()));

-- ai_recommendations: parent reads their own queries; admin reads all
create policy "ai_recs_owner_read" on ai_recommendations for select
  using (parent_id = auth.uid() or is_admin(auth.uid()));
create policy "ai_recs_owner_insert" on ai_recommendations for insert
  with check (parent_id = auth.uid() or parent_id is null);

-- analytics_events: anyone can emit; only admin can read
create policy "analytics_insert_any" on analytics_events for insert with check (true);
create policy "analytics_admin_read" on analytics_events for select using (is_admin(auth.uid()));
