"use client";
import { useCallback, useContext, useEffect, useState, useRef, createContext, ReactNode } from "react";
import Peer from 'simple-peer';
import { io, Socket } from "socket.io-client";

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

  const inicializarPeer = useCallback((initiator: boolean) => {
    const p = new Peer({ initiator, trickle: false });

    p.on('error', (err: any) => console.log('error', err));

    p.on('signal', (data: any) => {
      console.log('SIGNAL', JSON.stringify(data));
      let signalpre = JSON.stringify(data);
      let dataSignal = signalpre.slice(0);
      sdpRef.current = dataSignal;
      if (socketRef.current) {
        console.log('emitiendo webrtcsignal');
        const data = {
          sdp: sdpRef.current,
          ongoingCall: { ...setongoingCallRef.current, isCaller: isCallerRef }
        };
        socketRef.current.emit('webrtcSignal', data);
      }
    });

    p.on('connect', () => {
      console.log('Peer CONNECT,se desactivara la escucha de socket webrtc');
      if (socket) { socket.off('webrtcSignal'); }
      p.send('whatever' + Math.random());
    });

    p.on('data', (data: any) => {
      console.log('data: ' + data);
      setPeerOnData(prev => [...prev, { sender: 'remote', text: data.toString() }]);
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
    if (!peerRef.current) {
      console.log('no hay peer activo, inicia una llamada primero');
      return;
    }
    peerRef.current.send(mensaje);
    setPeerOnData(prev => [...prev, { sender: 'yo', text: mensaje }]);
  }, []);

  const handleCall = useCallback((onlineUser: any) => {
    setCalledEnd(false);
    if (!socketRef.current) return;
    const participants = { caller: socketRef.current.id, reciver: onlineUser.socketId };
    setongoingCallRef.current = { participants, isRinging: false };
    socketRef.current?.emit('call', participants);
  }, []);

  const onInComingCall = useCallback((participants: any) => {
    setongoingCallRef.current = { participants, isRinging: true };
    setongoingCall({ participants, isRinging: true });
  }, []);

  const handleJoinCall = useCallback((ongoingCall: any) => {
    setongoingCallRef.current = { ...ongoingCall, isRinging: false };
    setongoingCall({ ...ongoingCall, isRinging: false });
    socketRef.current.emit('answerCall', ongoingCall);
  }, []);

  const onAnswerCall = useCallback((ongoingCall: any) => {
    isCallerRef.current = true;
    setongoingCallRef.current = { ...ongoingCall, isCaller: isCallerRef };
    emitSignal(true);
  }, [emitSignal]);

  const handleHungup = useCallback(() => {
    setongoingCall(null);
    setongoingCallRef.current = null;
    isCallerRef.current = false;
  }, []);

  useEffect(() => {
    const initializeSocket = async () => {
      const socketInstance = io();
      console.log('seteando socket', socketInstance);

      socketRef.current = socketInstance;
      setSocket(socketInstance);
    };

    if (!socketRef.current) {
      initializeSocket();
    }

    if (socket && !isSocketConnected) {
      socket.connect();
    }

    const onConnect = () => {
      setIsSocketConnected(true);
      console.log("CONNECTED AL SOCKET");
    };

    const onDisconnect = () => {
      setIsSocketConnected(false);
      console.log("DISCONNECTED");
    };

    const handleConnect = () => {
      console.log('llamado onConnect desde el evento onConnect');
      onConnect();
    };

    if (socket) {
      console.log("🟡 Registrando listener 'connect'");
      socket.on("connect", handleConnect);
      socket.on("disconnect", onDisconnect);
    }
    if (socketRef.current?.connected && !isSocketConnected) {
      console.log("⚡ Chrome: conexión síncrona detectada");
      socketRef.current.on("connectE", onConnect);
      socketRef.current.emit("connectE");
    }

    return () => {
      if (socket) {
        socket.off("connect", handleConnect);
        socket.off("disconnect", onDisconnect);
        if (socketRef.current) {
          socketRef.current.off("connectE", onConnect);
        }
      }
    };
  }, [socket, isSocketConnected]);

  useEffect(() => {
    console.log('se activo handle incoming');

    if (socket && isSocketConnected) {
      socket.on('webrtcSignal', (incomingSignal: any) => {
        console.log('Received WebRTC signal', incomingSignal);
        sdpRef.current = incomingSignal.sdp;
        participantesRef.current = incomingSignal.participants;
        if (!peerRef.current) {
          console.log('en el useeffect peerref no existe', peerRef.current);
          inicializarPeer(false);
          setTimeout(() => {
            peerRef.current.signal(incomingSignal.sdp);
          }, 1000);
        } else {
          peerRef.current.signal(incomingSignal.sdp);
        }
      });

      return () => {
        socket.off('webrtcSignal');
      };
    }
  }, [socket, isSocketConnected, inicializarPeer]);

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

    return () => {
      socket.off('incommingCall', onInComingCall);
      socket.off('answerCall', onAnswerCall);
    };
  }, [socket, isSocketConnected, onInComingCall, onAnswerCall]);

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