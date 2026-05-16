"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export interface SuggestedPlace {
  name: string;
  placeId?: string;
}

export function DestinationAutocomplete({
  value,
  onChange,
  placeholder = "Where to?",
}: {
  value: string;
  onChange: (place: SuggestedPlace) => void;
  placeholder?: string;
}) {
  const [text, setText] = useState(value);
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<SuggestedPlace[]>([]);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setText(value);
  }, [value]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (text.trim().length < 2) {
      setResults([]);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/places/search?q=${encodeURIComponent(text)}&type=city`,
        );
        if (!res.ok) return;
        const json = (await res.json()) as Array<{ name: string; placeId: string }>;
        setResults(json.map((j) => ({ name: j.name, placeId: j.placeId })));
        setOpen(json.length > 0);
      } catch {
        // ignore
      }
    }, 300);
  }, [text]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Input
          value={text}
          placeholder={placeholder}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => {
            // Commit free-text if no result picked.
            if (text.trim()) onChange({ name: text.trim() });
          }}
          aria-label="Destination"
        />
      </PopoverTrigger>
      {results.length > 0 ? (
        <PopoverContent
          className="w-[--radix-popover-trigger-width] p-1"
          align="start"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <ul role="listbox" className="max-h-60 overflow-auto">
            {results.map((r) => (
              <li key={r.placeId ?? r.name}>
                <button
                  type="button"
                  className="w-full rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent"
                  onClick={() => {
                    setText(r.name);
                    onChange(r);
                    setOpen(false);
                  }}
                >
                  {r.name}
                </button>
              </li>
            ))}
          </ul>
        </PopoverContent>
      ) : null}
    </Popover>
  );
}
