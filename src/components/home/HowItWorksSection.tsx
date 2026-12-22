import { useLanguage } from '../../lib/i18n';

export function HowItWorksSection() {
  const { dict } = useLanguage();
  return (
    <section
      id="qanday-ishlaydi"
      aria-labelledby="how-heading"
      className="relative z-10 scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-6xl border-t border-[#FFF5F8]/10 pt-12 sm:pt-16">
        <div className="mb-10 max-w-xl">
          <h2
            id="how-heading"
            className="font-display text-balance text-3xl leading-tight text-[#FFF5F8] sm:text-4xl"
          >
            {dict.howItWorks.heading}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#DCC7D4]">
            {dict.howItWorks.subheading}
          </p>
        </div>

        <ol className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
          {dict.howItWorks.steps.map((step, index) => (
            <li key={step.number} className="relative flex flex-col">
              <div className="flex items-center gap-4">
                <span className="font-display text-3xl tabular-nums text-[#FFC857] sm:text-4xl">
                  {step.number}
                </span>
                {index < dict.howItWorks.steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="hidden h-px flex-1 border-t border-dashed border-[#FFF5F8]/22 md:block"
                  />
                )}
              </div>

              <h3 className="mt-4 text-xl font-extrabold text-[#FFF5F8]">
                {step.title}
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#DCC7D4] sm:text-base">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
