import { AuthPage } from "../pages/auth/auth_page.tsx";
import { CafePage } from "../pages/cafe/cafe_page.tsx";
import { CafesPage } from "../pages/cafes/cafes_page.tsx";
import { MyReviewsPage } from "../pages/my_reviews/my_reviews_page.tsx";
import { ReviewPage } from "../pages/review/review_page.tsx";
import { useAppViewModel } from "./app_view_model.ts";
import { useRoute } from "./router.ts";
import { UserContext } from "./user_context.ts";

export function App() {
  const { user, setUser, logout } = useAppViewModel();
  const route = useRoute();

  if (user === undefined) return <p className="center muted">Loading…</p>;
  if (!user) return <AuthPage onAuthed={setUser} />;

  return (
    <UserContext.Provider value={user}>
      <div className="shell">
        <header className="topbar">
          <a className="brand" href="#/">
            ☕ Cafe Review
          </a>
          <nav>
            <a href="#/" className={route.page === "cafes" ? "active" : ""}>
              Cafes
            </a>
            <a href="#/mine" className={route.page === "mine" ? "active" : ""}>
              My reviews
            </a>
          </nav>
          <div className="who">
            <span className="muted">{user.username}</span>
            <button className="link" onClick={logout}>
              Log out
            </button>
          </div>
        </header>
        <main>
          {route.page === "cafes" && <CafesPage />}
          {route.page === "cafe" && <CafePage key={route.id} id={route.id} />}
          {route.page === "review" && <ReviewPage key={route.id} id={route.id} />}
          {route.page === "mine" && <MyReviewsPage />}
        </main>
      </div>
    </UserContext.Provider>
  );
}
