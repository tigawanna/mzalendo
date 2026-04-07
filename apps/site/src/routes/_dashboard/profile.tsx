import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useViewer } from "@/data-access-layer/auth/viewer";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { format } from "date-fns";
import {
  Calendar,
  Clock,
  Heart,
  KeyRound,
  MapPin,
  Monitor,
  Shield,
  Truck,
  User,
} from "lucide-react";

export const Route = createFileRoute("/_dashboard/profile")({
  component: ProfilePage,
  beforeLoad: async ({ context, location }) => {
    if (typeof window !== "undefined" && !context.viewer?.user) {
      throw redirect({ to: "/auth", search: { returnTo: location.pathname } });
    }
  },

});

function ProfileRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="border-base-300 flex flex-col gap-1 border-b py-3 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-base-content/60 text-sm">{label}</span>
      <div className="text-sm font-medium wrap-break-word text-end">{value}</div>
    </div>
  );
}

function ProfilePage() {
  const { viewer } = useViewer();
  const user = viewer.user;
  const session = viewer.session;

  if (!user) {
    return (
      <div className="flex h-full w-full flex-col gap-8 p-6">
        <h1 className="text-3xl font-bold">My Profile</h1>
        <p className="text-base-content/70">
          We could not load your account details. Try signing in again.
        </p>
      </div>
    );
  }

  const avatarUrl = user.image ?? "/blank-user.png";
  const created = user.createdAt ? format(new Date(user.createdAt), "PPP") : "—";
  const sessionExpires = session?.expiresAt ? format(new Date(session.expiresAt), "PPP p") : "—";
  const sessionCreated = session?.createdAt ? format(new Date(session.createdAt), "PPP p") : "—";

  return (
    <div className="flex h-full w-full flex-col gap-8 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <Avatar className="size-20 rounded-xl border border-base-300 shadow-sm">
          <AvatarImage src={avatarUrl} alt={user.name} />
          <AvatarFallback className="rounded-xl text-lg">
            {user.name?.slice(0, 2) ?? "?"}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-3xl font-bold">{user.name}</h1>
          <p className="text-base-content/70 mt-1">{user.email}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {user.emailVerified ? (
              <Badge variant="secondary">Email verified</Badge>
            ) : (
              <Badge variant="outline">Email not verified</Badge>
            )}
            {user.role ? (
              <Badge variant="outline" className="gap-1 capitalize">
                <Shield className="size-3" />
                {user.role}
              </Badge>
            ) : null}
            {user.banned ? <Badge variant="destructive">Account restricted</Badge> : null}
          </div>
        </div>
      </div>

      <div className="grid w-full max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
        <div className="card bg-base-200 shadow-md md:col-span-2">
          <div className="card-body">
            <div className="flex items-center gap-3">
              <User className="text-primary size-6" />
              <h2 className="card-title text-lg">Personal information</h2>
            </div>
            <p className="text-base-content/60 text-sm">
              From your sign-in provider and account record
            </p>
            <div className="bg-base-100 mt-4 rounded-lg px-4">
              <ProfileRow label="Full name" value={user.name} />
              <ProfileRow label="Email" value={user.email} />
              <ProfileRow
                label="User ID"
                value={<span className="font-mono text-xs">{user.id}</span>}
              />
              <ProfileRow label="Member since" value={created} />
            </div>
          </div>
        </div>

        <div className="card bg-base-200 shadow-md md:col-span-2">
          <div className="card-body">
            <div className="flex items-center gap-3">
              <KeyRound className="text-primary size-6" />
              <h2 className="card-title text-lg">Current session</h2>
            </div>
            <p className="text-base-content/60 text-sm">This browser session from Better Auth</p>
            <div className="bg-base-100 mt-4 rounded-lg px-4">
              <ProfileRow
                label="Session ID"
                value={session?.id ? <span className="font-mono text-xs">{session.id}</span> : "—"}
              />
              <ProfileRow
                label="Signed in"
                value={
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="text-base-content/50 size-3.5 shrink-0" />
                    {sessionCreated}
                  </span>
                }
              />
              <ProfileRow
                label="Expires"
                value={
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="text-base-content/50 size-3.5 shrink-0" />
                    {sessionExpires}
                  </span>
                }
              />
              {session?.ipAddress ? (
                <ProfileRow label="IP address" value={session.ipAddress} />
              ) : null}
              {session?.userAgent ? (
                <ProfileRow
                  label="Device"
                  value={
                    <span className="inline-flex items-start gap-1.5 text-start">
                      <Monitor className="text-base-content/50 mt-0.5 size-3.5 shrink-0" />
                      <span className="max-w-md">{session.userAgent}</span>
                    </span>
                  }
                />
              ) : null}
              {session?.impersonatedBy ? (
                <ProfileRow
                  label="Impersonated by"
                  value={<span className="font-mono text-xs">{session.impersonatedBy}</span>}
                />
              ) : null}
            </div>
          </div>
        </div>

        <div className="card bg-base-200 shadow-md">
          <div className="card-body">
            <div className="flex items-center gap-3">
              <MapPin className="text-primary size-6" />
              <h2 className="card-title text-lg">Location</h2>
            </div>
            <p className="text-base-content/60 text-sm">Your area for nearby kitchen discovery</p>
            <div className="bg-base-300 mt-4 flex min-h-24 items-center justify-center rounded-lg">
              <span className="text-base-content/40 text-sm">
                Not stored in your auth profile yet
              </span>
            </div>
          </div>
        </div>

        <div className="card bg-base-200 shadow-md">
          <div className="card-body">
            <div className="flex items-center gap-3">
              <Heart className="text-primary size-6" />
              <h2 className="card-title text-lg">Food preferences</h2>
            </div>
            <p className="text-base-content/60 text-sm">
              Cuisine types, dietary restrictions, allergies
            </p>
            <div className="bg-base-300 mt-4 flex min-h-24 items-center justify-center rounded-lg">
              <span className="text-base-content/40 text-sm">
                Not stored in your auth profile yet
              </span>
            </div>
          </div>
        </div>

        <div className="card bg-base-200 shadow-md md:col-span-2">
          <div className="card-body">
            <div className="flex items-center gap-3">
              <Truck className="text-primary size-6" />
              <h2 className="card-title text-lg">Delivery addresses</h2>
            </div>
            <p className="text-base-content/60 text-sm">Saved addresses for quick ordering</p>
            <div className="bg-base-300 mt-4 flex min-h-24 items-center justify-center rounded-lg">
              <span className="text-base-content/40 text-sm">
                Not stored in your auth profile yet
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
