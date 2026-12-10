import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import CarritoProvider from "./context/CarritoProvider";
import AuthProvider from "./context/AuthProvider";
import "./styles/global.css";
import CalificacionesProvider from "./context/CalificacionesProvider";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CalificacionesProvider>
          <CarritoProvider>
            <App />
          </CarritoProvider>
        </CalificacionesProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);