import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import type { ContestantProfile, Registration } from "@/types/models";

function safeSocial(value: string | undefined): string | null {
  if (!value || value === "#") return null;
  return /^https?:\/\//i.test(value) ? value : null;
}

export function ContestantHero({
  profile,
  registration,
}: {
  profile: ContestantProfile;
  registration: Registration;
}) {
  const isOut = registration.status === "withdrawn" || registration.status === "disqualified";
  const socials = [
    { label: "Instagram", href: safeSocial(profile.socials.instagram) },
    { label: "X", href: safeSocial(profile.socials.x) },
    { label: "Facebook", href: safeSocial(profile.socials.facebook) },
  ].filter((item) => item.href);

  return (
    <Card className="sm:p-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <Avatar
          name={profile.displayName}
          gradient={profile.avatarGradient}
          src={profile.avatarUrl}
          size="xl"
          decorative
          className="mx-auto sm:mx-0"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-display-lg text-ink-900">{profile.displayName}</h1>
            {isOut ? (
              <Badge variant="danger" dot>
                {registration.status === "withdrawn" ? "Withdrawn" : "Disqualified"}
              </Badge>
            ) : null}
          </div>
          <p className="mt-1 text-body text-ink-600">
            {profile.age} · {profile.location}
          </p>
          <p className="mt-4 text-body-lg text-ink-900">{profile.bio}</p>
          <p className="mt-3 text-body text-ink-600">{profile.aboutMe}</p>

          {isOut ? (
            <div className="mt-4 rounded-control border border-danger/30 bg-danger/5 p-3 text-body text-ink-900">
              No longer in this edition.
              {registration.statusReason ? (
                <span className="mt-1 block text-caption text-ink-600">
                  Reason recorded: {registration.statusReason}
                </span>
              ) : null}
            </div>
          ) : null}

          {socials.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href!}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="rounded-full border border-line px-3 py-1.5 text-caption font-semibold text-accent hover:border-gold-500"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
