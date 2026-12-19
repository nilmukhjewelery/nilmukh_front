"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="dark"
      position="top-center"
      offset={{ top: "5.5rem" }}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-eyoliz-white group-[.toaster]:text-eyoliz-black group-[.toaster]:border-eyoliz-beige group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-eyoliz-black/55",
          actionButton: "group-[.toast]:bg-eyoliz-black group-[.toast]:text-eyoliz-white",
          cancelButton: "group-[.toast]:bg-eyoliz-ivory group-[.toast]:text-eyoliz-black",
        },
      }}
      {...props}
    />
  );
}
