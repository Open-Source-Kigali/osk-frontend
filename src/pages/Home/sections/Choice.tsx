import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

interface Option<T extends string> {
  id: T;
  label: string;
}

interface Props<T extends string> {
  value: T;
  options: readonly Option<T>[];
  label: string;
  onChange: (next: T) => void;
}

export default function Choice<T extends string>({ value, options, label, onChange }: Props<T>) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLSpanElement>(null);
  const listId = useId();
  const current = options.find((o) => o.id === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!(e.target instanceof Node) || !box.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const show = () => {
    setActive(Math.max(0, options.findIndex((o) => o.id === value)));
    setOpen(true);
  };
  const choose = (option: Option<T> | undefined) => {
    if (option) onChange(option.id);
    setOpen(false);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") return setOpen(false);
    if (!open && ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      return show();
    }
    if (!open) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + options.length) % options.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(options[active]);
    }
  };

  return (
    <span className="choice" ref={box}>
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-controls={listId} aria-label={`${label}: ${current?.label ?? ""}`}
        onClick={() => (open ? setOpen(false) : show())} onKeyDown={onKey}>
        {current?.label}
      </button>
      {open && (
        <ul role="listbox" id={listId} aria-label={label}>
          {options.map((o, i) => (
            <li key={o.id} role="option" aria-selected={o.id === value} data-active={i === active || undefined}
              onPointerEnter={() => setActive(i)} onClick={() => choose(o)}>
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </span>
  );
}
