-- Add RLS policies to the 'uploads' storage bucket
-- This controls who can upload, update, and delete files

-- Policy: Instructors can upload lesson images
CREATE POLICY "Instructors can upload lesson images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'uploads' 
  AND (storage.foldername(name))[1] = 'lesson-images'
  AND (SELECT has_role(auth.uid(), 'instructor'::app_role))
);

-- Policy: Instructors can update lesson images
CREATE POLICY "Instructors can update lesson images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'uploads' 
  AND (storage.foldername(name))[1] = 'lesson-images'
  AND (SELECT has_role(auth.uid(), 'instructor'::app_role))
);

-- Policy: Instructors can delete lesson images
CREATE POLICY "Instructors can delete lesson images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'uploads' 
  AND (storage.foldername(name))[1] = 'lesson-images'
  AND (SELECT has_role(auth.uid(), 'instructor'::app_role))
);

-- Policy: Users can upload to their own folder (for avatars)
CREATE POLICY "Users can upload to own folder"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'uploads' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Users can update their own files
CREATE POLICY "Users can update own files"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'uploads' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Users can delete their own files
CREATE POLICY "Users can delete own files"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'uploads' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Everyone can view files (bucket is public for read access)
CREATE POLICY "Public read access for uploads bucket"
ON storage.objects
FOR SELECT
USING (bucket_id = 'uploads');