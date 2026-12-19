import Swal from "sweetalert2";

const ERROR_ALERT_CLASSES = {
  popup: "eyoliz-swal-popup",
  title: "eyoliz-swal-title",
  htmlContainer: "eyoliz-swal-text",
  actions: "eyoliz-swal-actions",
  confirmButton: "eyoliz-swal-confirm",
  icon: "eyoliz-swal-icon",
} as const;

const CONFIRM_ALERT_CLASSES = {
  ...ERROR_ALERT_CLASSES,
  cancelButton: "eyoliz-swal-cancel",
} as const;

/** Brand-styled SweetAlert2 error dialog (replaces window.alert). */
export async function showErrorAlert(
  message: string,
  title = "Something went wrong",
): Promise<void> {
  await Swal.fire({
    title,
    text: message,
    icon: "error",
    confirmButtonText: "OK",
    buttonsStyling: false,
    customClass: ERROR_ALERT_CLASSES,
  });
}

/** Brand-styled confirm dialog. Returns true when user allows. */
export async function showConfirmAlert(options: {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}): Promise<boolean> {
  const result = await Swal.fire({
    title: options.title,
    text: options.message,
    icon: "question",
    showCancelButton: true,
    reverseButtons: true,
    focusCancel: false,
    confirmButtonText: options.confirmText ?? "Allow",
    cancelButtonText: options.cancelText ?? "Cancel",
    buttonsStyling: false,
    customClass: CONFIRM_ALERT_CLASSES,
  });

  return result.isConfirmed;
}
