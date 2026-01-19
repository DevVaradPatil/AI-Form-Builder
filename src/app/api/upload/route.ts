import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    const { supabase } = createClient(request);
    
    // Check if user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized - Please log in to upload files' },
        { status: 401 }
      );
    }

    // Parse form data
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const formId = formData.get('formId') as string;
    const fieldId = formData.get('fieldId') as string;
    const acceptedTypes = formData.get('acceptedTypes') as string || 'all';

    if (!file || !formId || !fieldId) {
      return NextResponse.json(
        { error: 'Missing required fields: file, formId, fieldId' },
        { status: 400 }
      );
    }

    // Validate file size
    const maxSize = acceptedTypes === 'images' ? 1024 * 1024 : 5 * 1024 * 1024; // 1MB for images, 5MB for others
    if (file.size > maxSize) {
      const maxSizeMB = maxSize / (1024 * 1024);
      return NextResponse.json(
        { error: `File size exceeds ${maxSizeMB}MB limit` },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes: Record<string, string[]> = {
      images: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/avif'],
      documents: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'application/rtf']
    };

    if (acceptedTypes !== 'all' && allowedTypes[acceptedTypes] && !allowedTypes[acceptedTypes].includes(file.type)) {
      return NextResponse.json(
        { error: `File type not allowed. Expected: ${allowedTypes[acceptedTypes].join(', ')}` },
        { status: 400 }
      );
    }

    // Generate unique filename
    const fileExtension = file.name.split('.').pop();
    const uniqueFileName = `${formId}/${fieldId}/${uuidv4()}.${fileExtension}`;

    // Convert File to ArrayBuffer for Supabase
    const arrayBuffer = await file.arrayBuffer();
    
    // Upload to Supabase Storage using server-side client
    const { data, error } = await supabase.storage
      .from('uploaded_files')
      .upload(uniqueFileName, arrayBuffer, {
        contentType: file.type,
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error('Storage upload error:', error);
      return NextResponse.json(
        { error: `Upload failed: ${error.message}` },
        { status: 500 }
      );
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('uploaded_files')
      .getPublicUrl(uniqueFileName);

    return NextResponse.json({
      url: publicUrl,
      fileName: file.name,
      size: file.size,
      type: file.type,
    });

  } catch (error) {
    console.error('File upload API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}