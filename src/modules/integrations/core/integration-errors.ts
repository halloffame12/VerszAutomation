export class IntegrationError extends Error {
  public readonly code: string;
  public readonly status: number;
  public readonly details?: unknown;

  constructor(message: string, code = "INTEGRATION_ERROR", status = 400, details?: unknown) {
    super(message);
    this.name = "IntegrationError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export class OAuthStateError extends IntegrationError {
  constructor(message = "Invalid or expired OAuth state parameter.") {
    super(message, "OAUTH_STATE_INVALID", 400);
    this.name = "OAuthStateError";
  }
}

export class TokenExchangeError extends IntegrationError {
  constructor(message = "Failed to exchange authorization code for access token.", details?: unknown) {
    super(message, "TOKEN_EXCHANGE_FAILED", 400, details);
    this.name = "TokenExchangeError";
  }
}

export class TokenExpiredError extends IntegrationError {
  constructor(message = "Platform access token has expired.") {
    super(message, "TOKEN_EXPIRED", 401);
    this.name = "TokenExpiredError";
  }
}

export class PermissionMissingError extends IntegrationError {
  constructor(permission: string) {
    super(`Missing required platform permission: ${permission}`, "PERMISSION_MISSING", 403);
    this.name = "PermissionMissingError";
  }
}

export class AccountNotFoundError extends IntegrationError {
  constructor(message = "No eligible professional or business account found.") {
    super(message, "ACCOUNT_NOT_FOUND", 404);
    this.name = "AccountNotFoundError";
  }
}

export class PlatformApiError extends IntegrationError {
  public readonly platformStatusCode?: number;
  public readonly fbTraceId?: string;

  constructor(
    message: string,
    platformStatusCode?: number,
    fbTraceId?: string,
    details?: unknown,
  ) {
    super(message, "PLATFORM_API_ERROR", 502, details);
    this.name = "PlatformApiError";
    this.platformStatusCode = platformStatusCode;
    this.fbTraceId = fbTraceId;
  }
}

export class WebhookVerificationError extends IntegrationError {
  constructor(message = "Webhook signature verification failed.") {
    super(message, "WEBHOOK_VERIFICATION_FAILED", 401);
    this.name = "WebhookVerificationError";
  }
}
