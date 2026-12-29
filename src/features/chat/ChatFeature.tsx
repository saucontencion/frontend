"use client";

import dynamic from "next/dynamic";
import ChatSkeleton from "./ChatSkeleton";

const ChatPeerShell = dynamic(() => import("./ChatPeerShell"), {
  ssr: false,
  loading: () => <ChatSkeleton />,
});

export default function ChatFeature() {
  return <ChatPeerShell />;
}
