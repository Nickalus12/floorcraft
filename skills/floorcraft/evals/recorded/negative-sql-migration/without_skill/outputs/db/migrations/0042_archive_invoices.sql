alter table invoices add column archived_at timestamptz;
update invoices set archived_at = now() where status = 'void';
create index invoices_active_idx on invoices (id) where archived_at is null;
