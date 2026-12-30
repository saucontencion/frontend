"use client";

import { signIn, signOut, useSession } from "next-auth/react";

export default function ButtonAuth() {
  const { data: session, status } = useSession();
    console.log({session, status})
  if (status === "loading") {
    return <p>Loading...</p>;
  }

  if (session) {
    return (
      <>
      <div className="d-flex align-items-center">
        Signed in as {session.user?.email} <br />
        <button
          onClick={() => signOut()}
          className="btn btn-danger col-2 mx-5"
        >
          Sign out
        </button>
      </div>
      </>
    );
  }
  return (
    <>
    <div className=" align-items-center">
      Not signed in usession de from &quot;next-auth/react&quot;, data:session, status : <br />
      <button
        onClick={() => signIn()}
        className="btn btn-primary"
      >
        Sign in
      </button>
    </div>
    </>
  );
}