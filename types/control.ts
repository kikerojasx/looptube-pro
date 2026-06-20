import React from "react";

export interface ControlInputProps {
  label: string;
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: "text" | "number" | "password" | "search" | "url" | "tel" | "email" | "hidden";
  icon?: React.ReactNode;
  rightElement?: React.ReactNode;
  className?: string;
}
