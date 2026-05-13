import { Route, Routes, useLocation } from "react-router-dom";
import HomePage from "./pages/HomePage";
import Generate from "./pages/Generate";
import MyGeneration from "./pages/MyGeneration";
import YtPreview from "./pages/YtPreview";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Login from "./components/Login";
import "./globals.css";
import LenisScroll from "./components/LenisScroll";
import { useEffect } from "react";
import {Toaster} from "react-hot-toast";
import Recreate from "./pages/Recreate";

export default function App() {
    const pathname = useLocation();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);
    return (
        <>
            <Toaster />
            <LenisScroll />
            <Navbar />
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/generate" element={<Generate />} />
                <Route path="/recreate" element={<Recreate />} />
                <Route path="/generate/:id" element={<Generate />} />
                <Route path="/my-generations" element={<MyGeneration />} />
                <Route path="/preview" element={<YtPreview />} />
                <Route path="/login" element={<Login />} />
            </Routes>
            <Footer />
        </>
    );
}