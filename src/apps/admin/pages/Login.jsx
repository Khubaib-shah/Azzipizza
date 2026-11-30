import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, ArrowRight, ArrowLeft } from "lucide-react";
import logo from "../../client/assets/logo-pizza.png";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("isLoggedIn")) {
      navigate("/admin/orders");
    }
  }, [navigate]);

  const handleLogin = (e) => {
    e.preventDefault();

    const hardcodedEmail = "iosonokhan@gmail.com";
    const hardcodedPassword = "Frassinago16/b";

    if (email === hardcodedEmail && password === hardcodedPassword) {
      localStorage.setItem("isLoggedIn", true);
      navigate("/admin/orders");
    } else {
      setError("Invalid email or password.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#FFFBF5] px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Bar with Back Button */}
      <div className="w-full max-w-md mx-auto pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-red-600 transition-colors duration-150"
        >
          <ArrowLeft className="size-4" />
          Back to Website
        </Link>
      </div>

      {/* Main Centered Card */}
      <div className="w-full max-w-md mx-auto my-auto py-8">
        <div className="flex flex-col items-center text-center mb-6">
          <img
            src={logo}
            alt="Azzipizza Logo"
            className="h-16 w-16 object-contain mb-3"
          />
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Azzipizza Admin
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Sign in to manage orders and kitchen menu
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          className="bg-white rounded-2xl border border-amber-200/80 shadow-sm p-6 sm:p-8"
        >
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl mb-5 text-sm text-center">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-slate-700 text-xs font-semibold uppercase tracking-wider mb-1.5">
                Kitchen Email
              </label>
              <div className="relative group">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 group-focus-within:text-red-600 transition-colors" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 focus:bg-white transition-all"
                  required
                  placeholder="chef@azzipizza.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 text-xs font-semibold uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 group-focus-within:text-red-600 transition-colors" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-11 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 focus:bg-white transition-all"
                  required
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-semibold text-sm active:scale-[0.97] transition-[background-color,transform] duration-150 cursor-pointer mt-2 flex items-center justify-center gap-2"
            >
              Sign Into Dashboard
              <ArrowRight className="size-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Footer Credit */}
      <p className="text-center text-slate-400 text-xs pb-2">
        © {new Date().getFullYear()} Azzipizza · Bologna
      </p>
    </div>
  );
};

export default Login;
