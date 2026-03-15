import type { Position } from '../../types/index';
import './Ball.css';

interface BallProps {
  position: Position;
  isLocal?: boolean;
  isDragging?: boolean;
  handlers?: {
    onMouseDown: (e: React.MouseEvent) => void;
    onTouchStart: (e: React.TouchEvent) => void;
  };
}

export function Ball({ position, isLocal = false, isDragging = false, handlers }: BallProps) {
  return (
    <div
      className={`ball ${isLocal ? 'ball--local' : 'ball--remote'} ${isDragging ? 'ball--dragging' : ''}`}
      style={{
        transform: `translate(${position.x}px, ${position.y}px)`,
      }}
      {...handlers}
    />
  );
}
