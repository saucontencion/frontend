import { signIn,auth } from "@/auth"

export default async function SignIn() {
    const session =  await auth();
  if (!session||session==undefined) {
  return (
    <form
      action={async () => {
        "use server"
        await signIn("google")
      }}
    >
      <button type="submit">Signin with Google</button>
    </form>
  )}
      if (session) {
    return ;
  }
} 