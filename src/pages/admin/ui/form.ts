const DATE_KEYS = new Set(["date", "endDate"]);

// The API parses booleans, numbers and lists out of multipart text, so blanks are dropped and dates go as ISO.
export function prepare(form: FormData, checkboxes: string[] = ["featured"]): FormData {
  const out = new FormData();
  for (const key of checkboxes) out.set(key, form.get(key) ? "true" : "false");
  for (const [key, value] of form) {
    if (checkboxes.includes(key)) continue;
    if (value instanceof File) {
      if (value.size) out.set(key, value);
    } else if (value.trim()) {
      out.set(key, DATE_KEYS.has(key) ? new Date(value).toISOString() : value.trim());
    }
  }
  return out;
}
