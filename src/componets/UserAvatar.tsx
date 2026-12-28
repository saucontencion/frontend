import { auth } from "../auth";
import { getInitials } from "@/app/lib/avatar";
import AvatarImage from "./AvatarImage";

export default async function UserAvatar() {
  const session = await auth();

  if (!session?.user) return null;

  const initials = getInitials(session.user.name, session.user.email);

  return (
    <div className="user-info">
      <AvatarImage
        image={session.user.image}
        initials={initials}
        alt={`Avatar de ${session.user.name ?? session.user.email ?? "usuario"}`}
      />
      <p className="user-name">{session.user.name} </p>
    </div>
  );
}