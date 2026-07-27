"use client";

export default function StarRating({
  value,
  onChange,
  size = "text-2xl",
}: {
  value: number;
  onChange?: (value: number) => void;
  size?: string;
}) {
  return (
    <div className={`flex gap-1 ${size}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(star)}
          className={`${star <= value ? "text-amber-400" : "text-slate-300"} ${
            onChange ? "cursor-pointer hover:scale-110 transition-transform" : "cursor-default"
          }`}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
