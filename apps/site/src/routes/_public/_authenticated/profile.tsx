import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useViewer } from "@/data-access-layer/auth/viewer";
import {
  useUpdateUserProfile,
  useUserProfile,
} from "@/data-access-layer/user-profiles/user-profile-query-options";
import { useAppForm } from "@/lib/tanstack/form";
import { RouterPendingComponent } from "@/lib/tanstack/router/RouterPendingComponent";
import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { MapPin, Pencil, Shield, User } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { ProfileWardSelect } from "./-components/ProfileWardSelect";

export const Route = createFileRoute("/_public/_authenticated/profile")({
  component: ProfilePage,
});

interface ProfileFormValues {
  displayName: string;
  bio: string;
  preferredLanguage: "en" | "sw";
  visibility: "public" | "private";
  wardId: number | null;
}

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
  const { data: profile } = useUserProfile();
  const updateProfile = useUpdateUserProfile();

  if (viewerQuery.isPending || !user) {
    return <RouterPendingComponent />;
  }

  const avatarUrl = user.image ?? "/blank-user.png";
  const created = user.createdAt ? format(new Date(user.createdAt), "PPP") : "—";

  return (
    <div className="flex h-full min-h-screen w-full flex-col gap-8 overflow-auto p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <Avatar className="border-base-300 size-20 rounded-xl border shadow-sm">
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
            {user.banned ? (
              <Badge variant="destructive">Account restricted</Badge>
            ) : null}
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

        <ProfileEditForm
          profile={profile}
          onSubmit={async (values) => {
            try {
              await updateProfile.mutateAsync(values);
              toast.success("Profile updated");
            } catch {
              toast.error("Failed to update profile");
            }
          }}
          isSubmitting={updateProfile.isPending}
        />
      </div>
    </div>
  );
}

interface ProfileEditFormProps {
  profile: {
    displayName: string | null;
    bio: string | null;
    preferredLanguage: string | null;
    visibility: string;
    wardId: number | null;
  } | null;
  onSubmit: (values: ProfileFormValues) => Promise<void>;
  isSubmitting: boolean;
}

function ProfileEditForm({ profile, onSubmit }: ProfileEditFormProps) {
  const form = useAppForm({
    defaultValues: {
      displayName: profile?.displayName ?? "",
      bio: profile?.bio ?? "",
      preferredLanguage: (profile?.preferredLanguage ?? "en") as "en" | "sw",
      visibility: (profile?.visibility ?? "public") as "public" | "private",
      wardId: profile?.wardId ?? null,
    } satisfies ProfileFormValues,
    onSubmit: async ({ value }) => {
      await onSubmit({
        ...value,
        displayName: value.displayName || "",
        bio: value.bio || "",
      });
    },
  });

  return (
    <form
      className="card bg-base-200 shadow-md md:col-span-2"
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <div className="card-body gap-6">
        <div className="flex items-center gap-3">
          <Pencil className="text-primary size-6" />
          <h2 className="card-title text-lg">Edit profile</h2>
        </div>
        <p className="text-base-content/60 text-sm">
          Customize how you appear and set your preferences
        </p>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <form.AppField
            name="displayName"
            validators={{
              onChange: z.string().max(100, "Max 100 characters"),
            }}
          >
            {(field) => (
              <field.TextField
                label="Display name"
                placeholder="How others see you"
              />
            )}
          </form.AppField>

          <form.AppField name="preferredLanguage">
            {(field) => (
              <field.SelectField
                label="Preferred language"
                items={[
                  { label: "English", value: "en" },
                  { label: "Swahili", value: "sw" },
                ]}
              />
            )}
          </form.AppField>

          <form.AppField
            name="bio"
            validators={{
              onChange: z.string().max(500, "Max 500 characters"),
            }}
          >
            {(field) => (
              <field.TextAreaField
                label="Bio"
                placeholder="Tell us a bit about yourself"
                className="md:col-span-2"
              />
            )}
          </form.AppField>

          <form.AppField name="visibility">
            {(field) => (
              <field.SelectField
                label="Profile visibility"
                items={[
                  { label: "Public", value: "public" },
                  { label: "Private", value: "private" },
                ]}
              />
            )}
          </form.AppField>

          <form.Field name="wardId">
            {(field) => (
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium">
                  <div className="flex items-center gap-2">
                    <MapPin className="size-4" />
                    Ward
                  </div>
                </label>
                <ProfileWardSelect
                  value={field.state.value}
                  onChange={(wardId: number | null) => field.handleChange(wardId)}
                />
              </div>
            )}
          </form.Field>
        </div>

        <div className="flex justify-end pt-2">
          <form.AppForm>
            <form.SubmitButton label="Save changes" />
          </form.AppForm>
        </div>
      </div>
    </form>
  );
}
