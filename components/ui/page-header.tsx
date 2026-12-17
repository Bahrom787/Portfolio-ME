/** Top of an inner page: a large title with an optional lead paragraph. */
export function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <div className="container-page pb-10 pt-32 md:pb-14 md:pt-40">
      <h1 className="text-[clamp(2.5rem,6vw,5rem)] font-semibold tracking-[-0.03em]">{title}</h1>
      {intro ? <p className="mt-5 max-w-[56ch] text-lg text-muted md:text-xl">{intro}</p> : null}
      {children}
    </div>
  );
}
