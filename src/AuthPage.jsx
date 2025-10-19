import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import logo from "./Symbol.png";
import mailIcon from "./Vector.png";
import passwordIcon from "./LockOutlined.png";
import BackIcon from "./Back.png";

function mockDelay(ms = 1000) {
  return new Promise((res) => setTimeout(res, ms));
}

async function mockLogin({ email, password }) {
  await mockDelay();
  if (!email || !password) throw new Error("Fields cannot be empty");

  if (email === "info@mail.com" && password === "123456") {
    return { status: "2fa_required" };
  } else {
    throw new Error("Invalid email or password");
  }
}

async function mockVerify2FA({ code }) {
  await mockDelay();
  if (!code) throw new Error("Fields cannot be empty");
  if (code === "131311") return { status: "success" };
  else throw new Error("Invalid code");
}

export default function AuthPage() {
  const [step, setStep] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [codeValues, setCodeValues] = useState(["", "", "", "", "", ""]);
  const [showGetNew, setShowGetNew] = useState(false);
  const [isCodeError, setIsCodeError] = useState(false);
  const [apiError, setApiError] = useState("");
  const [isCodeValid, setIsCodeValid] = useState(false);
  const inputsRef = useRef([]);
  const loginMutation = useMutation({ mutationFn: mockLogin });
  const verifyMutation = useMutation({ mutationFn: mockVerify2FA });

  useEffect(() => {
    if (step === "2fa") {
      const timer = setTimeout(() => setShowGetNew(true), 15000);
      return () => clearTimeout(timer);
    }
  }, [step]);

  useEffect(() => {
    const code = codeValues.join("");
    if (code.length === 6 && code === "131311") {
      setIsCodeValid(true);
      setIsCodeError(false);
      setApiError("");
    } else if (code.length === 6) {
      setIsCodeValid(false);
      setIsCodeError(true);
      setApiError("Invalid code");
    } else {
      setIsCodeValid(false);
      setIsCodeError(false);
      setApiError("");
    }
  }, [codeValues]);

  const handleLogin = (e) => {
    e.preventDefault();
    loginMutation.mutate(
      { email, password },
      {
        onSuccess: (data) => {
          if (data.status === "2fa_required") setStep("2fa");
          if (data.status === "success") setStep("success");
        },
      }
    );
  };

  const handleVerify = (e) => {
    e.preventDefault();
    const code = codeValues.join("");
    verifyMutation.mutate(
      { code },
      {
        onSuccess: () => {
          setStep("success");
          setIsCodeValid(true);
          setApiError("");
        },
        onError: (err) => {
          setIsCodeValid(false);
          setIsCodeError(true);
          setApiError(err.message);
        },
      }
    );
  };

  const handleCodeChange = (e, index) => {
    const val = e.target.value.replace(/\D/, "");
    if (!val) return;
    const newValues = [...codeValues];
    newValues[index] = val;
    setCodeValues(newValues);

    setIsCodeError(false);

    if (index < 5) inputsRef.current[index + 1].focus();
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const newValues = [...codeValues];

      if (newValues[index]) {
        newValues[index] = "";
        setCodeValues(newValues);
      } else if (index > 0) {
        inputsRef.current[index - 1].focus();
        const prevValues = [...codeValues];
        prevValues[index - 1] = "";
        setCodeValues(prevValues);
      }
    }
  };

  const handleGetNew = () => {
    setCodeValues(["", "", "", "", "", ""]);
    inputsRef.current[0].focus();
    setShowGetNew(false);
    setTimeout(() => setShowGetNew(true), 15000);
  };

  const isCodeComplete = codeValues.every((val) => val !== "");

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center px-4">
      <div className="w-[440px] max-w-md bg-white rounded-lg p-8">
        {step === "login" && (
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="flex font-semibold justify-center gap-2">
              <img src={logo} alt="" /> <h2>Company</h2>
            </div>
            <h2 className="text-2xl font-semibold text-center">
              Sign in to your account to continue
            </h2>

            <div className="relative w-full">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                <img src={mailIcon} alt="" />
              </span>
              <input
                type="email"
                placeholder="Email"
                className="pl-10 w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#1677FF] focus:shadow-[0_0_10px_0_#0591FF1A]"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="relative w-full">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                <img src={passwordIcon} alt="" />
              </span>
              <input
                type="password"
                placeholder="Password"
                className="pl-10 w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#1677FF] focus:shadow-[0_0_10px_0_#0591FF1A]"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {loginMutation.isError && (
              <p className="text-red-500 text-sm">
                {loginMutation.error.message}
              </p>
            )}

            <button
              type="submit"
              disabled={!email || !password}
              className={`w-full py-2 rounded-lg text-white ${
                !email || !password
                  ? "bg-[#D9D9D9] cursor-not-allowed"
                  : "bg-[#1677FF]"
              }`}
            >
              {loginMutation.isPending ? "Log in..." : "Log in"}
            </button>
          </form>
        )}

        {step === "2fa" && (
          <form onSubmit={handleVerify}>
            <img
              src={BackIcon}
              alt=""
              className="cursor-pointer mb-4"
              onClick={() => setStep("login")}
            />

            <div className="flex font-semibold justify-center mb-6 gap-2">
              <img src={logo} alt="" /> <h2>Company</h2>
            </div>

            <div className="flex flex-col justify-center text-center gap-2">
              <h2 className="text-2xl font-semibold">
                Two-Factor Authentication
              </h2>
              <h3>Enter the 6-digit code from the Google Authenticator app</h3>
            </div>

            <div className="flex justify-between gap-2 mb-4 mt-6">
              {codeValues.map((val, i) => (
                <input
                  key={i}
                  type="text"
                  maxLength={1}
                  value={val}
                  ref={(el) => (inputsRef.current[i] = el)}
                  onChange={(e) => handleCodeChange(e, i)}
                  onKeyDown={(e) => handleKeyDown(e, i)}
                  className={`w-12 h-14 text-center text-[24px] font-semibold rounded-lg focus:outline-none focus:ring-2 focus:shadow-[0_0_10px_0_#0591FF1A] ${
                    isCodeError
                      ? "border border-red-500"
                      : "border focus:border-[#1677FF] focus:ring-[#1677FF]"
                  }`}
                />
              ))}
            </div>

            {apiError && (
              <p className="text-red-500 mb-4 text-sm">{apiError}</p>
            )}

            <div className="flex flex-col gap-2">
              {isCodeComplete && (
                <button
                  type="submit"
                  className={`w-full py-2 rounded-lg text-white ${
                    isCodeValid
                      ? "bg-[#1677FF]"
                      : "bg-[#D9D9D9] cursor-not-allowed"
                  }`}
                  disabled={!isCodeValid}
                >
                  {verifyMutation.isPending ? "Continue..." : "Continue"}
                </button>
              )}

              {!isCodeComplete && showGetNew && (
                <button
                  type="button"
                  className="w-full border bg-[#1677FF] text-white py-2 rounded-lg focus:shadow-[0_0_10px_0_#0591FF1A]"
                  onClick={handleGetNew}
                >
                  Get New
                </button>
              )}
            </div>
          </form>
        )}

        {step === "success" && (
          <div className="text-center space-y-3">
            <h2 className="text-2xl font-bold text-[#1677FF]">
              Successfully Logged In
            </h2>
            <p className="text-gray-500">Welcome!</p>
          </div>
        )}
      </div>
    </div>
  );
}
