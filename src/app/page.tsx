import ButtonAuth from "@/componets/ButtonAuth"
import SignIn from "@/componets/signin"

const Homepage = ()=>{
  return (
    <div>
      <h1 className="text-primary">Home Page</h1>
      <ButtonAuth />
      <SignIn />
    </div>
  )
}
export default Homepage