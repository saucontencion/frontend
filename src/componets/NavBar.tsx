"use client";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import style from "./NavBar.module.css"

const Navbar = () => {
  const { data: session } = useSession();
  return (
    <nav className= {` navbar-expand-lg mt-2 ${style.NavHeader} `}>
      <div className={`container ${style.NavContainer} `} >
        <Link
          href="/"
          className="btn btn-primary btn-sm me-2"
        >
          Home
        </Link>
        
        <div className="d-flex gap-2">
          {session?.user ? (
            <>
              <Link
                href="/dashboard"
                className="btn btn-primary btn-sm"
              >
                Dashboard
              </Link>
              <button
                onClick={() => signOut()}
                className="btn btn-danger btn-sm"
              >
                Signout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="btn btn-primary btn-sm"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="btn btn-primary btn-sm"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;