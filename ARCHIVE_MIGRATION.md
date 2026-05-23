# Archive Feature Database Migration

## Issue

The archive function is failing because the required database columns don't exist yet.

## Solution

Run this SQL in your Supabase SQL Editor:

```sql
-- Add archive functionality fields to production_entries table
ALTER TABLE production_entries
ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
ADD COLUMN IF NOT EXISTS is_deleted boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS original_date text;

-- Add index for faster queries on deleted entries
CREATE INDEX IF NOT EXISTS idx_production_entries_deleted
ON production_entries(user_id, is_deleted, deleted_at)
WHERE is_deleted = true;

-- Add index for faster queries on original_date for restore functionality
CREATE INDEX IF NOT EXISTS idx_production_entries_original_date
ON production_entries(user_id, original_date)
WHERE original_date IS NOT NULL;

-- Initialize existing records
UPDATE production_entries
SET is_deleted = false, deleted_at = null
WHERE is_deleted IS NULL;
```

## After Running the Migration

1. The archive function will work properly
2. Archived entries will persist after page refresh
3. You can switch between viewing active and archived entries
4. The archive state is stored in the database, not localStorage

## What This Adds

- `is_deleted`: Boolean flag to mark archived entries
- `deleted_at`: Timestamp when entry was archived
- `original_date`: For backup/restore functionality
- Proper indexes for fast queries
