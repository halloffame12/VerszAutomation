export const WHATSAPP_SCOPES = [
  "whatsapp_business_messaging",
  "whatsapp_business_management",
] as const;

export function evaluateWhatsAppPermissions(grantedScopes: string[]): {
  grantedPermissions: string[];
  missingPermissions: string[];
  allGranted: boolean;
} {
  const granted = new Set(grantedScopes);
  const missing: string[] = [];
  const grantedList: string[] = [];

  for (const scope of WHATSAPP_SCOPES) {
    if (granted.has(scope)) {
      grantedList.push(scope);
    } else {
      missing.push(scope);
    }
  }

  return {
    grantedPermissions: grantedList,
    missingPermissions: missing,
    allGranted: missing.length === 0,
  };
}
