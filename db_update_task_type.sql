-- 1. Add the task_type column to the worker_tasks table
ALTER TABLE worker_tasks 
ADD COLUMN IF NOT EXISTS task_type TEXT DEFAULT NULL;

-- 2. Update the admin_insert_worker_task function to accept p_task_type
-- Note: This drops and recreates the function to update the signature.
CREATE OR REPLACE FUNCTION admin_insert_worker_task(
    p_title TEXT,
    p_description TEXT,
    p_assigned_to UUID,
    p_reward_amount NUMERIC,
    p_deadline TIMESTAMPTZ,
    p_status TEXT,
    p_materials JSONB,
    p_task_type TEXT DEFAULT NULL -- New parameter
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_task_id UUID;
BEGIN
    INSERT INTO worker_tasks (
        title,
        description,
        assigned_to,
        reward_amount,
        deadline,
        status,
        materials,
        task_type
    ) VALUES (
        p_title,
        p_description,
        p_assigned_to,
        p_reward_amount,
        p_deadline,
        p_status,
        p_materials,
        p_task_type
    )
    RETURNING id INTO v_task_id;

    RETURN v_task_id;
END;
$$;
