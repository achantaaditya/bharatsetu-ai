"use client";

import React, { useRef, useEffect } from "react";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (code: string) => void;
  disabled?: boolean;
  hasError?: boolean;
}

export const OtpInput: React.FC<OtpInputProps> = ({
  value,
  onChange,
  onComplete,
  disabled = false,
  hasError = false
}) => {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  // Split value into array of 6 characters
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || "");

  useEffect(() => {
    // Focus first empty box on mount if not disabled
    if (!disabled && inputsRef.current[0]) {
      inputsRef.current[0]?.focus();
    }
  }, [disabled]);

  const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "");
    if (!val) {
      // User erased
      const newDigits = [...digits];
      newDigits[index] = "";
      const updated = newDigits.join("");
      onChange(updated);
      return;
    }

    // Single digit input
    const char = val.slice(-1);
    const newDigits = [...digits];
    newDigits[index] = char;
    const updated = newDigits.join("");
    onChange(updated);

    // Auto advance to next box
    if (index < 5) {
      inputsRef.current[index + 1]?.focus();
    }

    if (updated.length === 6 && onComplete) {
      onComplete(updated);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!digits[index] && index > 0) {
        // Move back to previous box and clear it
        inputsRef.current[index - 1]?.focus();
        const newDigits = [...digits];
        newDigits[index - 1] = "";
        onChange(newDigits.join(""));
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text/plain").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;

    onChange(pasted);

    const targetIndex = Math.min(pasted.length, 5);
    inputsRef.current[targetIndex]?.focus();

    if (pasted.length === 6 && onComplete) {
      onComplete(pasted);
    }
  };

  return (
    <div
      role="group"
      aria-label="6-digit verification code"
      className={`flex items-center justify-between gap-2 sm:gap-3 transition-transform ${
        hasError ? "animate-error-shake" : ""
      }`}
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <input
          key={index}
          ref={(el) => {
            inputsRef.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          autoComplete={index === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${index + 1} of 6`}
          value={digits[index]}
          onChange={(e) => handleChange(index, e)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          disabled={disabled}
          className={`w-11 h-14 sm:w-12 sm:h-16 text-center text-xl sm:text-2xl font-black rounded-2xl border-2 transition-all duration-200 outline-none focus:scale-105 ${
            hasError
              ? "border-red-400 bg-red-50/50 text-red-900 focus:border-red-600 focus:ring-4 focus:ring-red-100"
              : digits[index]
              ? "border-bharat-blue bg-blue-50/40 text-slate-900 focus:border-bharat-blue focus:ring-4 focus:ring-blue-100 shadow-xs"
              : "border-slate-200 bg-white text-slate-800 hover:border-slate-300 focus:border-bharat-blue focus:ring-4 focus:ring-blue-100"
          } ${disabled ? "opacity-50 cursor-not-allowed bg-slate-100" : ""}`}
        />
      ))}
    </div>
  );
};
