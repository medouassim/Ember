// Centred section heading in the forge display style, shared by the landing
// sections and /pricing. No hooks, so both server and client sections can render it.
type SectionHeadingProps = {
  id?: string;
  title: string;
  // h2 in a section; h1 when the heading is the page's own (/pricing).
  as?: "h1" | "h2";
  className?: string;
  // The subline under the heading.
  children: React.ReactNode;
};

export default function SectionHeading({ id, title, as: Heading = "h2", className = "", children }: SectionHeadingProps) {
  return (
    <div className={`text-center ${className}`}>
      <Heading
        id={id}
        className="font-forge-display text-[clamp(40px,5vw,60px)] font-black uppercase leading-[0.9] text-forge-text"
      >
        {title}
      </Heading>
      <p className="mx-auto mt-3 max-w-[560px] text-[17px] leading-[1.6] text-forge-muted">{children}</p>
    </div>
  );
}
