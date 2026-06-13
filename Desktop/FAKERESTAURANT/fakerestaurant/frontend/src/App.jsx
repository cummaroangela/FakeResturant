import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home"; 
import Profile from "./pages/Profile";
import RestaurantsList from "./pages/RestaurantsList";
import NewRestaurant from "./pages/NewRestaurant";
import RestaurantDetail from "./pages/RestaurantDetail";
import ForgotPassword from "./pages/ForgotPassword";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/home" element={<Home />} /> 
        <Route path="/profile" element={<Profile />} />
        <Route path="/restaurants" element={<RestaurantsList />} />
        <Route path="/add-restaurant" element={<NewRestaurant />} />
        <Route path="/restaurant/:id" element={<RestaurantDetail />} />
      </Routes>
    </Router>
  );
}

export default App;
