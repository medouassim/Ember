// Warm cone of light widening down from behind the headline onto the anvil face,
// linking the logo stream above the label to the drip onto the COOD card, plus
// the glowing baseline the academies stand on. Rendered in a zero-height layer
// whose top edge is the anvil's face line (sizes from hero-reference.html).
export default function LightCone() {
  return (
    <>
      <div className="forge-flicker pointer-events-none absolute bottom-0 left-1/2 -ml-[550px] h-[760px] w-[1100px] blur-[28px]">
        <div
          className="h-full w-full"
          style={{
            clipPath: "polygon(47% 0, 53% 0, 100% 100%, 0 100%)",
            background:
              "linear-gradient(to bottom, rgba(232,100,30,0.02), rgba(232,100,30,0.10) 45%, rgba(255,140,50,0.28) 80%, rgba(255,170,90,0.36))",
          }}
        />
      </div>
      <div
        className="forge-flicker absolute -top-[60px] left-1/2 -ml-[450px] h-[120px] w-[900px] blur-[14px]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(255,150,60,0.45), rgba(142,42,18,0.22) 45%, rgba(11,8,6,0) 70%)",
        }}
      />
      <div
        className="absolute -top-px left-1/2 -ml-[350px] h-0.5 w-[700px]"
        style={{
          background:
            "linear-gradient(90deg, rgba(255,208,138,0), rgba(255,170,90,0.9) 50%, rgba(255,208,138,0))",
          boxShadow: "0 0 16px 3px rgba(255,150,60,0.45)",
        }}
      />
    </>
  );
}
