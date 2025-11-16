import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-6 flex justify-between items-center shadow-xl backdrop-blur-sm">
      <h1 className="text-2xl font-bold flex items-center gap-2">
        MoodMate 
      </h1>
      <div className="space-x-6 font-medium">
        <Link to="/" className="hover:text-yellow-300 transition">Chat</Link>
        <Link to="/journal" className="hover:text-yellow-300 transition">Mood Journal</Link>
      </div>
    </nav>
  );
}
