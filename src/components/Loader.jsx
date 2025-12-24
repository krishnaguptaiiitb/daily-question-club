import { theme } from "../theme";

export default function Loader() {
  return (
    <div
      style={{
        width: "84px",
        height: "84px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}
    >
      <svg
        viewBox="0 0 50 50"
        style={{
          width: "64px",
          height: "64px"
        }}
      >
        <defs>
          <linearGradient id="g" x1="0" x2="1">
            <stop offset="0%" stopColor={theme.colors.mutedForest} />
            <stop offset="100%" stopColor={theme.colors.champagneGlow} />
          </linearGradient>
        </defs>
        <circle
          cx="25"
          cy="25"
          r="18"
          stroke="url(#g)"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
          style={{
            strokeDasharray: "110",
            strokeDashoffset: "80",
            transformOrigin: "center"
          }}
        />
      </svg>
    </div>
  );
}
