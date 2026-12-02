import React from 'react';
import { Check } from 'lucide-react';

export const StepWizard = ({ steps = [], currentStep = 1 }) => {
  const total = steps.length || 2;
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#31747d]/10 text-[#31747d] text-[11px] font-bold tracking-wider uppercase shrink-0">
      <span>
        STEP {currentStep} OF {total}
      </span>
      <span className="flex items-center gap-1">
        {steps.map((step, idx) => {
          const stepNum = idx + 1;
          const isActiveOrDone = stepNum <= currentStep;
          return (
            <span
              key={step.label}
              title={step.label}
              className={`w-2 h-2 rounded-full transition-colors ${
                isActiveOrDone ? 'bg-[#31747d]' : 'bg-[#31747d]/25'
              }`}
            />
          );
        })}
      </span>
    </div>
  );
};

export default StepWizard;
