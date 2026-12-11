import React from "react";

export default function BrandMark({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 48"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 23.5 57 3 42.5 44 27.5 29.5 15.5 35.5 19 24.5 47.5 8 16.5 27Z"
        fill="#FFD23F"
      />
      <path d="m19 24.5 23.5-16.5-15 21.5Z" fill="#FFF2A6" opacity=".72" />
      <path d="m27.5 29.5 15 14.5-4-20Z" fill="#F2B900" />
    </svg>
  );
}
