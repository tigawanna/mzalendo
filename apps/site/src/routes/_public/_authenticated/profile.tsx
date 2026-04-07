import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useViewer } from "@/data-access-layer/auth/viewer";
import { RouterPendingComponent } from "@/lib/tanstack/router/RouterPendingComponent";
import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { MapPin, Shield, User } from "lucide-react";

export const Route = createFileRoute("/_public/_authenticated/profile")({
  component: ProfilePage,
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
  const { viewer, viewerQuery } = useViewer();
  const user = viewer.user;

  if (viewerQuery.isPending || !user) {
    return <RouterPendingComponent />;
  }

  const avatarUrl = user.image ?? "/blank-user.png";
  const created = user.createdAt ? format(new Date(user.createdAt), "PPP") : "—";

  return (
    <div className="flex h-full min-h-screen w-full flex-col gap-8 p-6 overflow-auto">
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

        <div className="card bg-base-200 shadow-md">
          <div className="card-body">
            <div className="flex items-center gap-3">
              <MapPin className="text-primary size-6" />
              <h2 className="card-title text-lg">Location</h2>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
