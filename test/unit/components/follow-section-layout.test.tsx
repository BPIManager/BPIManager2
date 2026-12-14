import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import FollowSection from "@/components/partials/common/FollowSection";

vi.mock("@/contexts/users/UserContext", () => ({
  useUser: () => ({ fbUser: { uid: "me" } }),
}));
vi.mock("@/hooks/users/useIsOwnProfile", () => ({
  useIsOwnProfile: () => true,
}));
vi.mock("@/hooks/common/useTranslation", () => ({
  useTranslation: () => ({ t: () => "編集" }),
}));
vi.mock("@/components/partials/modal/AccountSettings", () => ({
  default: () => null,
}));

it("keeps the profile edit button at the sidebar's requested height and width", () => {
  const html = renderToStaticMarkup(
    <FollowSection
      userId="me"
      relationship={{ isFollowing: false, isFollowed: false, isSelf: true, isMutual: false, isFollowedBy: false }}
      className="h-8 w-auto min-w-25 px-4 text-[13px] font-bold"
    />,
  );
  const buttonClasses = html.match(/<button\b[^>]*class="([^"]*)"/)?.[1].split(" ");
  expect(buttonClasses).toContain("h-8");
  expect(buttonClasses).toContain("w-auto");
  expect(buttonClasses).not.toContain("h-9");
  expect(buttonClasses).not.toContain("w-full");
  expect(html).toContain("編集");
});
