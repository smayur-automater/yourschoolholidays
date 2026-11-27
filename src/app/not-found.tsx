import { EmptyState } from "@/components/ui/States";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <EmptyState
        icon="🧭"
        title="We couldn't find that page"
        description="The link might be broken, or the activity may no longer be available."
        actions={
          <>
            <ButtonLink href="/" variant="outline" size="sm">
              Go home
            </ButtonLink>
            <ButtonLink href="/explore" size="sm">
              Explore activities
            </ButtonLink>
          </>
        }
      />
    </div>
  );
}
