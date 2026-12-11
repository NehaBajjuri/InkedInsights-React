import mongoose from "mongoose";

export const CATEGORIES = ["Travel", "Food", "Lifestyle", "Technology", "Fashion"];

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    content: { type: String, required: true, maxlength: 50000 },
    category: { type: String, enum: CATEGORIES, default: "Lifestyle", index: true },
    image: {
      type: String,
      trim: true,
      default: "",
      match: [/^$|^https?:\/\/\S+$/i, "Image must be an http(s) URL"],
    },
    tags: [{ type: String, trim: true, lowercase: true, maxlength: 30 }],
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

postSchema.index({ createdAt: -1 });
postSchema.index({ title: "text", content: "text", tags: "text" });

postSchema.virtual("excerpt").get(function excerpt() {
  const text = (this.content || "").replace(/\s+/g, " ").trim();
  return text.length > 280 ? `${text.slice(0, 280)}…` : text;
});

postSchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model("Post", postSchema);
