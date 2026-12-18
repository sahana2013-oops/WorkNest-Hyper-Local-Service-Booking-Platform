import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

export interface StepItem {
  id: string | number;
  label: string;
  sublabel?: string;
}

export interface StepperProps {
  steps: StepItem[];
  currentStepIndex: number;
  className?: string;
}

export const Stepper: React.FC<StepperProps> = ({
  steps,
  currentStepIndex,
  className = '',
}) => {
  return (
    <div className={`w-full flex items-center justify-between ${className}`}>
      {steps.map((step, index) => {
        const isCompleted = index < currentStepIndex;
        const isActive = index === currentStepIndex;

        return (
          <React.Fragment key={step.id}>
            <div className="flex flex-col items-center relative z-10">
              <motion.div
                initial={false}
                animate={{
                  scale: isActive ? 1.1 : 1,
                  backgroundColor: isCompleted ? '#193C32' : isActive ? '#C98A29' : '#F8F8F5',
                  borderColor: isCompleted ? '#193C32' : isActive ? '#C98A29' : '#74817B',
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className={`w-10 h-10 rounded-full border-2 flex items-center justify-center font-black text-sm shadow-sm ${
                  isCompleted || isActive ? 'text-white' : 'text-grey'
                }`}
              >
                {isCompleted ? (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                    <Check className="w-5 h-5 text-white" />
                  </motion.div>
                ) : (
                  <span>{index + 1}</span>
                )}
              </motion.div>
              <span
                className={`text-xs font-bold mt-2 text-center transition-colors ${
                  isActive ? 'text-forest' : isCompleted ? 'text-forest/80' : 'text-grey'
                }`}
              >
                {step.label}
              </span>
              {step.sublabel && <span className="text-[10px] text-grey">{step.sublabel}</span>}
            </div>

            {index < steps.length - 1 && (
              <div className="flex-1 mx-3 h-1 bg-forest/10 rounded-full relative overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ width: index < currentStepIndex ? '100%' : '0%' }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-y-0 left-0 bg-forest rounded-full"
                />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default Stepper;
