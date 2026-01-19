import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Submit a form response
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { supabase } = createClient(request);
    const { id: formId } = await params;

    // Get the form to verify it exists and is published
    const { data: form, error: formError } = await supabase
      .from('forms')
      .select('id, is_published')
      .eq('id', formId)
      .single();

    if (formError || !form) {
      return NextResponse.json(
        { error: 'Form not found' },
        { status: 404 }
      );
    }

    if (!form.is_published) {
      return NextResponse.json(
        { error: 'Form is not published' },
        { status: 400 }
      );
    }

    const { responses } = await request.json();

    if (!responses || typeof responses !== 'object') {
      return NextResponse.json(
        { error: 'Responses are required' },
        { status: 400 }
      );
    }

    // Get client IP address
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0] : request.headers.get('x-real-ip') || 'unknown';

    const responseData = {
      form_id: formId,
      responses,
      ip_address: ip,
    };

    const { data: response, error } = await supabase
      .from('form_responses')
      .insert([responseData])
      .select()
      .single();

    if (error) {
      console.error('Error creating form response:', error);
      return NextResponse.json(
        { error: 'Failed to submit form response' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: 'Form response submitted successfully', id: response.id },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error in POST /api/forms/[id]/responses:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Get form responses (for form owner only)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { supabase } = createClient(request);
    const { id: formId } = await params;
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user owns this form
    const { data: form, error: formError } = await supabase
      .from('forms')
      .select('created_by')
      .eq('id', formId)
      .single();

    if (formError || !form) {
      return NextResponse.json(
        { error: 'Form not found' },
        { status: 404 }
      );
    }

    if (form.created_by !== user.id) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    const { data: responses, error } = await supabase
      .from('form_responses')
      .select('*')
      .eq('form_id', formId)
      .order('submitted_at', { ascending: false });

    if (error) {
      console.error('Error fetching form responses:', error);
      return NextResponse.json(
        { error: 'Failed to fetch form responses' },
        { status: 500 }
      );
    }

    return NextResponse.json(responses);
  } catch (error) {
    console.error('Error in GET /api/forms/[id]/responses:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
