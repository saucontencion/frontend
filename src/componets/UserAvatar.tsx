import { auth } from "../auth"
 
export default async function UserAvatar() {
  const session = await auth()
 
  console.log('user avatar session')
  console.log(session)
  if (!session?.user) return null
  return (
    <div>
      <img src={session.user.image} alt="User Avatar" />
    </div>
  )
}