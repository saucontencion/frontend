import Provider from "@/providers/SocketProviders";
import Chat from "@/componets/simple-peer/Chat";
import ListOnlineUsers from "@/componets/simple-peer/listOnlineUsers";
import CallNotification from "@/componets/simple-peer/CallNotification";

export default function ChatPeer() {
  return (
    <Provider>
      <CallNotification />
      <div className="container py-4 animate-fade-in">
        <div className="row justify-content-center g-4">
          <div className="col-lg-4">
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