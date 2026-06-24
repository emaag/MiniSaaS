
"use client";

import { useEffect } from "react";

export interface ToastMessage {
  text: string;
  type: "success" | "error";
}

interface ToastProps {
  message: ToastMessage | null;
  onDismiss: () => void;
}

const styles = {
  success: "bg-green-600",
  error: "bg-red-600",
};

export default function Toast({ message, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onDismiss, 3000);
    return () => clearTimeout(timer);
  }, [message, onDismiss]);

  if (!message) return null;

  return (
    <div className="fixed right-4 bottom-4 z-50 animate-fade-in">
      <div
        className={`rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${styles[message.type]}`}
      >
        {message.text}
      </div>
    </div>
  );
}
