import PersonalSite from "@/components/PersonalSite";

// Build static HTML at build-time; revalidate periodically if you want
export const dynamic = "force-static";

export default function Page() {
  return <PersonalSite />;
}
