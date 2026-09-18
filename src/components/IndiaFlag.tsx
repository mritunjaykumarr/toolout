export default function IndiaFlag({
  className = "h-3.5 w-5 rounded-[2px] shadow-sm shrink-0 inline-block overflow-hidden border border-black/10",
}: {
  className?: string;
}) {
  return (
    <svg
      width={18}
      height={12}
      className={className}
      viewBox="0 0 900 600"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Flag of India"
      style={{ minWidth: 18, minHeight: 12 }}
    >
      {/* Saffron band */}
      <rect width="900" height="200" fill="#FF9933" />
      {/* White band */}
      <rect y="200" width="900" height="200" fill="#FFFFFF" />
      {/* Green band */}
      <rect y="400" width="900" height="200" fill="#138808" />
      {/* Ashoka Chakra */}
      <g transform="translate(450, 300)">
        <circle r="75" fill="none" stroke="#000080" strokeWidth="15" />
        <circle r="16" fill="#000080" />
        {Array.from({ length: 24 }).map((_, i) => (
          <line
            key={i}
            x1="0"
            y1="0"
            x2="0"
            y2="-75"
            stroke="#000080"
            strokeWidth="5"
            transform={`rotate(${i * 15})`}
          />
        ))}
      </g>
    </svg>
  );
}
