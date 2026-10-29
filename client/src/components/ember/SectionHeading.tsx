// Centred section heading in the forge display style, shared by the landing
// sections. No hooks, so both server and client sections can render it.
type SectionHeadingProps = {
  id?: string;
  title: string;
  className?: string;
  // The subline under the heading.
  children: React.ReactNode;
};

export default function SectionHeading({ id, title, className = "", children }: SectionHeadingProps) {
  return (
    <div className={`text-center ${className}`}>
      <h2
        id={id}
        className="font-forge-display text-[clamp(40px,5vw,60px)] font-black uppercase leading-[0.9] text-forge-text"
      >
        {title}
      </h2>
      <p className="mx-auto mt-3 max-w-[560px] text-[17px] leading-[1.6] text-forge-muted">{children}</p>
    </div>
  );
}
