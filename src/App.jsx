import { Routes, Route, BrowserRouter } from "react-router-dom";
import Applayout from "./ui/Applayout";
import { ResponseProvider } from "./ui/Auth";

const mockChats = [
  {
    id: "1",
    title: "React Best Practices",
    subtitle: "What are the best practices for React development?",
    timestamp: "2 hours ago",
  },
  {
    id: "2",
    title: "TypeScript Help",
    subtitle: "How do I define interfaces in TypeScript?",
    timestamp: "1 day ago",
  },
  {
    id: "3",
    title: "CSS Grid Layout",
    subtitle: "Can you explain CSS Grid vs Flexbox?",
    timestamp: "2 days ago",
  },
  {
    id: "4",
    title: "API Integration",
    subtitle: "How to handle API errors in React?",
    timestamp: "3 days ago",
  },
  {
    id: "5",
    title: "Database Design",
    subtitle: "What are the principles of good database design?",
    timestamp: "1 week ago",
  },
];

function App() {
  return (
    <ResponseProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Applayout />} />
        </Routes>
      </BrowserRouter>
    </ResponseProvider>
  );
}

export default App;
