export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export function validateBarcode(code) {
  if (typeof code !== "string" || !/^(?:\d{8}|\d{12,14})$/.test(code))
    throw new ApiError(400, "Enter 8, 12, 13 or 14 barcode digits.");
  const sum = [...code]
    .reverse()
    .reduce((n, d, i) => n + Number(d) * (i % 2 ? 3 : 1), 0);
  if (sum % 10)
    throw new ApiError(
      400,
      "Check the barcode digits. The check digit does not match.",
    );
}
