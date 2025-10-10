import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useState } from "react";
import Header from "./components/Header";
import HomePage from "./pages/HomePage";
import { Toaster } from "@/components/ui/toaster";

import type { UserSession } from "./types";
import AuthSuccess from "./pages/AuthSuccess";
import ErrorPage from "./pages/ErrorPage";
import ImportPage from "./pages/ImportPage";

function App() {
  const [sourceSession, setSourceSession] = useState<UserSession | null>(null);
  const [destSession, setDestSession] = useState<UserSession | null>(null);

  return (
    <Router>
      <div className="min-h-screen bg-background text-foreground">
        <Header sourceSession={sourceSession} destSession={destSession} />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  sourceSession={sourceSession}
                  destSession={destSession}
                  setSourceSession={setSourceSession}
                  setDestSession={setDestSession}
                />
              }
            />
            <Route
              path="/auth/success"
              element={
                <AuthSuccess
                  setSourceSession={setSourceSession}
                  setDestSession={setDestSession}
                />
              }
            />
            <Route path="/error" element={<ErrorPage />} />
            <Route
              path="/import"
              element={
                <ImportPage
                  sourceSession={sourceSession}
                  destSession={destSession}
                />
              }
            />
          </Routes>
        </main>
        <Toaster />
      </div>
    </Router>
  );
}

export default App;
