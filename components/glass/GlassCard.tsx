import type { HTMLAttributes } from "react";
export function GlassCard({className="",...props}:HTMLAttributes<HTMLDivElement>){return <div {...props} className={["glass",className].filter(Boolean).join(" ")}/>;}
