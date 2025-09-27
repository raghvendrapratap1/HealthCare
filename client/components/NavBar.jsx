import { Link, NavLink } from "react-router-dom";

export default function NavBar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground font-bold">🩺</span>
          <span className="text-lg font-semibold tracking-tight">CareBridge</span>
        </Link>
        <nav className="hidden gap-6 md:flex">
          <NavLink to="/" className={({isActive})=>`text-sm font-medium hover:text-primary ${isActive?"text-primary":"text-foreground/80"}`}>Home</NavLink>
          <NavLink to="/dashboard" className={({isActive})=>`text-sm font-medium hover:text-primary ${isActive?"text-primary":"text-foreground/80"}`}>Dashboard</NavLink>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/login" className="px-3 py-2 text-sm font-medium rounded-md border hover:bg-accent hover:text-accent-foreground">Log in</Link>
          <Link to="/register" className="px-3 py-2 text-sm font-medium rounded-md bg-primary text-primary-foreground hover:opacity-90">Sign up</Link>
        </div>
      </div>
    </header>
  );
}



