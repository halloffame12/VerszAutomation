export const FACEBOOK_SCOPES = [
  "pages_show_list",
  "pages_manage_posts",
  "pages_read_engagement",
  "pages_messaging",
] as const;

export function evaluateFacebookPermissions(grantedScopes: string[]): {
  grantedPermissions: string[];
  missingPermissions: string[];
  allGranted: boolean;
} {
  const granted = new Set(grantedScopes);
  const missing: string[] = [];
  const grantedList: string[] = [];

  for (const scope of FACEBOOK_SCOPES) {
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
