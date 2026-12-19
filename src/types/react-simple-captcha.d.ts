declare module "react-simple-captcha" {
  import type { ReactElement } from "react";

  export function loadCaptchaEnginge(
    length: number,
    backgroundColor?: string,
    fontColor?: string,
    characters?: string,
  ): void;

  export function LoadCanvasTemplate(
    props?: Record<string, unknown>,
  ): ReactElement;

  export function LoadCanvasTemplateNoReload(
    props?: Record<string, unknown>,
  ): ReactElement;

  export function validateCaptcha(
    value: string,
    reload?: boolean,
  ): boolean;
}
