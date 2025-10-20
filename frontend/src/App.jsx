import { useState } from 'react';
import RestaurantList from './components/RestaurantList';
import RestaurantDetail from './components/RestaurantDetail';
import './App.css';

function App() {
  const [selectedRestaurantId, setSelectedRestaurantId] = useState(null);
  const [darkMode, setDarkMode] = useState(false); // State สำหรับ Dark/Light Mode

  // เลือกร้านอาหาร
  const handleSelectRestaurant = (id) => {
    setSelectedRestaurantId(id);
  };

  // กลับไปหน้า list ร้านอาหาร
  const handleBack = () => {
    setSelectedRestaurantId(null);
  };

  // สลับโหมด Dark/Light
  const toggleTheme = () => {
    setDarkMode(prev => !prev);
    document.body.classList.toggle('dark-mode'); // เพิ่ม class ให้ body
  };

  return (
    <div className={`app ${darkMode ? 'dark-mode' : ''}`}>
      <header className="app-header">
        <h1>🍽️ Restaurant Review</h1>
        <p>ค้นหาและรีวิวร้านอาหารโปรดของคุณ</p>

        {/* ปุ่ม Toggle Dark/Light Mode */}
        <button 
          onClick={toggleTheme} 
          className="theme-toggle" 
          title="Toggle Dark/Light Mode"
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </header>

      <main className="app-main">
        {selectedRestaurantId ? (
          <RestaurantDetail
            restaurantId={selectedRestaurantId}
            onBack={handleBack}
          />
        ) : (
          <RestaurantList
            onSelectRestaurant={handleSelectRestaurant}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>&copy; 2024 Restaurant Review System</p>
      </footer>
    </div>
  );
}

export default App;
