import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import type { FounderProfile } from "@/types/models";

function safeSocial(value: string | undefined): string | null {
  if (!value || value === "#") return null;
  return /^https?:\/\//i.test(value) ? value : null;
}

export function FounderView({ founder }: { founder: FounderProfile }) {
  const socials = [
    { label: "Instagram", href: safeSocial(founder.socials.instagram) },
    { label: "X", href: safeSocial(founder.socials.x) },
    { label: "Facebook", href: safeSocial(founder.socials.facebook) },
    { label: "LinkedIn", href: safeSocial(founder.socials.linkedin) },
  ].filter((item) => item.href);

  return (
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
      <Card variant="feature" className="text-center sm:p-8">
        <Avatar
          name={founder.name}
          gradient="forest-ivory"
          size="xl"
          initialsOverride={founder.isPlaceholder ? "FO" : undefined}
          decorative
          className="mx-auto"
        />
        <h2 className="mt-5 font-display text-2xl font-semibold">{founder.name}</h2>
        <p className="mt-1 text-body text-on-brand/75">{founder.title}</p>
        {founder.isPlaceholder ? (
          <Badge variant="gold" className="mt-4">
            Content placeholder
          </Badge>
        ) : null}
        <p className="mt-4 text-caption text-on-brand/60">
          Real founder details are supplied by the organiser before launch.
        </p>
      </Card>

      <Card className="sm:p-8">
        <h2 className="text-heading-md text-ink-900">About the founder</h2>
        <p className="mt-3 whitespace-pre-line text-body-lg text-ink-600">{founder.bio}</p>
        {socials.length > 0 ? (
          <>
            <h3 className="mt-6 text-body font-semibold text-ink-900">Follow</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href!}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="rounded-full border border-on-brand/30 px-3 py-1.5 text-caption font-semibold text-gold-300 hover:border-gold-500"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <p className="mt-6 rounded-control border border-line bg-ivory-100 p-3 text-caption text-ink-600">
          This prototype does not invent founder facts. The bracketed placeholder text is
          intentional until the real biography is supplied.
        </p>
      </Card>
    </div>
  );
}
