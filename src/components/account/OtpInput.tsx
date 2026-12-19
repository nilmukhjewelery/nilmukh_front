"use client";

import { useEffect, useRef } from "react";

const OTP_LENGTH = 6;

type OtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
  hint?: React.ReactNode;
};

export function OtpInput({
  value,
  onChange,
  disabled = false,
  autoFocus = false,
  hint,
}: OtpInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (autoFocus) refs.current[0]?.focus();
  }, [autoFocus]);

  const setDigitAt = (index: number, digit: string) => {
    const next = (value.slice(0, index) + digit + value.slice(index + 1)).slice(
      0,
      OTP_LENGTH,
    );
    onChange(next);
    return next;
  };

  const clearDigitAt = (index: number) => {
    if (!value[index]) return;
    onChange(value.slice(0, index) + value.slice(index + 1));
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (value[index]) {
        clearDigitAt(index);
        return;
      }
      if (index > 0) {
        onChange(value.slice(0, index - 1) + value.slice(index));
        refs.current[index - 1]?.focus();
      }
      return;
    }

    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      refs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      e.preventDefault();
      refs.current[index + 1]?.focus();
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number,
  ) => {
    const digits = e.target.value.replace(/\D/g, "");
    if (!digits) {
      clearDigitAt(index);
      return;
    }

    // One digit per box — use the last typed character only
    const digit = digits.slice(-1);
    setDigitAt(index, digit);
    if (index < OTP_LENGTH - 1) refs.current[index + 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);
    if (!pasted) return;
    onChange(pasted);
    const focusIndex = Math.min(pasted.length, OTP_LENGTH) - 1;
    if (focusIndex >= 0) refs.current[focusIndex]?.focus();
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-center gap-2">
        {Array.from({ length: OTP_LENGTH }, (_, index) => (
          <input
            key={index}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            maxLength={1}
            value={value[index] ?? ""}
            disabled={disabled}
            className="size-11 rounded-xl border border-eyoliz-beige bg-eyoliz-ivory/50 text-center text-lg font-semibold outline-none focus:border-eyoliz-gold focus:bg-eyoliz-white sm:size-12"
            onChange={(e) => handleChange(e, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            onPaste={handlePaste}
            onFocus={(e) => e.target.select()}
          />
        ))}
      </div>
      {hint}
    </div>
  );
}
