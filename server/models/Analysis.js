import { Schema } from "mongoose";
import { verdicts } from "../rules/ingredients.js";
export const schema = new Schema(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
      index: true,
    },
    code: { type: String, required: true, index: true },
    name: { type: String, required: true },
    brand: String,
    image: String,
    source: String,
    ingredients: String,
    nutrition: Object,
    allergens: [String],
    allergen_advisory: String,
    additives: [String],
    additiveNotes: [{ _id: false, code: String, message: String }],
    categories: [String],
    grade: String,
    nutrition_score: Number,
    nova_group: { type: Number, min: 1, max: 4 },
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
    labelChecks: [
      {
        _id: false,
        id: String,
        label: String,
        value: Schema.Types.Mixed,
        unit: String,
        status: String,
        message: String,
        source: String,
      },
    ],
  },
  { timestamps: true, versionKey: false },
);
schema.index({ createdAt: -1, _id: -1 });
