import RoomChat from "./roomChat"
import Provider from "@/providers/SocketProviders";
import Chat from '../../../componets/simple-peer/chat.mjs';
import ListOnlineUsers from '../../../componets/simple-peer/listOnlineUsers.mjs'
import CallNotification from '../../../componets/simple-peer/CallNotification.mjs'


export default function ChatPeer() {
  return (
        <Provider>
          <RoomChat/>
          <CallNotification/>
          <ListOnlineUsers/> 
          <Chat/>
        </Provider>
  );
}
