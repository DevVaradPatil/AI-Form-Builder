// components/Tooltip.tsx
"use client";
import { ReactNode, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  position?: "top" | "bottom" | "left" | "right";
}

export default function Tooltip({ content, children, position = "top" }: TooltipProps) {
  const [visible, setVisible] = useState(false);

  const positionClasses = {
    top: "bottom-full mb-2 left-1/2 -translate-x-1/2",
    bottom: "top-full mt-2 left-1/2 -translate-x-1/2",
    left: "right-full mr-2 top-1/2 -translate-y-1/2",
    right: "left-full ml-2 top-1/2 -translate-y-1/2",
  };

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}

      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, y: position === 'top' ? 6 : position === 'bottom' ? -6 : 0, x: position === 'left' ? 6 : position === 'right' ? -6 : 0 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: position === 'top' ? 6 : position === 'bottom' ? -6 : 0, x: position === 'left' ? 6 : position === 'right' ? -6 : 0 }}
            transition={{ 
              duration: 0.15, 
              ease: "easeOut"
            }}
            className={`absolute z-50 px-2 py-1 text-sm text-white bg-gray-900 rounded-md shadow-lg whitespace-nowrap ${positionClasses[position]}`}
          >
            {content}
            {/* Triangle Arrow */}
            <div
              className={`
                absolute w-0 h-0 border-4
                ${position === "top" ? "border-t-gray-900 border-x-transparent border-b-0 left-1/2 -translate-x-1/2 top-full" : ""}
                ${position === "bottom" ? "border-b-gray-900 border-x-transparent border-t-0 left-1/2 -translate-x-1/2 bottom-full" : ""}
                ${position === "left" ? "border-l-gray-900 border-y-transparent border-r-0 top-1/2 -translate-y-1/2 left-full" : ""}
                ${position === "right" ? "border-r-gray-900 border-y-transparent border-l-0 top-1/2 -translate-y-1/2 right-full" : ""}
              `}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
