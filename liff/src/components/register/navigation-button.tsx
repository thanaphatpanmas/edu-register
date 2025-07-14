import { Button } from '@/components/ui/button';

interface NavigationButtonProps {
  currentStep: number;
  totalSteps: number;
  onNext: () => void;
  onBack: () => void;
  nextButtonText?: string;
  isNextDisabled?: boolean;
  isConfirmDisabled?: boolean;
}

export function NavigationButton({
  currentStep,
  totalSteps,
  onNext,
  onBack,
  nextButtonText,
  isNextDisabled = false,
  isConfirmDisabled = false,
}: NavigationButtonProps) {
  return (
    <main className='w-full flex justify-between items-center mt-7'>
      <Button
        type='button'
        className='font-primary bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-full px-6 py-2 text-base transition-colors duration-200'
        onClick={onBack}
        disabled={currentStep === 1}
      >
        <span className='mr-2 font-bold text-lg'>←</span> ย้อนกลับ
      </Button>

      <section className='flex space-x-2'>
        {Array.from({ length: totalSteps }).map((_, index) => (
          <article
            key={index}
            className={`w-2 h-2 rounded-full ${
              index < currentStep ? 'bg-blue-600' : 'bg-gray-300'
            }`}
          />
        ))}
      </section>

      {currentStep === totalSteps ? (
        <Button
          type='button'
          className='font-primary inline-flex items-center justify-center bg-green-600 hover:bg-green-700 text-white rounded-full px-6 py-2 text-base transition-colors duration-200'
          onClick={onNext}
          disabled={isConfirmDisabled}
        >
          {nextButtonText || 'ยืนยัน'}{' '}
          <span className='ml-2 font-bold text-lg text-white'>✅</span>
        </Button>
      ) : (
        <Button
          type='button'
          className='font-primary inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 py-2 text-base transition-colors duration-200'
          onClick={onNext}
          disabled={isNextDisabled}
        >
          {nextButtonText || 'ถัดไป'}{' '}
          <span className='ml-2 font-bold text-lg'>→</span>
        </Button>
      )}
    </main>
  );
}
