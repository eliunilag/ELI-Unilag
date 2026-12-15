import { IsIn, IsOptional } from "class-validator";

export const CONTENT_STATUSES = ["draft", "published"] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

/** Only http(s) links with a protocol, so a typo can't become a broken or unsafe link. */
export const URL_OPTIONS = { require_protocol: true, protocols: ["http", "https"] };

export class StatusField {
  @IsOptional()
  @IsIn(CONTENT_STATUSES)
  status?: ContentStatus;
}

/** Turns optional text inputs into null when left blank, so "" isn't stored. */
export function blankToNull(value: string | null | undefined): string | null | undefined {
  if (value === undefined) return undefined;
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

/** Timestamps for a status change: publishing stamps publishedAt; unpublishing clears it. */
export function statusStamp(status: ContentStatus | undefined, previous?: ContentStatus) {
  if (status === undefined || status === previous) return {};
  return { status, publishedAt: status === "published" ? new Date() : null };
}
