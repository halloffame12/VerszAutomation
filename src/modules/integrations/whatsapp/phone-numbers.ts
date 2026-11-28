import "server-only";
import { MetaGraphClient } from "../meta/client/graph-client";

export type WhatsAppPhoneNumber = {
  id: string;
  display_phone_number: string;
  verified_name?: string;
  quality_rating?: string;
  code_verification_status?: string;
  status?: string;
};

export class WhatsAppPhoneNumberService {
  static async listPhoneNumbers(
    client: MetaGraphClient,
    wabaId: string,
    accessToken: string,
  ): Promise<WhatsAppPhoneNumber[]> {
    const response = await client.request<{ data: WhatsAppPhoneNumber[] }>(
      `/${wabaId}/phone_numbers`,
      {
        params: {
          fields: "id,display_phone_number,verified_name,quality_rating,code_verification_status",
        },
        accessToken,
      },
    );

    return response.data || [];
  }
}
