// QEC Form Filler v2.4
// Run in the page's MAIN world so this overrides the portal's own window.alert.
// Only success confirmations are suppressed; validation and error alerts remain visible.
(() => {
  const nativeAlert = window.alert;
  if (window.__qecAlertPatchInstalled) return;
  Object.defineProperty(window, "__qecAlertPatchInstalled", {
    value: true,
    configurable: false
  });

  window.alert = function (message) {
    const text = String(message ?? "").trim();
    const isSaveConfirmation =
      /\bsaved\s+successfully\b/i.test(text) ||
      /\bsuccessfully\s+saved\b/i.test(text) ||
      /\brecord\s+has\s+been\s+saved\b/i.test(text);

    if (isSaveConfirmation) {
      window.dispatchEvent(new CustomEvent("qec-form-filler:save-confirmation", {
        detail: { message: text }
      }));
      return;
    }

    return nativeAlert.call(window, message);
  };
})();
