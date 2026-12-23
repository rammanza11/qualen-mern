import { ApiError, validateBarcode } from "../analysis.js";
import { verdicts } from "../rules/ingredients.js";

export function input() {
  return (req, res, next) => {
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body))
      throw new ApiError(400, "Enter one barcode.");
    if (Object.keys(body).some((key) => !["code", "barcode"].includes(key)))
      throw new ApiError(400, "Invalid analysis request.");

    const { code, barcode } = body;
    if (code !== undefined && barcode !== undefined)
      throw new ApiError(400, "Enter one barcode.");
    validateBarcode(code ?? barcode);
    req.input = { code: code ?? barcode };
    next();
  };
}

export function query(req, res, next) {
  const {
    q = "",
    verdict = "",
    grade = "",
    page = "1",
    limit = "10",
  } = req.query;
  if (
    [q, verdict, grade, page, limit].some((x) => typeof x !== "string") ||
    q.length > 80 ||
    (verdict && !verdicts.includes(verdict)) ||
    (grade && !["a", "b", "c", "d", "e", "na"].includes(grade)) ||
    !/^([1-9]\d{0,5})$/.test(page) ||
    !/^([1-9]\d?)$/.test(limit) ||
    +limit > 50
  )
    throw new ApiError(400, "Invalid history filters.");
  req.filters = { q: q.trim(), verdict, grade, page: +page, limit: +limit };
  next();
}

export function validId(req, res, next) {
  if (!/^[a-f0-9]{24}$/i.test(req.params.id))
    throw new ApiError(400, "Invalid analysis ID.");
  next();
}

export function errors(err, req, res, next) {
  if (err instanceof ApiError)
    return res.status(err.status).json({ error: err.message });
  if (err.status >= 400 && err.status < 500)
    return res.status(err.status).json({ error: "Invalid request body." });
  res
    .status(503)
    .json({ error: "Storage unavailable. Check the server connection." });
}
