import type { ButtonHTMLAttributes } from "react";
type Props=ButtonHTMLAttributes<HTMLButtonElement>&{accent?:boolean};
export function GlassButton({accent=false,className="",...props}:Props){return <button {...props} className={["pill-btn",accent?"primary":"",className].filter(Boolean).join(" ")}/>;}
