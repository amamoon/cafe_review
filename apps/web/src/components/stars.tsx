interface StarsProps {
  value: number;
  onChange?: (rating: number) => void;
}

export function Stars({ value, onChange }: StarsProps) {
  return (
    <span className={`stars ${onChange ? "editable" : ""}`} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) =>
        onChange ? (
          <button type="button" key={n} onClick={() => onChange(n)} aria-label={`${n} stars`}>
            {n <= value ? "★" : "☆"}
          </button>
        ) : (
          <span key={n}>{n <= value ? "★" : "☆"}</span>
        ),
      )}
    </span>
  );
}
