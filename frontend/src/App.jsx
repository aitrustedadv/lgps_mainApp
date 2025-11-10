import React, { useState } from "react";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import MainPage from "./pages/MainPage";
import QuizPage from "./pages/QuizPage";
import { CSSTransition, SwitchTransition } from "react-transition-group";

export default function App() {
  const [currentPage, setCurrentPage] = useState("home"); // home, auth, main, quiz
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("token"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("profile");
    setLoggedIn(false);
    setCurrentPage("home");
  };

  const handleLogin = () => {
    setLoggedIn(true);
    setCurrentPage("main");
  };

  const goToQuiz = () => {
    setCurrentPage("quiz");
  };

  const goBackToMain = () => {
    setCurrentPage("main");
  };

  const getPageComponent = () => {
    if (loggedIn) {
      if (currentPage === "main") {
        return <MainPage onLogout={handleLogout} onTakeQuiz={goToQuiz} />;
      }
      if (currentPage === "quiz") {
        return <QuizPage onBack={goBackToMain} />;
      }
    }

    if (currentPage === "home") {
      return <HomePage onContinue={() => setCurrentPage("auth")} />;
    }

    if (currentPage === "auth") {
      return <AuthPage onLogin={handleLogin} />;
    }

    return <HomePage onContinue={() => setCurrentPage("auth")} />;
  };

  return (
    <SwitchTransition mode="out-in">
      <CSSTransition
        key={`${loggedIn}-${currentPage}`}
        timeout={300}
        classNames="page"
      >
        {getPageComponent()}
      </CSSTransition>
    </SwitchTransition>
  );
}
