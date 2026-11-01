import {auth}  from "../auth"
 
export default async function UserAvatar() {
  const session = await auth()
 
  console.log('user avatar session')
  console.log(session)
  if (!session?.user) return null
  return (
    <div className="user-info">
      <img src={session.user.image ?? undefined} className="custom-box" alt="User Avatar" />
      <p className="user-name">{session.user.name} </p>
    </div>
  )
}