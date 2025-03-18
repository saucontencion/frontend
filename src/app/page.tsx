import ButtonAuth from "@/componets/ButtonAuth"
import { SignInResend } from "@/componets/siginresend"
import SignIn from "@/componets/signin"
import UserAvatar from "@/componets/UserAvatar"
import Link from "next/link"

const Homepage = ()=>{
  return (
    <div>
      <h1 className="text-primary">Home Page</h1>
      <ButtonAuth />
      <SignIn />
      <div>
        <h1> el avatar por aca</h1>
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