import React from "react";

/**
 * Компонент для отображения статуса подключения к котировкам.
 * Можно добавить в Shell или в WatchPage для индикации.
 */
export const QuotesStatus: React.FC = () => {
  // TODO: реализовать отслеживание статуса WebSocket соединения
  // Пока просто заглушка
  return (
    <div style={{ fontSize: 11, color: "#9ca3af", marginLeft: 12 }}>
      Quotes: <span style={{ color: "#22c55e" }}>●</span> Connected
    </div>
  );
};

