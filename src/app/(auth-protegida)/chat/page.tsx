import type { Metadata } from "next";
import ChatFeature from "@/features/chat/ChatFeature";

export const metadata: Metadata = {
  title: "Chat",
};

export default function ChatPeer() {
  return <ChatFeature />;
}
