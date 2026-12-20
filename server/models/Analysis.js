import { Schema } from "mongoose";
import { verdicts } from "../rules/ingredients.js";
export const schema = new Schema(
  {
    code: { type: String, required: true, index: true },
    name: { type: String, required: true },
    brand: String,
    image: String,
    source: String,
    ingredients: String,
    nutrition: Object,
    allergens: [String],
    additives: [String],
    categories: [String],
    grade: String,
    version: { type: String, required: true },
    terms: [String],
    unknown: [String],
    score: Number,
    coverage: { type: Number, min: 0, max: 1 },
    matches: [
      {
        _id: false,
        id: String,
        group: String,
        weight: Number,
        terms: [String],
      },
    ],
    verdict: { type: String, enum: verdicts, required: true },
    explanation: String,
  },
  { timestamps: true, versionKey: false },
);
schema.index({ createdAt: -1, _id: -1 });
