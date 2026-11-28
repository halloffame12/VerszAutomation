import "server-only";
import { MetaGraphClient } from "../meta/client/graph-client";

export type WhatsAppMessageTemplate = {
  id: string;
  name: string;
  language: string;
  status: "APPROVED" | "PENDING" | "REJECTED" | "PAUSED" | "DISABLED";
  category: "MARKETING" | "UTILITY" | "AUTHENTICATION";
  components?: Array<{
    type: "HEADER" | "BODY" | "FOOTER" | "BUTTONS";
    format?: string;
    text?: string;
  }>;
};

export class WhatsAppTemplateService {
  static async fetchTemplates(
    client: MetaGraphClient,
    wabaId: string,
    accessToken: string,
  ): Promise<WhatsAppMessageTemplate[]> {
    const response = await client.request<{
      data: WhatsAppMessageTemplate[];
    }>(`/${wabaId}/message_templates`, {
      params: {
        fields: "id,name,language,status,category,components",
        limit: 100,
      },
      accessToken,
    });

    return response.data || [];
  }
}
