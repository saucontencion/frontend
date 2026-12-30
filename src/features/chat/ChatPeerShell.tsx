"use client";

import Provider from "@/providers/SocketProviders";
import Chat from "@/components/simple-peer/Chat";
import ListOnlineUsers from "@/components/simple-peer/listOnlineUsers";
import ContactsManager from "@/components/simple-peer/ContactsManager";
import CallNotification from "@/components/simple-peer/CallNotification";

export default function ChatPeerShell() {
  return (
    <Provider>
      <CallNotification />
      <div className="container py-4 animate-fade-in">
        <div className="row justify-content-center g-4">
          <div className="col-lg-4">
            <ContactsManager />
            <ListOnlineUsers />
          </div>
          <div className="col-lg-8">
            <Chat />
          </div>
        </div>
      </div>
    </Provider>
  );
}
