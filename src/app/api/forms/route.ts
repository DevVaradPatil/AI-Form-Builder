import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { Form } from '@/types/form';
import { v4 as uuidv4 } from 'uuid';

// Get all forms for the authenticated user
export async function GET(request: NextRequest) {
  try {
    const { supabase } = createClient(request);
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { data: forms, error } = await supabase
      .from('forms')
      .select(`
        *,
        form_responses(count)
      `)
      .eq('created_by', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching forms:', error);
      return NextResponse.json(
        { error: 'Failed to fetch forms' },
        { status: 500 }
      );
    }

    // Transform the data to include response count
    const formsWithCounts = forms?.map(form => ({
      ...form,
      response_count: form.form_responses?.[0]?.count || 0,
      form_responses: undefined // Remove the nested structure
    })) || [];

    return NextResponse.json(formsWithCounts);
  } catch (error) {
    console.error('Error in GET /api/forms:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Create a new form
export async function POST(request: NextRequest) {
  try {
    const { supabase } = createClient(request);
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { title, description, fields, sections } = body;

    if (!title || !description || !fields) {
      return NextResponse.json(
        { error: 'Title, description, and fields are required' },
        { status: 400 }
      );
    }

    // Add IDs to fields if they don't have them
    const fieldsWithIds = fields.map((field: any) => ({
      ...field,
      id: field.id || uuidv4(),
    }));

    // Add IDs to sections if they exist and don't have them
    const sectionsWithIds = sections?.map((section: any) => ({
      ...section,
      id: section.id || uuidv4(),
    })) || [];

    const formData = {
      title,
      description,
      fields: fieldsWithIds,
      sections: sectionsWithIds,
      created_by: user.id,
      is_published: false,
    };

    const { data: form, error } = await supabase
      .from('forms')
      .insert([formData])
      .select()
      .single();

    if (error) {
      console.error('Error creating form:', error);
      return NextResponse.json(
        { error: 'Failed to create form' },
        { status: 500 }
      );
    }

    return NextResponse.json(form, { status: 201 });
  } catch (error) {
    console.error('Error in POST /api/forms:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
