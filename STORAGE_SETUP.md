# Supabase Storage Setup for File Uploads

This document contains the SQL policies and setup instructions for the file upload storage bucket.

## Storage Bucket Setup

### 1. Create the Storage Bucket

Go to your Supabase dashboard > Storage, then run this SQL in the SQL Editor:

```sql
-- Create the uploaded_files bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('uploaded_files', 'uploaded_files', true);
```

### 2. Storage Policies

Run these SQL commands to set up the Row Level Security policies for file uploads:

```sql
-- Enable RLS on storage.objects (should already be enabled)
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to upload files
CREATE POLICY "Allow authenticated users to upload files" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'uploaded_files' 
  AND auth.role() = 'authenticated'
);

-- Allow public read access to uploaded files
CREATE POLICY "Allow public read access to uploaded files" ON storage.objects
FOR SELECT USING (
  bucket_id = 'uploaded_files'
);

-- Allow users to delete their own files
CREATE POLICY "Allow users to delete their own files" ON storage.objects
FOR DELETE USING (
  bucket_id = 'uploaded_files' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to update their own files
CREATE POLICY "Allow users to update their own files" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'uploaded_files' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

### 3. Alternative Simple Policy (if the above doesn't work)

If you encounter issues with the complex policies above, you can use these simpler policies:

```sql
-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow authenticated users to upload files" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read access to uploaded files" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to delete their own files" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to update their own files" ON storage.objects;

-- Simple policy: Allow authenticated users to do everything in uploaded_files bucket
CREATE POLICY "Allow all operations for authenticated users" ON storage.objects
FOR ALL USING (
  bucket_id = 'uploaded_files' 
  AND auth.role() = 'authenticated'
);

-- Allow public read access
CREATE POLICY "Allow public read access" ON storage.objects
FOR SELECT USING (bucket_id = 'uploaded_files');
```

### 4. Verify Setup

After running the policies, verify they work by checking:

1. **Bucket exists**: Go to Storage in your Supabase dashboard
2. **Policies active**: Go to Authentication > Policies and check storage.objects
3. **Test upload**: Try uploading a file through your application

### 5. Troubleshooting

If you still get RLS errors:

1. **Check authentication**: Make sure user is logged in
2. **Check bucket name**: Ensure it's exactly 'uploaded_files'
3. **Check policies**: View current policies in Supabase dashboard
4. **Disable RLS temporarily**: For testing only:
   ```sql
   ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;
   ```
   Remember to re-enable it after testing:
   ```sql
   ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
   ```

## File Path Structure

Files are stored with this path structure:
```
uploaded_files/
  ├── {form_id}/
  │   ├── {field_id}/
  │   │   ├── {uuid}.{extension}
  │   │   └── {uuid}.{extension}
```

This structure allows for:
- Organization by form
- Organization by field within forms
- Unique file names to prevent conflicts
- Easy cleanup when forms are deleted