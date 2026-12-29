import { Instagram } from "lucide-react";
import { instagramDm } from "@/lib/site";

export function InstagramButton({ variant }: { variant?: "light" }) {
  return (
    <a href={instagramDm} className={variant === "light" ? "btn-light" : "btn-primary"}>
      <Instagram aria-hidden="true" className="h-4 w-4" />
      Instagram’dan Bilgi Al
    </a>
  );
}
