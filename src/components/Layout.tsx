import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import CrayonBackground from "./CrayonBackground";
import Footer from "./Footer";

export default function Layout() {
  return (
    <div className="aesthetic-layout flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pb-16 md:pb-24">
        <CrayonBackground />
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
