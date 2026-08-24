/* Application field: optional company logo upload control. */
import { ImagePlus } from "lucide-react";
export function LogoUploadField({ logo, onChange }: { logo: File | null; onChange: (logo: File | null) => void }) { return <label className="logo-field"><ImagePlus size={17} /><span>{logo ? logo.name : "Optional company logo · PNG/JPG up to 2 MB"}</span><input type="file" accept="image/*" onChange={(event) => onChange(event.target.files?.[0] ?? null)} /></label>; }
