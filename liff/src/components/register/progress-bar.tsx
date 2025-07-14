interface ProgressBarProps {
  progress: number;
  currentStep: number;
  totalSteps: number;
}

export function ProgressBar({ progress }: ProgressBarProps) {
  const displayProgress = Math.max(0, Math.min(100, progress));

  return (
    <section className='w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700 overflow-hidden'>
      <article
        className='h-full bg-blue-500 transition-all duration-300'
        style={{ width: `${displayProgress}%` }}
      ></article>
    </section>
  );
}
