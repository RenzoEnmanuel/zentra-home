import { Outlet } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import CarritoPanel from "../components/carrito/CarritoPanel";
import AvisoCalificacion from "../components/resenas/AvisoCalificacion";
import ResenaModal from "../components/resenas/ResenaModal";

export default function MainLayout() {
  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
      <CarritoPanel />
      <AvisoCalificacion />
      <ResenaModal />      
    </>
  );
}