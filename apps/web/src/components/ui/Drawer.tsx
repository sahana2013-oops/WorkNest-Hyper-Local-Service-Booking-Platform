import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { slideInRight, fade } from '../../motion/tokens';

export interface DrawerProps {
  isOpen?: boolean;
  open?: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  width?: string;
  description?: React.ReactNode;
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  open,
  onClose,
  title,
  children,
  width = 'max-w-md',
  description,
}) => {
  const isShown = isOpen ?? open ?? false;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isShown) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isShown, onClose]);

  return (
    <AnimatePresence>
      {isShown && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <motion.div
            variants={fade}
            initial="initial"
            animate="animate"
            exit="exit"
            onClick={onClose}
            className="fixed inset-0 bg-forest/40 backdrop-blur-sm"
          />
          <div className="fixed inset-y-0 right-0 flex pl-10 max-w-full">
            <motion.div
              variants={slideInRight}
              initial="initial"
              animate="animate"
              exit="exit"
              className={`w-screen ${width} bg-white shadow-2xl flex flex-col`}
            >
              <div className="p-6 border-b border-forest/10 flex items-center justify-between">
                <div>
                  {title && <h3 className="text-lg font-black text-forest">{title}</h3>}
                  {description && <p className="text-xs text-grey mt-0.5">{description}</p>}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-full text-forest/60 hover:text-forest hover:bg-forest/10 transition-colors ml-auto"
                  aria-label="Close drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto flex-1">{children}</div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Drawer;
