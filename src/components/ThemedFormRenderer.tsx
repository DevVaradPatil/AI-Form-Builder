"use client";

import { getThemeById } from "@/data/themes";
import FormRenderer from "./FormRenderer";
import { Form } from "@/types/form";

interface ThemedFormRendererProps {
  form: Form;
  onSubmit?: (data: Record<string, any>) => void;
  isSubmitting?: boolean;
  className?: string;
  isPreview?: boolean;
}

export default function ThemedFormRenderer({
  form,
  onSubmit,
  isSubmitting = false,
  className = "",
  isPreview = false,
}: ThemedFormRendererProps) {
  const theme = getThemeById(form.theme?.themeId || "default");

  return (
    <div
      className={`${className} ${isPreview ? 'min-h-screen h-full' : 'min-h-screen'} ${theme.colors.background} ${theme.colors.text.primary}`}
    >
      <div className={isPreview ? "p-4" : "p-8"}>
        <FormRenderer
          form={form}
          onSubmit={onSubmit || (() => {})}
          isSubmitting={isSubmitting}
          theme={theme}
          isPreview={isPreview}
        />
      </div>
    </div>
  );
}
