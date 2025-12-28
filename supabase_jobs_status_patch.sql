-- Patch: extend job application statuses to include "accepted"
-- Run this in the Supabase SQL editor (or via the CLI) to update existing projects.

alter table public.job_applications
	drop constraint if exists job_applications_status_check;

alter table public.job_applications
	add constraint job_applications_status_check
	check (
		status in (
			'new',
			'reviewed',
			'interview_scheduled',
			'accepted',
			'declined',
			'rejected'
		)
	);
