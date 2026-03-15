import { useState, useCallback, useRef, useEffect } from 'react';
import type { Position } from '../types/index';

interface UseDragOptions {
  initialPosition?: Position;
  onDrag?: (position: Position) => void;
  onDragEnd?: (position: Position) => void;
}

type SetPositionFn = Position | ((prev: Position) => Position);

interface UseDragReturn {
  position: Position;
  isDragging: boolean;
  setPosition: (position: SetPositionFn) => void;
  handlers: {
    onMouseDown: (e: React.MouseEvent) => void;
    onTouchStart: (e: React.TouchEvent) => void;
  };
}

export function useDrag(options: UseDragOptions = {}): UseDragReturn {
  const { initialPosition = { x: 100, y: 100 }, onDrag, onDragEnd } = options;

  const [position, setPosition] = useState<Position>(initialPosition);
  const [isDragging, setIsDragging] = useState(false);

  const dragOffset = useRef<Position>({ x: 0, y: 0 });
  const elementRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleMove = useCallback(
    (clientX: number, clientY: number) => {
      const newX = clientX - dragOffset.current.x;
      const newY = clientY - dragOffset.current.y;

      const boundedX = Math.max(0, Math.min(window.innerWidth - 60, newX));
      const boundedY = Math.max(0, Math.min(window.innerHeight - 60, newY));

      const newPosition = { x: boundedX, y: boundedY };
      setPosition(newPosition);
      onDrag?.(newPosition);
    },
    [onDrag]
  );

  const handleEnd = useCallback(() => {
    setIsDragging(false);
    onDragEnd?.(position);
  }, [onDragEnd, position]);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      handleMove(e.clientX, e.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        e.preventDefault();
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleMouseUp = () => handleEnd();
    const handleTouchEnd = () => handleEnd();

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('touchend', handleTouchEnd);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging, handleMove, handleEnd]);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    dragOffset.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
    elementRef.current = { x: rect.left, y: rect.top };
    setIsDragging(true);
  }, []);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      const rect = (e.target as HTMLElement).getBoundingClientRect();
      dragOffset.current = {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top,
      };
      elementRef.current = { x: rect.left, y: rect.top };
      setIsDragging(true);
    }
  }, []);

  return {
    position,
    isDragging,
    setPosition,
    handlers: {
      onMouseDown,
      onTouchStart,
    },
  };
}
