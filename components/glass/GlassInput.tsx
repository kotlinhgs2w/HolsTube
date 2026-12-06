import type { InputHTMLAttributes } from "react";
export function GlassInput({className="",...props}:InputHTMLAttributes<HTMLInputElement>){return <input {...props} className={["glass-input",className].filter(Boolean).join(" ")}/>;}
