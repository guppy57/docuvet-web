interface SingleStepProps {
  id: string;
  name: string;
  status: string;
}

interface StepsProps {
  steps: SingleStepProps[];
}

export default function Steps(props: StepsProps) {
  const steps = props.steps;

  return (
    <nav aria-label="Progress" className="pt-12 pb-24">
      <ol
        role="list"
        className="space-y-4 md:flex md:space-x-8 md:space-y-0 text-center"
      >
        {steps.map((step) => (
          <li key={step.name} className="md:flex-1">
            {step.status === "complete" ? (
              <p className="group flex flex-col border-l-4 border-brand-forrest py-2 pl-4 md:border-l-0 md:border-t-4 md:pb-0 md:pl-0 md:pt-4">
                <span className="text-sm font-bold text-brand-forrest">
                  {step.id}
                </span>
                <span className="text-sm font-medium">{step.name}</span>
              </p>
            ) : step.status === "current" ? (
              <p
                className="flex flex-col border-l-4 border-brand-forrest/50 py-2 pl-4 md:border-l-0 md:border-t-4 md:pb-0 md:pl-0 md:pt-4"
                aria-current="step"
              >
                <span className="text-sm font-bold text-brand-forrest">
                  {step.id}
                </span>
                <span className="text-sm font-medium">{step.name}</span>
              </p>
            ) : (
              <p className="group flex flex-col border-l-4 border-neutrals-6/60 py-2 pl-4 md:border-l-0 md:border-t-4 md:pb-0 md:pl-0 md:pt-4">
                <span className="text-sm font-bold text-neutrals-11">
                  {step.id}
                </span>
                <span className="text-sm font-medium">{step.name}</span>
              </p>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
