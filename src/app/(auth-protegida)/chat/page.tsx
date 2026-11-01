import Provider from "@/providers/SocketProviders";
import Chat from "@/componets/simple-peer/Chat";
import ListOnlineUsers from "../../../componets/simple-peer/listOnlineUsers.mjs";
import CallNotification from "../../../componets/simple-peer/CallNotification.mjs";

export default function ChatPeer() {
  return (
    <Provider>
      <CallNotification />
      <ListOnlineUsers />
      <Chat />
    </Provider>
  );
}
