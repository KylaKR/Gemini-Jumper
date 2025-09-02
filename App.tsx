
import React, { useState, useCallback, useEffect } from 'react';
import { GameState } from './types';
import Game from './components/Game';
import StartScreen from './components/StartScreen';
import GameOverScreen from './components/GameOverScreen';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.Start);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  useEffect(() => {
    const storedHighScore = localStorage.getItem('geminiJumperHighScore');
    if (storedHighScore) {
      setHighScore(parseInt(storedHighScore, 10));
    }
  }, []);

  const handleStart = useCallback(() => {
    setScore(0);
    setGameState(GameState.Playing);
  }, []);

  const handleGameOver = useCallback((finalScore: number) => {
    setScore(finalScore);
    setGameState(GameState.GameOver);
    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem('geminiJumperHighScore', finalScore.toString());
    }
  }, [highScore]);
  
  const handleRestart = useCallback(() => {
    setScore(0);
    setGameState(GameState.Playing);
  }, []);

  const renderContent = () => {
    switch (gameState) {
      case GameState.Playing:
        return <Game onGameOver={handleGameOver} />;
      case GameState.GameOver:
        return <GameOverScreen score={score} highScore={highScore} onRestart={handleRestart} />;
      case GameState.Start:
      default:
        return <StartScreen onStart={handleStart} highScore={highScore} />;
    }
  };

  return (
    <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center font-sans">
      <div className="w-full max-w-sm mx-auto p-4">
        {renderContent()}
      </div>
    </div>
  );
};

export default App;
