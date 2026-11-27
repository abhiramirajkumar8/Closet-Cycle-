import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Marketplace from "./pages/Marketplace";
import Auth from "./pages/Auth";
import MyListings from "./pages/MyListings";
import ItemDetails from "./pages/ItemDetails";
import Requests from "./pages/Requests";
import Admin from "./pages/Admin";
import "./index.css";

function App() {
  return <AuthProvider><BrowserRouter><Layout><Routes>
    <Route path="/" element={<Marketplace/>}/>
    <Route path="/login" element={<Auth mode="login"/>}/>
    <Route path="/register" element={<Auth mode="register"/>}/>
    <Route path="/item/:id" element={<ItemDetails/>}/>
    <Route path="/my-listings" element={<ProtectedRoute><MyListings/></ProtectedRoute>}/>
    <Route path="/requests" element={<ProtectedRoute><Requests/></ProtectedRoute>}/>
    <Route path="/admin" element={<ProtectedRoute admin><Admin/></ProtectedRoute>}/>
    <Route path="*" element={<Marketplace/>}/>
  </Routes></Layout></BrowserRouter></AuthProvider>;
}
ReactDOM.createRoot(document.getElementById("root")).render(<React.StrictMode><App/></React.StrictMode>);
