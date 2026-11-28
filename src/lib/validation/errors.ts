import type { ZodError } from "zod";

export type FieldErrors = Record<string, string[]>;

export function toFieldErrors(error: ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.map(String).join(".") : "_form";
    errors[key] = [...(errors[key] ?? []), issue.message];
  }
  return errors;
}

export function firstErrorMessage(error: ZodError): string {
  return error.issues[0]?.message ?? "The submitted data is invalid.";
}

export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string; fieldErrors?: FieldErrors };

export function actionError(error: string, fieldErrors?: FieldErrors): ActionResult<never> {
  return { ok: false, error, fieldErrors };
}

export function actionSuccess<T>(data?: T, message?: string): ActionResult<T> {
  return { ok: true, data, message };
}
