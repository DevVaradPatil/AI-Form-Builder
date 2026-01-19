import { GoogleGenerativeAI } from '@google/generative-ai';
import { GeminiFormResponse } from '@/types/form';

if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY is not set in environment variables');
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const generateFormFromPrompt = async (prompt: string): Promise<GeminiFormResponse> => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const systemPrompt = `You are an AI form generator. Based on the user's request, return a structured JSON with form title, description, and a list of fields.

Each field should have:
- label (string): The question or field label
- type (string): One of: "text", "textarea", "email", "number", "multiple-choice", "dropdown", "checkbox", "rating", "date", "file-upload"
- options (array, optional): Only if type is "multiple-choice", "dropdown", or "checkbox"
- required (boolean): Whether the field is required
- placeholder (string, optional): Placeholder text for input fields
- description (string, optional): Additional context for the field
- section_id (string, optional): ID of the section this field belongs to (if using sections)
- fileConfig (object, optional): Only if type is "file-upload"
  - acceptedTypes (string): One of "all", "images", "documents"
  - maxFiles (number, optional): Maximum number of files (default: 1)

For file upload fields, use these guidelines:
- For profile pictures, ID photos, logos: use "images" type with maxFiles: 1
- For document submission (resume, certificates, forms): use "documents" type
- For mixed content or general file uploads: use "all" type
- For multiple files (portfolio, multiple documents): set maxFiles to appropriate number (2-5 typically)

For choice fields, use these guidelines:
- Use "multiple-choice" for radio buttons when only one option can be selected and all options should be visible
- Use "dropdown" for single selection when you have many options (5+ options) or want to save space
- Use "checkbox" when multiple options can be selected

For complex forms with many fields (10+ fields) or logically distinct groups, you can optionally include sections:
- sections (array, optional): Array of section objects
  - title (string): Section title
  - description (string, optional): Section description
  - order (number): Section order (0, 1, 2, etc.)

If you create sections, assign field's section_id to match the section order (e.g., "section_0", "section_1", etc.).

Return ONLY valid JSON without any markdown formatting or additional text.

Example format (simple form):
{
  "title": "Coffee Shop Feedback Survey",
  "description": "We value your feedback to improve our coffee and service.",
  "fields": [
    {
      "label": "How often do you visit coffee shops?",
      "type": "multiple-choice",
      "options": ["Daily", "Weekly", "Monthly", "Rarely"],
      "required": true
    },
    {
      "label": "Select your preferred coffee type",
      "type": "dropdown",
      "options": ["Espresso", "Americano", "Latte", "Cappuccino", "Macchiato", "Mocha", "Cold Brew", "Frappuccino", "Tea", "Other"],
      "required": false,
      "placeholder": "Choose your favorite..."
    },
    {
      "label": "Rate your overall experience",
      "type": "rating",
      "required": true,
      "description": "Rate from 1 to 5 stars"
    },
    {
      "label": "Upload a photo of your favorite drink",
      "type": "file-upload",
      "required": false,
      "fileConfig": {
        "acceptedTypes": "images",
        "maxFiles": 1
      }
    }
  ]
}
      "description": "Rate from 1 to 5 stars"
    }
  ]
}

Example format (complex form with sections):
{
  "title": "Employee Onboarding Form",
  "description": "Complete your onboarding process with this multi-step form.",
  "sections": [
    {
      "title": "Personal Information",
      "description": "Basic details about you",
      "order": 0
    },
    {
      "title": "Documents & Files",
      "description": "Upload required documents",
      "order": 1
    }
  ],
  "fields": [
    {
      "label": "Full Name",
      "type": "text",
      "required": true,
      "section_id": "section_0"
    },
    {
      "label": "Profile Photo",
      "type": "file-upload",
      "required": false,
      "section_id": "section_0",
      "fileConfig": {
        "acceptedTypes": "images",
        "maxFiles": 1
      }
    },
    {
      "label": "Upload Resume and Cover Letter",
      "type": "file-upload",
      "required": true,
      "section_id": "section_1",
      "description": "Please upload your resume and cover letter",
      "fileConfig": {
        "acceptedTypes": "documents",
        "maxFiles": 2
      }
    }
  ]
}
      "type": "textarea",
      "required": false,
      "placeholder": "Share any additional feedback"
    }
  ]
}

User request: "${prompt}"`;

    const result = await model.generateContent(systemPrompt);
    const response = await result.response;
    const text = response.text();

    // Clean up the response to ensure it's valid JSON
    const cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    try {
      const parsedResponse = JSON.parse(cleanedText) as GeminiFormResponse;
      
      // Validate the response structure
      if (!parsedResponse.title || !parsedResponse.description || !Array.isArray(parsedResponse.fields)) {
        throw new Error('Invalid response structure from Gemini');
      }

      return parsedResponse;
    } catch (parseError) {
      console.error('Failed to parse Gemini response:', cleanedText);
      throw new Error('Failed to parse AI response. Please try again.');
    }
  } catch (error) {
    console.error('Error generating form with Gemini:', error);
    throw new Error('Failed to generate form. Please try again.');
  }
};

export const summarizeFormResponses = async (responses: any[], formTitle: string): Promise<string> => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `You are an AI assistant that analyzes form responses and provides insights.

Form Title: "${formTitle}"

Responses: ${JSON.stringify(responses, null, 2)}

Please provide a comprehensive summary of these form responses including:
1. Key insights and trends
2. Most common responses
3. Notable patterns or outliers
4. Actionable recommendations based on the data

Keep the summary concise but informative, around 200-300 words.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error summarizing responses with Gemini:', error);
    throw new Error('Failed to generate summary. Please try again.');
  }
};
