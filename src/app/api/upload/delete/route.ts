import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function DELETE(request: NextRequest) {
  try {
    const { supabase } = createClient(request);
    
    // Check if user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized - Please log in to delete files' },
        { status: 401 }
      );
    }

    // Get file URL from request
    const { fileUrl } = await request.json();
    
    if (!fileUrl) {
      return NextResponse.json(
        { error: 'File URL is required' },
        { status: 400 }
      );
    }

    // Extract file path from URL
    const urlParts = fileUrl.split('/uploaded_files/');
    if (urlParts.length !== 2) {
      return NextResponse.json(
        { error: 'Invalid file URL format' },
        { status: 400 }
      );
    }
    
    const filePath = urlParts[1];
    
    // Delete from Supabase Storage
    const { error } = await supabase.storage
      .from('uploaded_files')
      .remove([filePath]);
    
    if (error) {
      console.error('Storage delete error:', error);
      return NextResponse.json(
        { error: `Delete failed: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('File delete API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}