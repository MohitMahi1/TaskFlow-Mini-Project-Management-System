import { Link } from "react-router-dom";
import { Rocket } from "lucide-react";

const NotFound = () => (
  <div className="flex min-h-screen items-center justify-center bg-background">
    <div className="text-center animate-fade-in">
      <div className="h-20 w-20 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-6 shadow-soft">
        <Rocket className="h-10 w-10 text-white" />
      </div>
      <h1 className="text-6xl font-bold mb-3 text-foreground">404</h1>
      <p className="text-xl text-muted-foreground mb-6">Oops! Page not found</p>
      <Link to="/" className="inline-flex items-center gap-2 gradient-primary text-white font-semibold px-6 py-3 rounded-lg shadow-soft hover:opacity-95 transition">
        Return Home
      </Link>
    </div>
  </div>
);

export default NotFound;
