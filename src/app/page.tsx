import ButtonAuth from "@/componets/ButtonAuth"
import { SignInResend } from "@/componets/siginresend"
import SignIn from "@/componets/signin"
import UserAvatar from "@/componets/UserAvatar"
import Link from "next/link"
import style from "./page.module.css"

const Homepage = ()=>{
  return (
    <div className={style.main} >
      <h1 className="text-primary header">Home Page</h1>
      <ButtonAuth />
      <SignIn />
      <div className={`${style.ctas}`} >
        < UserAvatar />
      </div>
      <div>
        <Link href="/chat"> ir al chat</Link>
        <br></br>
        <Link href="/perfil-privado"> ir al perfil-privado</Link>
      </div>
      <div>
        <SignInResend />
      </div>
    </div>
  )
}
export default Homepage