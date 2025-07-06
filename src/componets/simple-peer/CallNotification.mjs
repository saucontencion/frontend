'use client'
import { useContextHook } from "../../context/socketPeer.mjs"
import style from "./CallNotification.module.css"
function CallNotification() {
    const {ongoingCall, handleJoinCall, handleHungup,} = useContextHook()
    if(!ongoingCall?.isRinging) return
  return (
    <div className={`absolute ${style.wrapper} `}  >
        <div className={style.card}>
            <div className={style.header} >
                no tengo nada adentro
            </div>
            <p className={style.message} >Someone is calling...</p>
            <div className={style.actions}>
                <button onClick={() => { 
                    handleJoinCall(ongoingCall)}} className={style.acceptButton} >
                    Accept
                </button>
                <button  onClick={()=>handleHungup({ongoingCall: ongoingCall ? ongoingCall: undefined, isEmitHangup: true})} className={style.declineButton} >
                    Decline
                </button>
            </div>
        </div>
    </div>
  )
}

export default CallNotification
