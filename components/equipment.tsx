export function Equipment({ kind, name }: { kind: string; name: string }) {
  const enclosed = ["reefer", "dry-van"].includes(kind);
  const pickup = kind === "hotshot";
  const low = kind === "step-deck";
  const wheels = pickup ? [65, 174, 527, 565] : [59, 157, 200, 562, 605];
  return (
    <svg
      viewBox="0 0 680 215"
      role="img"
      aria-label={name + " side profile illustration"}
      style={{ width: "100%", marginBottom: 32, background: "#112337" }}
    >
      <path d="M20 175H660" stroke="#63809b" strokeWidth="2" />
      <g fill="#ff852f">
        {pickup ? (
          <>
            <path d="M27 150v-28l44-8 19-28h47l9 30h76v34z" />
            <path fill="#152639" d="M81 114l14-22h35l6 22z" />
          </>
        ) : (
          <>
            <path d="M26 150v-40l31-11 20-43 54-20v98h93v16z" />
            <path fill="#152639" d="M66 100l17-36h22v36z" />
          </>
        )}
      </g>
      {enclosed && (
        <>
          <path d="M180 34H647V120H180z" fill="#d8dfe3" />
          {Array.from({ length: 22 }, (_, i) => (
            <path
              key={i}
              d={"M" + (195 + i * 20) + " 38v78"}
              stroke="#a7b6c1"
            />
          ))}
          {kind === "reefer" && (
            <>
              <rect
                x="151"
                y="44"
                width="28"
                height="63"
                fill="#f3f4ef"
                rx="6"
              />
              <path
                d="M155 54h19m-19 5h19m-19 5h19m-19 5h19"
                stroke="#122434"
                strokeWidth="3"
              />
            </>
          )}
        </>
      )}
      <path
        stroke="#eaf0f4"
        strokeWidth="10"
        fill="none"
        d={
          pickup
            ? "M175 117V94H223L252 131H645"
            : low
              ? "M174 122H273L289 132H645"
              : "M174 122H645"
        }
      />
      <path
        d="M302 136v25h-8m338-30v31h7"
        fill="none"
        stroke="#91a4b2"
        strokeWidth="5"
      />
      {wheels.map((x) => (
        <g key={x}>
          <circle
            cx={x}
            cy="154"
            r={pickup ? 18 : 20}
            fill="#070d14"
            stroke="#526576"
          />
          <circle cx={x} cy="154" r="10" fill="#a3b6c2" />
          <circle cx={x} cy="154" r="5" fill="#263d50" />
        </g>
      ))}
    </svg>
  );
}
