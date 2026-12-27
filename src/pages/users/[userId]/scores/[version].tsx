import type { ComponentProps } from "react";
import UserPage from "../../[userId]";

export { getServerSideProps } from "../../[userId]";

export default function UserScorePage({
  head,
}: Pick<ComponentProps<typeof UserPage>, "head">) {
  return <UserPage head={head} defaultView="songs" />;
}
