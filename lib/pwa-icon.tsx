import { ImageResponse } from "next/og";

export function createPwaIconResponse(size: number, borderRadius = 0) {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background: "linear-gradient(180deg, #262626 0%, #171717 100%)",
          borderRadius,
          color: "#fafafa",
          display: "flex",
          fontSize: Math.round(size * 0.4),
          fontWeight: 700,
          height: "100%",
          justifyContent: "center",
          letterSpacing: "-0.08em",
          width: "100%",
        }}
      >
        BN
      </div>
    ),
    {
      width: size,
      height: size,
    },
  );
}
