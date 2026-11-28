export const INSTAGRAM_SCOPES = [
  "instagram_basic",
  "instagram_content_publish",
  "instagram_manage_messages",
  "pages_show_list",
  "pages_read_engagement",
] as const;

export function evaluateInstagramPermissions(grantedScopes: string[]): {
  grantedPermissions: string[];
  missingPermissions: string[];
  allGranted: boolean;
} {
  const granted = new Set(grantedScopes);
  const missing: string[] = [];
  const grantedList: string[] = [];

  for (const scope of INSTAGRAM_SCOPES) {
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
