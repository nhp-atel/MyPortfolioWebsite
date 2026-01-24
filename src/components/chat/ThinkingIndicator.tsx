'use client';

import React from 'react';
import { motion } from 'framer-motion';

export const ThinkingIndicator: React.FC = () => {
  return (
    <motion.div
      className="flex items-center space-x-3 py-3 px-4"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-primary-100 to-accent-100">
        <div className="flex space-x-1 items-end h-4">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-1.5 bg-gradient-to-t from-primary-500 to-accent-500 rounded-full"
              animate={{
                height: ['6px', '16px', '6px'],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 0.8,
                repeat: Infinity,
                delay: i * 0.2,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>
      </div>
      <motion.span
        className="text-sm font-medium text-gray-500"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        Thinking...
      </motion.span>
    </motion.div>
  );
};
