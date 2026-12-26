import Link from "next/link";
import React from "react";

interface ButtonProps {
  text: string;
  isDark?: boolean;
  link?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  className?: string;
}

export default function Button({
  text,
  isDark = false,
  link,
  onClick,
  type = "button",
  className = "",
}: ButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center gap-2 text-sm md:text-[15px] font-semibold capitalize cursor-pointer rounded-sm px-4 py-2 transition-colors duration-200 whitespace-nowrap";
  const variantStyles = isDark
    ? "bg-[#A1CB35] text-[#1A2E05] hover:bg-[#91ba29]"
    : "bg-white border border-[#A1CB35] text-gray-800 hover:bg-[#A1CB35]/15";

  const combined = `${baseStyles} ${variantStyles} ${className}`.trim();

  if (link) {
    return (
      <Link href={link} className={combined}>
        {text}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={combined}>
      {text}
    </button>
  );
}
