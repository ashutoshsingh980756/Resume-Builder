import type { TemplateId } from "./catalog";
import ClassicTemplate from "@/features/resume/components/templates/ClassicTemplate";
import ModernTemplate from "@/features/resume/components/templates/ModernTemplate";
import CreativeTemplate from "@/features/resume/components/templates/CreativeTemplate";

// map templateId → component
export const templateRegistry = {
  classic: ClassicTemplate,
  modern: ModernTemplate,
  creative: CreativeTemplate,
} satisfies Record<TemplateId, typeof ClassicTemplate>;
