import { useState } from "react";
import { useAuth } from "../../store/AuthProvider";

export default function SignUp() {
  const { signup } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("CPMI"); // default CPMI
  const [err, setErr] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    try {
      await signup(fullName, email, password, role);
      window.location.href = "/"; // redirect ke home/jobs
    } catch (e) {
      setErr("Gagal daftar. " + (e.message || ""));
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center 
      bg-gradient-to-br from-blue-500/80 via-green-300/60 to-blue-400/70 px-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-2xl bg-white/80 backdrop-blur-md p-6 shadow-lg"
      >
        <h2 className="mb-6 text-center text-2xl font-semibold text-gray-800">
          Daftar
        </h2>

        <div className="mb-4">
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Nama lengkap"
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring focus:ring-blue-200"
          />
        </div>

        <div className="mb-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring focus:ring-blue-200"
          />
        </div>

        <div className="mb-4">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring focus:ring-blue-200"
          />
        </div>

        <div className="mb-4">
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring focus:ring-blue-200"
          >
            <option value="CPMI">CPMI (Pelamar)</option>
            <option value="ADMIN">ADMIN (Perusahaan)</option>
          </select>
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700"
        >
          Daftar
        </button>

        {err && (
          <p className="mt-3 text-center text-sm text-red-600">{err}</p>
        )}
      </form>
    </div>
  );
}
