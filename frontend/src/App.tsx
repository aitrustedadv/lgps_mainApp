import { useEffect, useState } from "react";
import axios from "axios";
import Header from "./components/Header";

function App() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    axios.get(import.meta.env.VITE_API_URL + "/hello")
      .then(res => setMessage(res.data.message))
      .catch(() => setMessage("Backend not connected yet"));
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800">
      <Header />
      <div className="flex flex-col items-center justify-center mt-20">
        <h1 className="text-4xl font-bold mb-4">Welcome to Lifetime GPS</h1>
        <p className="text-lg">{message}</p>
        <p className="text-sm mt-10 text-gray-500">
          AI-driven career discovery & decision guidance – Under Construction 🚀
        </p>
      </div>
    </div>
  );
}

export default App;
