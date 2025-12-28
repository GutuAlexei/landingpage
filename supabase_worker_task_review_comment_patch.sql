-- Patch: require admin review comments on denials
-- Adds the review_comment column used to share feedback with workers.

alter table public.worker_tasks
    add column if not exists review_comment text;
