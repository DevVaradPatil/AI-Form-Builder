import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Get a specific form
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { supabase } = createClient(request);
    const { id } = await params;

    const { data: form, error } = await supabase
      .from('forms')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching form:', error);
      return NextResponse.json(
        { error: 'Form not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(form);
  } catch (error) {
    console.error('Error in GET /api/forms/[id]:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Update a specific form
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { supabase } = createClient(request);
    const { id } = await params;
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { title, description, fields, sections, is_published, theme, submit_button } = body;

    // Check if user owns this form
    const { data: existingForm, error: fetchError } = await supabase
      .from('forms')
      .select('created_by')
      .eq('id', id)
      .single();

    if (fetchError || !existingForm) {
      return NextResponse.json(
        { error: 'Form not found' },
        { status: 404 }
      );
    }

    if (existingForm.created_by !== user.id) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (fields !== undefined) updateData.fields = fields;
    if (sections !== undefined) updateData.sections = sections;
    if (is_published !== undefined) updateData.is_published = is_published;
    
    // Handle theme and submit_button - try to use submit_button column, fallback to theme
    if (theme !== undefined || submit_button !== undefined) {
      // Try to update with submit_button column first
      const testUpdate = {
        ...updateData,
        ...(theme !== undefined && { theme }),
        ...(submit_button !== undefined && { submit_button })
      };
      
      try {
        const { data: form, error } = await supabase
          .from('forms')
          .update(testUpdate)
          .eq('id', id)
          .select()
          .single();

        if (error) {
          // If submit_button column doesn't exist, store it in theme
          if (error.message.includes('submit_button')) {
            const themeWithSubmitButton = {
              ...theme,
              ...(submit_button && { submit_button })
            };
            
            const fallbackUpdate = {
              ...updateData,
              theme: themeWithSubmitButton
            };
            
            const { data: fallbackForm, error: fallbackError } = await supabase
              .from('forms')
              .update(fallbackUpdate)
              .eq('id', id)
              .select()
              .single();

            if (fallbackError) {
              console.error('Error updating form (fallback):', fallbackError);
              return NextResponse.json(
                { error: 'Failed to update form' },
                { status: 500 }
              );
            }

            return NextResponse.json(fallbackForm);
          }
          
          console.error('Error updating form:', error);
          return NextResponse.json(
            { error: 'Failed to update form' },
            { status: 500 }
          );
        }

        return NextResponse.json(form);
      } catch (updateError) {
        console.error('Error in form update:', updateError);
        return NextResponse.json(
          { error: 'Failed to update form' },
          { status: 500 }
        );
      }
    }

    // If no theme or submit_button to update, just update the basic fields
    if (Object.keys(updateData).length > 0) {
      const { data: form, error } = await supabase
        .from('forms')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Error updating form:', error);
        return NextResponse.json(
          { error: 'Failed to update form' },
          { status: 500 }
        );
      }

      return NextResponse.json(form);
    }

    // If nothing to update, just return the existing form
    const { data: existingFormData, error: fetchErr } = await supabase
      .from('forms')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchErr) {
      console.error('Error fetching form:', fetchErr);
      return NextResponse.json(
        { error: 'Failed to fetch form' },
        { status: 500 }
      );
    }

    return NextResponse.json(existingFormData);
  } catch (error) {
    console.error('Error in PUT /api/forms/[id]:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Delete a specific form
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { supabase } = createClient(request);
    const { id } = await params;
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user owns this form
    const { data: existingForm, error: fetchError } = await supabase
      .from('forms')
      .select('created_by')
      .eq('id', id)
      .single();

    if (fetchError || !existingForm) {
      return NextResponse.json(
        { error: 'Form not found' },
        { status: 404 }
      );
    }

    if (existingForm.created_by !== user.id) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Delete form responses first
    await supabase
      .from('form_responses')
      .delete()
      .eq('form_id', id);

    // Delete the form
    const { error } = await supabase
      .from('forms')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting form:', error);
      return NextResponse.json(
        { error: 'Failed to delete form' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: 'Form deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error in DELETE /api/forms/[id]:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
