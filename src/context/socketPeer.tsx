"use client";
import { useCallback, useContext, useEffect, useState, useRef, createContext, ReactNode } from "react";
import type { Instance as PeerInstance, SignalData, SimplePeerData } from 'simple-peer';
import { io, Socket } from "socket.io-client";

const getSignalType = (rawSdp: unknown): string | null => {
  try {
    const parsed = typeof rawSdp === "string" ? JSON.parse(rawSdp) : rawSdp;
    return (parsed as { type?: string })?.type ?? null;
  } catch {
    return null;
  }
};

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

export type PeerMessage = { sender: string; text: string };

type CallParticipants = { caller?: string | null; reciver?: string | null };

export type OngoingCall = {
  participants: CallParticipants;
  name: string;
  avatar?: string;
  isRinging: boolean;
  status: "calling" | "incoming" | "active";
  isCaller: boolean;
};

export type PeerContextValue = {
  socket: Socket | null;
  peerConnected: boolean;
  peerOnData: PeerMessage[];
  onlineUsers: OnlineUser[] | null;
  ongoingCall: OngoingCall | null;
  emitPData: (m: string) => void;
  handleCall: (u: OnlineUser) => void;
  handleJoinCall: (c: OngoingCall) => void;
  handleHungup: () => void;
  peerLoadError: string | null;
};

type IncomingCallPayload = {
  caller?: string | null;
  reciver?: string | null;
  name?: string;
};

type AnswerCallPayload = Partial<Omit<OngoingCall, "participants" | "name">> & {
  participants?: CallParticipants;
  name?: string;
};

type IncomingSignal = {
  sdp: string | SignalData;
  ongoingCall?: { participants?: CallParticipants; isCaller?: boolean };
};

export const PeerContext = createContext<PeerContextValue | null>(null);

export const ContextProvider = (props: { children: ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[] | null>(null);
  const [peerOnData, setPeerOnData] = useState<PeerMessage[]>([]);
  const [peerConnected, setPeerConnected] = useState(false);
  const [calledEnd, setCalledEnd] = useState(true);
  const [ongoingCall, setongoingCall] = useState<OngoingCall | null>(null);
  const [peerLoadError, setPeerLoadError] = useState<string | null>(null);
  const peerRef = useRef<PeerInstance | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const ongoingCallRef = useRef<OngoingCall | null>(null);
  const remoteNameRef = useRef<string>("");
  const peerIsInitiatorRef = useRef(false);
  const answerAppliedRef = useRef(false);
  const creatingPeerRef = useRef(false);
  const generationRef = useRef(0);
  const pendingSignalsRef = useRef<unknown[]>([]);

  const destroyPeer = useCallback(() => {
    generationRef.current += 1;
    creatingPeerRef.current = false;
    pendingSignalsRef.current = [];
    const current = peerRef.current;
    peerRef.current = null;
    peerIsInitiatorRef.current = false;
    answerAppliedRef.current = false;
    if (current) {
      current.removeAllListeners?.();
      current.destroy();
    }
    setPeerConnected(false);
    setPeerLoadError(null);
  }, []);

  const createPeer = useCallback(async (
    initiator: boolean,
    initialSignal?: unknown,
  ): Promise<PeerInstance | null> => {
    if (creatingPeerRef.current) return null;

    destroyPeer();
    const generation = generationRef.current;
    const callAtStart = ongoingCallRef.current;
    creatingPeerRef.current = true;

    try {
      const { default: Peer } = await import("simple-peer");
      if (
        generation !== generationRef.current ||
        !callAtStart ||
        ongoingCallRef.current !== callAtStart
      ) {
        return null;
      }

      const p = new Peer({
        initiator,
        trickle: false,
        config: { iceServers: ICE_SERVERS },
      });

      peerRef.current = p;
      peerIsInitiatorRef.current = initiator;
      answerAppliedRef.current = false;

      p.on('error', (err: Error) => console.log('error', err));

      p.on('signal', (data: SignalData) => {
        if (peerRef.current !== p) return;
        const current = ongoingCallRef.current;
        const socketInstance = socketRef.current;
        if (!current || !socketInstance) return;
        socketInstance.emit('webrtcSignal', {
          sdp: JSON.stringify(data),
          ongoingCall: { ...current, isCaller: initiator },
        });
      });

      p.on('connect', () => {
        if (peerRef.current === p) {
          setPeerConnected(true);
        }
      });

      p.on('data', (data: SimplePeerData) => {
        if (peerRef.current !== p) return;
        setPeerOnData(prev => [...prev, { sender: remoteNameRef.current || 'Remoto', text: data.toString() }]);
      });

      const applySignal = (rawSdp: unknown) => {
        const type = getSignalType(rawSdp);
        if (type === "answer") {
          if (!peerIsInitiatorRef.current || answerAppliedRef.current) return;
          answerAppliedRef.current = true;
        } else if (type !== "offer") {
          return;
        }
        try {
          p.signal(rawSdp as SignalData);
        } catch (err) {
          console.log(`error al aplicar ${type}`, err);
        }
      };

      if (initialSignal !== undefined) applySignal(initialSignal);
      const pending = pendingSignalsRef.current.splice(0);
      for (const rawSdp of pending) applySignal(rawSdp);

      return p;
    } catch (err) {
      console.error("error al cargar simple-peer", err);
      if (generation === generationRef.current) {
        setPeerLoadError("No se pudo cargar la llamada. Recargá la página.");
      }
      return null;
    } finally {
      if (generation === generationRef.current) {
        creatingPeerRef.current = false;
      }
    }
  }, [destroyPeer]);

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
    destroyPeer();
    ongoingCallRef.current = null;
    remoteNameRef.current = "";
    setongoingCall(null);
    setPeerOnData([]);
  }, [destroyPeer]);

  const handleCall = useCallback((onlineUser: OnlineUser) => {
    setCalledEnd(false);
    const socketInstance = socketRef.current;
    if (!socketInstance) return;
    destroyPeer();
    const participants: CallParticipants = { caller: socketInstance.id, reciver: onlineUser.socketId };
    remoteNameRef.current = onlineUser.name || "Remoto";
    const call: OngoingCall = {
      participants,
      name: remoteNameRef.current,
      isRinging: false,
      status: "calling" as const,
      isCaller: true,
    };
    setPeerOnData([]);
    ongoingCallRef.current = call;
    setongoingCall(call);
    socketInstance.emit('call', participants);
  }, [destroyPeer]);

  const onInComingCall = useCallback((payload: IncomingCallPayload) => {
    const participants: CallParticipants = { caller: payload.caller, reciver: payload.reciver };
    remoteNameRef.current = payload.name || "Remoto";
    const call: OngoingCall = {
      participants,
      name: remoteNameRef.current,
      isRinging: true,
      status: "incoming" as const,
      isCaller: false,
    };
    setPeerOnData([]);
    ongoingCallRef.current = call;
    setongoingCall(call);
  }, []);

  const handleJoinCall = useCallback((incomingCall: OngoingCall) => {
    const socketInstance = socketRef.current;
    if (!socketInstance) return;
    const call: OngoingCall = {
      ...incomingCall,
      isRinging: false,
      status: "active" as const,
      isCaller: false,
    };
    ongoingCallRef.current = call;
    setongoingCall(call);
    socketInstance.emit('answerCall', { ...incomingCall, ...call });
  }, []);

  const onAnswerCall = useCallback((payload: AnswerCallPayload) => {
    const current = ongoingCallRef.current;
    if (!current) return;
    // Evita procesar dos veces la misma answer (doble click / evento duplicado).
    if (peerRef.current && !peerRef.current.destroyed) return;
    if (creatingPeerRef.current) return;

    const call: OngoingCall = {
      ...payload,
      participants: payload.participants ?? current.participants,
      name: remoteNameRef.current || payload.name || "Remoto",
      isRinging: false,
      status: "active" as const,
      isCaller: true,
    };
    ongoingCallRef.current = call;
    setongoingCall(call);
    // El llamador crea el peer initiator; su evento 'signal' emite la oferta.
    void createPeer(true);
  }, [createPeer]);

  const handleHungup = useCallback(() => {
    const current = ongoingCallRef.current;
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

  const handleIncomingSignal = useCallback((incomingSignal: IncomingSignal) => {
    const current = ongoingCallRef.current;
    if (!current || current.status !== "active") return;

    const incomingParticipants = incomingSignal?.ongoingCall?.participants;
    const currentParticipants = current.participants;
    if (!incomingParticipants || !currentParticipants) return;

    const same =
      incomingParticipants.caller === currentParticipants.caller &&
      incomingParticipants.reciver === currentParticipants.reciver;
    const reverse =
      incomingParticipants.caller === currentParticipants.reciver &&
      incomingParticipants.reciver === currentParticipants.caller;
    if (!same && !reverse) return;

    let parsed: (SignalData & { type?: string }) | undefined;
    try {
      parsed =
        typeof incomingSignal.sdp === "string"
          ? JSON.parse(incomingSignal.sdp)
          : incomingSignal.sdp;
    } catch {
      return;
    }
    if (!parsed?.type) return;

    if (parsed.type === "offer") {
      // Una oferta solo se aplica una vez al crear el peer receptor.
      if (peerRef.current && !peerRef.current.destroyed) return;
      if (creatingPeerRef.current) {
        // El módulo de simple-peer aún carga: guardar la oferta para aplicarla al crear el peer.
        if (!pendingSignalsRef.current.some((s) => getSignalType(s) === "offer")) {
          pendingSignalsRef.current.push(incomingSignal.sdp);
        }
        return;
      }
      void createPeer(false, incomingSignal.sdp);
      return;
    }

    if (parsed.type === "answer") {
      const p = peerRef.current;
      if (creatingPeerRef.current) {
        pendingSignalsRef.current.push(incomingSignal.sdp);
        return;
      }
      if (
        !p ||
        p.destroyed ||
        !peerIsInitiatorRef.current ||
        answerAppliedRef.current
      ) {
        return;
      }
      answerAppliedRef.current = true;
      try {
        p.signal(incomingSignal.sdp);
      } catch (err) {
        console.log('error al aplicar answer', err);
      }
    }
  }, [createPeer]);

  useEffect(() => {
    return () => {
      destroyPeer();
    };
  }, [destroyPeer]);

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
    if (!socket || !isSocketConnected) return;
    socket.on('webrtcSignal', handleIncomingSignal);

    return () => {
      socket.off('webrtcSignal', handleIncomingSignal);
    };
  }, [socket, isSocketConnected, handleIncomingSignal]);

  useEffect(() => {
    if (!socket || !isSocketConnected) return;
    socket.emit('addNewUser', socket.id, isSocketConnected);

    const onUsers = (res: OnlineUser[]) => {
      setOnlineUsers(res);
    };
    socket.on('getUsers', onUsers);

    return () => {
      setOnlineUsers(null);
      socket.off('getUsers', onUsers);
    };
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
    let timeout: ReturnType<typeof setTimeout> | undefined;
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
        peerConnected,
        peerOnData,
        onlineUsers,
        ongoingCall,
        emitPData,
        handleCall,
        handleJoinCall,
        handleHungup,
        peerLoadError,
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
