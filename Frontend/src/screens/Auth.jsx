import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { AlertCircle, Eye, EyeOff, Lock, Mail, UserRound } from "lucide-react";
import { getApiUrl } from "../config/api";
import { getUsernameError } from "../utils/validateUsername";
import BrandIcon from "../components/ui/BrandIcon";
import Loading from "../components/ui/Loading";
import EmptyStateCanvas from "../components/illustrations/EmptyStateCanvas";
import AuthField from "../components/auth/AuthField";

const TABS = [
  { key: "login", label: "Sign In" },
  { key: "register", label: "Register" },
];

const Auth = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const isLogin = searchParams.get("tab") !== "register";

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(
    () => localStorage.getItem("isLoggedIn") === "true"
  );
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!checkingSession) return;

    let isMounted = true;

    axios
      .get(getApiUrl("/api/profiles/me"), { withCredentials: true })
      .then(() => {
        if (isMounted) navigate("/feed", { replace: true });
      })
      .catch((err) => {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("isLoggedIn");
        }
        if (isMounted) setCheckingSession(false);
      });

    return () => {
      isMounted = false;
    };
  }, [checkingSession, navigate]);

  useEffect(() => {
    if (!error) return;

    const timer = setTimeout(() => setError(""), 5000);
    return () => clearTimeout(timer);
  }, [error]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError("");
  };

  const handleTabChange = (loginState) => {
    setSearchParams({ tab: loginState ? "login" : "register" });
    setError("");
  };

  const registerUsernameError = !isLogin ? getUsernameError(formData.username) : "";

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isLogin && registerUsernameError) {
      setError(registerUsernameError);
      return;
    }

    if (!isLogin && formData.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);
    setError("");

    const endpoint = isLogin ? getApiUrl("/api/auth/login") : getApiUrl("/api/auth/register");

    const payload = isLogin
      ? {
          username: formData.username,
          email: formData.username.includes("@") ? formData.username : undefined,
          password: formData.password,
        }
      : formData;

    try {
      const { data } = await axios.post(endpoint, payload);

      if (!data.accessToken) {
        throw new Error("Access token was not received from server.");
      }

      localStorage.setItem("token", data.accessToken);
      localStorage.setItem("isLoggedIn", "true");
      queryClient.clear();
      navigate("/feed");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (isLogin && err.response?.status === 401
            ? "Invalid credentials."
            : err.message || "Something went wrong. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const lowerError = error.toLowerCase();
  const hasUsernameError =
    Boolean(registerUsernameError) ||
    (Boolean(error) && (isLogin || lowerError.includes("username")));
  const hasEmailError = Boolean(error) && !isLogin && lowerError.includes("email");
  const hasPasswordError = Boolean(error) && (isLogin || lowerError.includes("password"));

  if (checkingSession) return <Loading />;

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-bg px-4 py-6">
      <EmptyStateCanvas decorationsOnly iconCount={10} />

      <div className="relative z-10 w-full max-w-[400px] border border-line-subtle bg-surface px-8 pt-9 pb-8">
        {/* Brand Header */}
        <div className="mb-7 flex select-none flex-col items-center text-center">
          <div className="mb-3.5 flex items-center justify-center text-ink">
            <BrandIcon size={44} strokeWidth={1.5} />
          </div>
          <h1 className="m-0 text-[22px] font-bold tracking-[-0.03em] text-ink">
            {isLogin ? "Welcome back" : "Create an account"}
          </h1>
          <p className="mt-1.5 mb-0 text-[13px] text-subtle">
            {isLogin
              ? "Sign in to explore your photography feed"
              : "Join the minimal visual archive"}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="mb-6 flex border border-line-subtle bg-bg p-[3px]">
          {TABS.map(({ key, label }) => {
            const active = (key === "login") === isLogin;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleTabChange(key === "login")}
                className={`flex-1 border-none py-[9px] text-xs transition-all duration-150 ${
                  active
                    ? "bg-surface-3 font-semibold text-ink"
                    : "bg-transparent font-medium text-subtle"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="mb-[18px] flex items-start gap-2.5 border border-red-500/30 border-l-2 border-l-red-500 bg-red-600/8 px-3.5 py-2.5 text-xs leading-relaxed text-danger"
          >
            <AlertCircle
              size={14}
              strokeWidth={1.75}
              className="mt-0.5 shrink-0 text-danger"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}

        {/* Form Fields */}
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <div>
            <AuthField
              label={isLogin ? "Username or Email" : "Username"}
              name="username"
              placeholder={isLogin ? "Enter your username or email" : "Choose a username"}
              value={formData.username}
              onChange={handleChange}
              hasError={hasUsernameError}
              icon={<UserRound size={15} strokeWidth={1.5} aria-hidden="true" />}
            />
            {!isLogin && registerUsernameError && (
              <p className="mt-1.5 text-[11px] text-danger">{registerUsernameError}</p>
            )}
          </div>

          {!isLogin && (
            <AuthField
              label="Email Address"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              hasError={hasEmailError}
              icon={<Mail size={15} strokeWidth={1.5} aria-hidden="true" />}
            />
          )}

          <AuthField
            label="Password"
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            hasError={hasPasswordError}
            icon={<Lock size={15} strokeWidth={1.5} aria-hidden="true" />}
            trailing={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 flex border-none bg-transparent p-1 text-subtle transition-colors duration-150 hover:text-ink"
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff size={15} strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Eye size={15} strokeWidth={1.5} aria-hidden="true" />
                )}
              </button>
            }
          />

          <button
            type="submit"
            disabled={loading}
            className="mt-1 flex w-full items-center justify-center gap-2 border-none bg-ink px-[18px] py-3 text-[13px] font-semibold text-bg transition-colors duration-150 hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-ink"
          >
            {loading ? "Please wait…" : isLogin ? "Sign In" : "Create Account"}
          </button>
        </form>

        {/* Footer Switcher */}
        <div className="mt-6 border-t border-line-subtle pt-[18px] text-center">
          <p className="m-0 text-xs text-subtle">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => handleTabChange(!isLogin)}
              className="border-none bg-transparent p-0 text-xs font-semibold text-ink underline"
            >
              {isLogin ? "Register" : "Sign in"}
            </button>
          </p>
        </div>
      </div>

      {loading && <Loading />}
    </div>
  );
};

export default Auth;
