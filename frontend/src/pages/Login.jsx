import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Eye, EyeOff, Rocket, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [showPwd, setShowPwd] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { register, handleSubmit, formState: { errors } } = useForm();

  const handleUserLogin = async (formData) => {
    setIsSubmitting(true);
    try {
      const response = await api.post("/auth/login", formData);
      const authToken = response.data.token || response.data.access_token;
      
      if (!authToken) {
        throw new Error("Authentication token is missing from the response.");
      }
      
      const userRole = login(authToken);
      toast.success("Successfully logged in!");
      navigate(userRole === "admin" ? "/admin/dashboard" : "/member/dashboard");
    } catch (error) {
      const errorMsg = error.response?.data?.detail || "Invalid email or password.";
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side decoration panel */}
      <div className="hidden lg:flex lg:w-1/2 gradient-primary p-12 flex-col justify-between text-white relative overflow-hidden">
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-white/5 blur-3xl" />
        
        <div className="relative flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
            <Rocket className="h-6 w-6" />
          </div>
          <span className="text-xl font-bold tracking-wide">TaskFlow</span>
        </div>
        
        <div className="relative">
          <h1 className="text-5xl font-extrabold leading-tight mb-4">
            Organize work.<br />Deliver results.
          </h1>
          <p className="text-white/80 text-lg max-w-md">
            Manage your daily tasks, collaborate with your team, and stay on top of your projects with ease.
          </p>
          
          {/* <div className="flex gap-6 mt-8">
            <div className="bg-white/10 backdrop-blur rounded-xl px-5 py-3 hover:bg-white/20 transition-colors">
              <p className="text-2xl font-bold">📋</p>
              <p className="text-sm text-white/80 mt-1 font-medium">Track Progress</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl px-5 py-3 hover:bg-white/20 transition-colors">
              <p className="text-2xl font-bold">👥</p>
              <p className="text-sm text-white/80 mt-1 font-medium">Collaborate</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl px-5 py-3 hover:bg-white/20 transition-colors">
              <p className="text-2xl font-bold">🚀</p>
              <p className="text-sm text-white/80 mt-1 font-medium">Deliver</p>
            </div>
          </div> */}
        </div>
        
        <div className="relative text-sm text-white/60 font-medium">© {new Date().getFullYear()} TaskFlow Inc.</div>
      </div>

      {/* Right side login form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-background">
        <div className="w-full max-w-md animate-fade-in">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center">
              <Rocket className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold">TaskFlow</span>
          </div>
          
          <h2 className="text-3xl font-bold mb-2">Welcome Back</h2>
          <p className="text-muted-foreground mb-8">Please enter your credentials to access your account.</p>

          <form onSubmit={handleSubmit(handleUserLogin)} className="space-y-5">
            <div>
              <label className="text-sm font-medium block mb-1.5 text-foreground/90">Email Address</label>
              <input
                type="email"
                {...register("email", { 
                  required: "Please provide your email address", 
                  pattern: { value: /^\S+@\S+$/, message: "Please enter a valid email format" } 
                })}
                className="w-full px-4 py-2.5 rounded-lg border border-input bg-card focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                placeholder="name@example.com"
              />
              {errors.email && <p className="text-xs text-destructive mt-1.5 font-medium">{errors.email.message}</p>}
            </div>
            
            <div>
              <label className="text-sm font-medium block mb-1.5 text-foreground/90">Password</label>
              <div className="relative">
                <input
                  type={showPwd ? "text" : "password"}
                  {...register("password", { required: "Your password is required to log in" })}
                  className="w-full px-4 py-2.5 pr-10 rounded-lg border border-input bg-card focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  placeholder="••••••••"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPwd(!showPwd)} 
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showPwd ? "Hide password" : "Show password"}
                >
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-destructive mt-1.5 font-medium">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full gradient-primary text-white font-semibold py-2.5 rounded-lg shadow-sm hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-70 disabled:active:scale-100 flex items-center justify-center gap-2 mt-2"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-8">
            Don't have an account yet? <Link to="/signup" className="text-primary font-semibold hover:underline decoration-2 underline-offset-4">Create one here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
