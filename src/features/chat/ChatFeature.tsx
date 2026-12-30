"use client";

import dynamic from "next/dynamic";
import ChatErrorBoundary from "./ChatErrorBoundary";
import ChatSkeleton from "./ChatSkeleton";

const ChatPeerShell = dynamic(() => import("./ChatPeerShell"), {
  ssr: false,
  loading: () => <ChatSkeleton />,
});

export default function ChatFeature() {
  return (
    <ChatErrorBoundary>
      <ChatPeerShell />
    </ChatErrorBoundary>
  );
}
