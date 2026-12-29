"use client";
import { useCallback, useContext, useEffect, useState, useRef, createContext, ReactNode } from "react";
import Peer from 'simple-peer';
import { io, Socket } from "socket.io-client";

// El signaling vive en Nest; el cliente obtiene un JWT { sub } efímero del BFF.
const SOCKET_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/api\/v1\/?$/, "") ||
  undefined;

// Config de ICE para redes reales (STUN/TURN) configurable por entorno.
const splitUrls = (value?: string) =>
  (value ?? "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);

const ICE_SERVERS: RTCIceServer[] = (() => {
  const servers: RTCIceServer[] = [];
  const stunUrls = splitUrls(
    process.env.NEXT_PUBLIC_STUN_URLS || "stun:stun.l.google.com:19302",
  );
  if (stunUrls.length > 0) servers.push({ urls: stunUrls });

  const turnUrls = splitUrls(
    process.env.NEXT_PUBLIC_TURN_URLS || process.env.NEXT_PUBLIC_TURN_URL,
  );
  if (turnUrls.length > 0) {
    servers.push({
      urls: turnUrls,
      username: process.env.NEXT_PUBLIC_TURN_USERNAME,
      credential: process.env.NEXT_PUBLIC_TURN_CREDENTIAL,
    });
  }
  return servers;
})();

export type OnlineUser = { socketId: string; name?: string };

export const PeerContext = createContext<any>(null);

export const ContextProvider = (props: { children: ReactNode }) => {
  const [peer, setPeer] = useState<any>(null);

  const [socket, setSocket] = useState<Socket | null>(null);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[] | null>(null);
  const [peerOnData, setPeerOnData] = useState<any[]>([]);
  const [calledEnd, setCalledEnd] = useState(true);
  const [ongoingCall, setongoingCall] = useState<any>(null);
  const peerRef = useRef<any>(null);
  const sdpRef = useRef<any>(null);
  const socketRef = useRef<any>(null);
  const participantesRef = useRef<any>(null);
  const initiatorRef = useRef(false);
  const setongoingCallRef = useRef<any>(null);
  const isCallerRef = useRef(false);
  const remoteNameRef = useRef<string>("");
  const signalTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearSignalTimeout = useCallback(() => {
    if (signalTimeoutRef.current) {
      clearTimeout(signalTimeoutRef.current);
      signalTimeoutRef.current = null;
    }
  }, []);

  const inicializarPeer = useCallback((initiator: boolean) => {
    const p = new Peer({
      initiator,
      trickle: false,
      config: { iceServers: ICE_SERVERS },
    });

    p.on('error', (err: any) => console.log('error', err));

    p.on('signal', (data: any) => {
      let signalpre = JSON.stringify(data);
      let dataSignal = signalpre.slice(0);
      sdpRef.current = dataSignal;
      if (socketRef.current) {
        const data = {
          sdp: sdpRef.current,
          ongoingCall: { ...setongoingCallRef.current, isCaller: isCallerRef.current }
        };
        socketRef.current.emit('webrtcSignal', data);
      }
    });

    p.on('connect', () => {
      if (socket) { socket.off('webrtcSignal'); }
      p.send('whatever' + Math.random());
    });

    p.on('data', (data: any) => {
      setPeerOnData(prev => [...prev, { sender: remoteNameRef.current || 'Remoto', text: data.toString() }]);
    });

    setPeer(p);
    peerRef.current = p;
  }, [peer, socket]);

  const emitSignal = useCallback((initiator: boolean) => {
    if (!peerRef.current) {
      initiatorRef.current = initiator;
      inicializarPeer(initiator);
      return;
    }
    peerRef.current.signal(sdpRef.current);
  }, [inicializarPeer]);

  const emitPData = useCallback((mensaje: string) => {
    const currentPeer = peerRef.current;
    if (!currentPeer || currentPeer.destroyed || !currentPeer.connected) {
      console.log('no hay peer conectado, inicia una llamada primero');
      return;
    }
    currentPeer.send(mensaje);
    setPeerOnData(prev => [...prev, { sender: 'yo', text: mensaje }]);
  }, []);

  const cleanupCall = useCallback(() => {
    clearSignalTimeout();
    const currentPeer = peerRef.current;
    peerRef.current = null;
    if (currentPeer) {
      currentPeer.removeAllListeners?.();
      currentPeer.destroy();
    }
    setPeer(null);
    sdpRef.current = null;
    participantesRef.current = null;
    setongoingCallRef.current = null;
    isCallerRef.current = false;
    remoteNameRef.current = "";
    setongoingCall(null);
    setPeerOnData([]);
  }, [clearSignalTimeout]);

  const handleCall = useCallback((onlineUser: any) => {
    setCalledEnd(false);
    if (!socketRef.current) return;
    const participants = { caller: socketRef.current.id, reciver: onlineUser.socketId };
    remoteNameRef.current = onlineUser.name || "Remoto";
    const call = { participants, name: remoteNameRef.current, isRinging: false, status: "calling" as const };
    setPeerOnData([]);
    setongoingCallRef.current = call;
    setongoingCall(call);
    socketRef.current.emit('call', participants);
  }, []);

  const onInComingCall = useCallback((payload: any) => {
    const participants = { caller: payload.caller, reciver: payload.reciver };
    remoteNameRef.current = payload.name || "Remoto";
    const call = { participants, name: remoteNameRef.current, isRinging: true, status: "incoming" as const };
    setPeerOnData([]);
    setongoingCallRef.current = call;
    setongoingCall(call);
  }, []);

  const handleJoinCall = useCallback((ongoingCall: any) => {
    const call = {
      ...ongoingCall,
      isRinging: false,
      status: "active" as const,
    };
    setongoingCallRef.current = call;
    setongoingCall(call);
    socketRef.current.emit('answerCall', { ...ongoingCall, ...call });
  }, []);

  const onAnswerCall = useCallback((ongoingCall: any) => {
    isCallerRef.current = true;
    const call = {
      ...ongoingCall,
      name: remoteNameRef.current || ongoingCall.name,
      isRinging: false,
      status: "active" as const,
      isCaller: true,
    };
    setongoingCallRef.current = call;
    setongoingCall(call);
    emitSignal(true);
  }, [emitSignal]);

  const handleHungup = useCallback(() => {
    const current = setongoingCallRef.current;
    const participants = current?.participants;
    const socketInstance = socketRef.current;
    if (participants && socketInstance?.connected) {
      const myId = socketInstance.id;
      if (participants.caller === myId || participants.reciver === myId) {
        socketInstance.emit('hangup', { participants });
      }
    }
    cleanupCall();
  }, [cleanupCall]);

  const onRemoteHangup = useCallback(() => {
    cleanupCall();
  }, [cleanupCall]);

  useEffect(() => {
    let cancelled = false;
    let createdSocket: Socket | null = null;

    const initializeSocket = async () => {
      try {
        const res = await fetch("/api/chat/token", { cache: "no-store" });
        if (!res.ok) {
          console.log("sin sesión: no se conecta al signaling");
          return;
        }
        const { token } = await res.json();
        // Evita crear dos sockets con el doble montaje de StrictMode o si
        // otro efecto ya inicializó la conexión mientras se pedía el token.
        if (cancelled || socketRef.current) return;
        const socketInstance = io(SOCKET_URL, { auth: { token } });

        socketRef.current = socketInstance;
        createdSocket = socketInstance;
        setSocket(socketInstance);
      } catch (err) {
        console.error("no se pudo obtener token de signaling", err);
      }
    };

    if (!socketRef.current) {
      initializeSocket();
    }

    return () => {
      cancelled = true;
      if (createdSocket) {
        createdSocket.disconnect();
        if (socketRef.current === createdSocket) socketRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!socket) return;

    const onConnect = () => {
      setIsSocketConnected(true);
      console.log("CONNECTED AL SOCKET");
    };

    const onDisconnect = () => {
      setIsSocketConnected(false);
      console.log("DISCONNECTED");
    };

    console.log("🟡 Registrando listener 'connect'");
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    if (socket.connected) {
      onConnect();
    } else {
      socket.connect();
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, [socket]);

  useEffect(() => {
    if (socket && isSocketConnected) {
      socket.on('webrtcSignal', (incomingSignal: any) => {
        if (!setongoingCallRef.current) return;
        sdpRef.current = incomingSignal.sdp;
        participantesRef.current = incomingSignal.participants;
        if (!peerRef.current) {
          inicializarPeer(false);
          clearSignalTimeout();
          signalTimeoutRef.current = setTimeout(() => {
            signalTimeoutRef.current = null;
            const currentPeer = peerRef.current;
            if (!currentPeer || currentPeer.destroyed) return;
            currentPeer.signal(incomingSignal.sdp);
          }, 1000);
        } else if (!peerRef.current.destroyed) {
          peerRef.current.signal(incomingSignal.sdp);
        }
      });

      return () => {
        clearSignalTimeout();
        socket.off('webrtcSignal');
      };
    }
  }, [socket, isSocketConnected, inicializarPeer, clearSignalTimeout]);

  useEffect(() => {
    if (!socket || !isSocketConnected) return;
    socket.emit('addNewUser', socketRef.current.id, isSocketConnected);
    socket.on('getUsers', (res: any) => {
      setOnlineUsers(res);
    });

    return () => {
      setOnlineUsers(null);
      socket.off('getUsers');
    };
  }, [socket, isSocketConnected]);

  useEffect(() => {
    if (socket && isSocketConnected) {
      socket.on('call', () => { });
    }
  }, [socket, isSocketConnected]);

  useEffect(() => {
    if (!socket || !isSocketConnected) return;

    socket.on('incommingCall', onInComingCall);
    socket.on('answerCall', onAnswerCall);
    socket.on('hangup', onRemoteHangup);

    return () => {
      socket.off('incommingCall', onInComingCall);
      socket.off('answerCall', onAnswerCall);
      socket.off('hangup', onRemoteHangup);
    };
  }, [socket, isSocketConnected, onInComingCall, onAnswerCall, onRemoteHangup]);

  useEffect(() => {
    let timeout: any;
    if (calledEnd) {
      timeout = setTimeout(() => {
        setCalledEnd(false);
      }, 2000);
    }

    return () => {
      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [calledEnd]);

  return (
    <PeerContext.Provider
      value={{
        socket,
        peerOnData,
        onlineUsers,
        ongoingCall,
        emitPData,
        handleCall,
        handleJoinCall,
        handleHungup,
      }}
      {...props}
    />
  );
};

export const useContextHook = () => {
  const context = useContext(PeerContext);
  if (!context) {
    throw new Error('useSocket debe utilizar dentro de un socketprovider');
  }
  return context;
};