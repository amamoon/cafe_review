import type { User } from "../../types.ts";
import { useAuthViewModel } from "./auth_view_model.ts";

interface AuthPageProps {
  onAuthed: (user: User) => void;
}

export function AuthPage({ onAuthed }: AuthPageProps) {
  const vm = useAuthViewModel(onAuthed);
  const isLogin = vm.mode === "login";

  return (
    <div className="auth">
      <h1>☕ Cafe Review</h1>
      <p className="muted">Review cafes together with friends.</p>
      <form className="card" onSubmit={vm.submit}>
        <h2>{isLogin ? "Log in" : "Create an account"}</h2>
        <label>
          Username
          <input value={vm.username} onChange={(e) => vm.setUsername(e.target.value)} autoFocus required />
        </label>
        <label>
          Password
          <input
            type="password"
            value={vm.password}
            onChange={(e) => vm.setPassword(e.target.value)}
            required
            minLength={isLogin ? undefined : 8}
          />
        </label>
        {vm.error && <p className="error">{vm.error}</p>}
        <button type="submit" disabled={vm.busy}>
          {isLogin ? "Log in" : "Sign up"}
        </button>
        <p className="muted small">
          {isLogin ? "New here? " : "Already have an account? "}
          <button type="button" className="link" onClick={vm.toggleMode}>
            {isLogin ? "Create an account" : "Log in"}
          </button>
        </p>
      </form>
    </div>
  );
}
