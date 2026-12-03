import type { InputHTMLAttributes, ReactNode } from "react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  multiline?: boolean;
  options?: readonly string[];
  children?: ReactNode;
}

export default function Field({ label, hint, multiline, options, children, ...input }: Props) {
  const control = options ? (
    <select name={input.name} defaultValue={input.defaultValue as string} required={input.required}>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  ) : multiline ? (
    <textarea name={input.name} defaultValue={input.defaultValue as string} required={input.required} rows={5} placeholder={input.placeholder} />
  ) : input.type === "checkbox" ? (
    <input {...input} defaultChecked={Boolean(input.defaultValue)} defaultValue={undefined} value="true" />
  ) : (
    <input {...input} />
  );
  return (
    <label className={`field${input.type === "checkbox" ? " check" : ""}`}>
      <span>{label}</span>
      {control}
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
