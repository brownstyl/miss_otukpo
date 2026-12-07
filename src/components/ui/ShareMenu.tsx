import { AtSign, Copy, MessageCircle, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/toastContext";
import { buttonVariants } from "@/components/ui/buttonVariants";
import { buildShareLinks } from "@/lib/shareLinks";
import { cn } from "@/lib/cn";

interface ShareMenuProps {
  url: string;
  message: string;
  label?: string;
  className?: string;
}

export function ShareMenu({ url, message, label = "Share", className }: ShareMenuProps) {
  const { toast } = useToast();
  const links = buildShareLinks(url, message);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: "Link copied", description: "The contestant link is on your clipboard.", variant: "success" });
    } catch {
      toast({
        title: "Could not copy automatically",
        description: url,
        variant: "error",
      });
    }
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <p className="text-label font-semibold uppercase tracking-[0.12em] text-forest-800">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" leftIcon={<Copy className="h-4 w-4" />} onClick={handleCopy}>
          Copy link
        </Button>
        <a
          href={links.whatsapp}
          target="_blank"
          rel="noreferrer noopener"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          WhatsApp
        </a>
        <a
          href={links.facebook}
          target="_blank"
          rel="noreferrer noopener"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          Facebook
        </a>
        <a
          href={links.x}
          target="_blank"
          rel="noreferrer noopener"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <AtSign className="h-4 w-4" aria-hidden="true" />
          X
        </a>
      </div>
    </div>
  );
}
