'use client';

import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface CardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: React.ReactNode;
  variant?: 'default' | 'glass' | 'gradient';
  hover?: boolean;
  className?: string;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  hover = false,
  className = '',
  ...props
}) => {
  const variantStyles = {
    default: 'bg-white rounded-xl shadow-lg border border-gray-100',
    glass: 'bg-white/70 backdrop-blur-xl rounded-xl shadow-soft-lg border border-white/30',
    gradient: 'bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-soft-lg border border-gray-100/50',
  };

  const hoverStyles = hover
    ? 'hover:shadow-xl hover:-translate-y-1 transition-all duration-300'
    : '';

  return (
    <motion.div
      className={`${variantStyles[variant]} ${hoverStyles} ${className}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      {...props}
    >
      {children}
    </motion.div>
  );
};
