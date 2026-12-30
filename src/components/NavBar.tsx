"use client";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import style from "./NavBar.module.css";
import ThemeToggleButton from "./ButtonTheme";

const Navbar = () => {
  const { data: session } = useSession();
  return (
    <nav className={style.NavHeader}>
      <div className={style.NavContainer}>
        <Link href="/" className={style.brandLink}>
          <span className={style.brandDot}></span>
          <span>MiApp.dev</span>
        </Link>

        <div className={style.navLinks}>
          <Link href="/" className={style.navItem}>
            Home
          </Link>
          <Link href="/chat" className={style.navItem}>
            Chat P2P
          </Link>
          {session?.user && (
            <Link href="/dashboard" className={style.navItem}>
              Dashboard
            </Link>
          )}
        </div>

        <div className="d-flex align-items-center gap-2">
          <ThemeToggleButton />
          {session?.user ? (
            <button
              onClick={() => signOut()}
              className="btn-custom-danger"
              style={{ padding: "0.4rem 1rem", fontSize: "0.85rem" }}
            >
              Salir
            </button>
          ) : (
            <div className="d-flex gap-2">
              <Link
                href="/login"
                className="btn-custom-outline"
                style={{ padding: "0.4rem 1rem", fontSize: "0.85rem" }}
              >
                Login
              </Link>
              <Link
                href="/register"
                className="btn-custom-primary"
                style={{ padding: "0.4rem 1rem", fontSize: "0.85rem" }}
              >
                Registro
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;