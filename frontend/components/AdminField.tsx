"use client";

import { useState } from "react";
import { adminContent } from "@/api/client";
import type { FieldConfig, FormValues } from "@/lib/admin/resources";

type AdminFieldProps = {
  field: FieldConfig;
  values: FormValues;
  error?: string;
  onChange: (changes: FormValues) => void;
};

const text = (v: string | boolean | undefined) => (typeof v === "string" ? v : "");

/** Adds two hours to a "YYYY-MM-DDTHH:mm" value (a sensible default end time). */
function plusTwoHours(local: string): string {
  return new Date(Date.parse(`${local}:00Z`) + 2 * 3_600_000).toISOString().slice(0, 16);
}

export default function AdminField({ field, values, error, onChange }: AdminFieldProps) {
  const id = `field-${field.name}`;
  const hintId = field.hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const common = {
    id,
    "aria-describedby": describedBy,
    "aria-invalid": error ? true : undefined,
  };

  let control;
  switch (field.type) {
    case "textarea":
      control = (
        <textarea
          {...common}
          className="admin-field__input admin-field__input--area"
          rows={5}
          value={text(values[field.name])}
          onChange={(e) => onChange({ [field.name]: e.target.value })}
        />
      );
      break;
    case "select":
      control = (
        <select
          {...common}
          className="admin-field__input"
          value={text(values[field.name])}
          onChange={(e) => onChange({ [field.name]: e.target.value })}
        >
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
      break;
    case "checkbox":
      return (
        <div className="admin-field admin-field--check">
          <input
            {...common}
            className="admin-field__check"
            type="checkbox"
            checked={values[field.name] === true}
            onChange={(e) => onChange({ [field.name]: e.target.checked })}
          />
          <label className="admin-field__label" htmlFor={id}>
            {field.label}
          </label>
        </div>
      );
    case "image": {
      const imageUrl = text(values.imageUrl);
      control = (
        <div className="admin-upload">
          {imageUrl && <img className="admin-upload__preview" src={imageUrl} alt="" />}
          <input
            {...common}
            className="admin-field__file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              if (file.size > 10 * 1024 * 1024) {
                setUploadError("That photo is over 10 MB. Try a smaller copy.");
                return;
              }
              setUploading(true);
              setUploadError("");
              try {
                const uploaded = await adminContent.uploadImage(file, field.folder);
                onChange({ imageUrl: uploaded.imageUrl, imagePublicId: uploaded.imagePublicId });
              } catch (err) {
                setUploadError((err as Error).message);
              } finally {
                setUploading(false);
              }
            }}
          />
          <p className="admin__muted admin__small" role="status">
            {uploading ? "Uploading…" : imageUrl ? "Choose another file to replace it." : ""}
          </p>
          {uploadError && <p className="admin__error">{uploadError}</p>}
        </div>
      );
      break;
    }
    case "eventTimes": {
      const allDay = values.allDay === true;
      const start = text(values.start);
      const end = text(values.end);
      return (
        <fieldset className="admin-field admin-times" aria-describedby={errorId}>
          <legend className="admin-field__label">{field.label}</legend>
          <div className="admin-field--check">
            <input
              id="field-allDay"
              className="admin-field__check"
              type="checkbox"
              checked={allDay}
              onChange={(e) => {
                const toAllDay = e.target.checked;
                const convert = (v: string) =>
                  !v ? "" : toAllDay ? v.slice(0, 10) : `${v.slice(0, 10)}T09:00`;
                onChange({ allDay: toAllDay, start: convert(start), end: convert(end) });
              }}
            />
            <label className="admin-field__label" htmlFor="field-allDay">
              All-day event
            </label>
          </div>
          <div className="admin-times__row">
            <div className="admin-field">
              <label className="admin-field__label" htmlFor="field-start">
                Starts
              </label>
              <input
                id="field-start"
                className="admin-field__input"
                type={allDay ? "date" : "datetime-local"}
                value={start}
                aria-invalid={error ? true : undefined}
                onChange={(e) => {
                  const next = e.target.value;
                  onChange(
                    end || !next
                      ? { start: next }
                      : { start: next, end: allDay ? next : plusTwoHours(next) },
                  );
                }}
              />
            </div>
            <div className="admin-field">
              <label className="admin-field__label" htmlFor="field-end">
                Ends
              </label>
              <input
                id="field-end"
                className="admin-field__input"
                type={allDay ? "date" : "datetime-local"}
                value={end}
                min={start || undefined}
                aria-invalid={error ? true : undefined}
                onChange={(e) => onChange({ end: e.target.value })}
              />
            </div>
          </div>
          {error && (
            <p className="admin__error" id={errorId}>
              {error}
            </p>
          )}
        </fieldset>
      );
    }
    default:
      control = (
        <input
          {...common}
          className="admin-field__input"
          type={field.type === "url" ? "url" : field.type === "date" ? "date" : "text"}
          inputMode={field.type === "url" ? "url" : undefined}
          value={text(values[field.name])}
          onChange={(e) => onChange({ [field.name]: e.target.value })}
        />
      );
  }

  return (
    <div className="admin-field">
      <label className="admin-field__label" htmlFor={id}>
        {field.label}
        {!field.required && <span className="admin-field__optional"> (optional)</span>}
      </label>
      {control}
      {field.hint && (
        <p className="admin-field__hint" id={hintId}>
          {field.hint}
        </p>
      )}
      {error && (
        <p className="admin__error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}
