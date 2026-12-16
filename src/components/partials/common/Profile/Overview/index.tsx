"use client";

import { Fragment, type ReactNode } from "react";
import { useStaticProfile } from "@/contexts/profile/ProfileContext";
import { normalizeProfileSections } from "@/utils/profile/settings";
import { HIDDEN_PROFILE_SECTIONS } from "@/constants/profile/settings";
import type { ProfileSectionKey } from "@/types/users/profileSettings";

/** 概要ページのセクションを、ユーザーが決めた順番で、表示にしたものだけ並べる */
const ProfileOverviewSections = ({
  sections,
}: {
  sections: Record<ProfileSectionKey, ReactNode>;
}) => {
  const { profile } = useStaticProfile();
  const order = profile.settings?.sections ?? normalizeProfileSections(null);
  return (
    <>
      {order
        .filter((s) => s.visible && !HIDDEN_PROFILE_SECTIONS.includes(s.key))
        .map((s) => (
          <Fragment key={s.key}>{sections[s.key]}</Fragment>
        ))}
    </>
  );
};

export default ProfileOverviewSections;
