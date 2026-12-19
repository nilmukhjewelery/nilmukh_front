"use client";

import {
  useState,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

type AuthFormFieldProps = {
  label: string;
  error?: string;
  hint?: string;
};

type AuthInputFieldProps = AuthFormFieldProps &
  InputHTMLAttributes<HTMLInputElement> & {
    as?: "input";
  };

type AuthTextareaFieldProps = AuthFormFieldProps &
  TextareaHTMLAttributes<HTMLTextAreaElement> & {
    as: "textarea";
  };

type AuthSelectOption = {
  value: string;
  label: string;
};

type AuthSelectFieldProps = AuthFormFieldProps &
  SelectHTMLAttributes<HTMLSelectElement> & {
    as: "select";
    options: AuthSelectOption[];
    placeholder?: string;
  };

export const authFieldClassName =
  "w-full rounded-xl border border-eyoliz-beige bg-white px-4 py-3 text-sm text-eyoliz-black outline-none transition-colors placeholder:text-eyoliz-black/35 focus:border-eyoliz-gold focus:bg-white";

const fieldClassName = authFieldClassName;

export function AuthFormField(
  props: AuthInputFieldProps | AuthTextareaFieldProps | AuthSelectFieldProps,
) {
  const { label, error, hint, className, id, ...rest } = props;
  const [showPassword, setShowPassword] = useState(false);
  const fieldId = id ?? label.toLowerCase().replace(/\s+/g, "-");

  if (props.as === "select") {
    const { options, placeholder, ...selectProps } = rest as Omit<
      AuthSelectFieldProps,
      keyof AuthFormFieldProps | "as"
    >;

    return (
      <div className="space-y-2">
        <label
          htmlFor={fieldId}
          className="block text-[10px] font-medium tracking-[0.12em] text-eyoliz-black/65 uppercase"
        >
          {label}
        </label>
        <select
          id={fieldId}
          className={cn(fieldClassName, className)}
          {...selectProps}
        >
          {placeholder ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {hint && !error ? (
          <p className="text-xs text-eyoliz-black/45">{hint}</p>
        ) : null}
        {error ? <p className="text-xs text-red-600">{error}</p> : null}
      </div>
    );
  }

  const inputProps = rest as InputHTMLAttributes<HTMLInputElement>;
  const isPassword = props.as !== "textarea" && inputProps.type === "password";
  const resolvedType = isPassword && showPassword ? "text" : inputProps.type;

  return (
    <div className="space-y-2">
      <label
        htmlFor={fieldId}
        className="block text-[12px] font-medium tracking-[0.12em] text-eyoliz-black/65"
      >
        {label}
      </label>
      {props.as === "textarea" ? (
        <textarea
          id={fieldId}
          className={cn(fieldClassName, "min-h-[100px] resize-y", className)}
          {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : isPassword ? (
        <div className="relative">
          <input
            id={fieldId}
            className={cn(fieldClassName, "pr-11", className)}
            {...inputProps}
            type={resolvedType}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-eyoliz-black/45 transition-colors hover:text-eyoliz-gold-dark focus:text-eyoliz-gold-dark focus:outline-none"
          >
            {showPassword ? (
              <EyeOff className="size-4" strokeWidth={1.5} />
            ) : (
              <Eye className="size-4" strokeWidth={1.5} />
            )}
          </button>
        </div>
      ) : (
        <input
          id={fieldId}
          className={cn(fieldClassName, className)}
          {...inputProps}
        />
      )}
      {hint && !error ? (
        <p className="text-xs text-eyoliz-black/45">{hint}</p>
      ) : null}
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
