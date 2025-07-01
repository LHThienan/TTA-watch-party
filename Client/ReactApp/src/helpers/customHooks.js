import "../style/css/animations.css";
import { useEffect } from 'react';

function useOnClickOutside(ref, handler) {
  useEffect(() => {
    const listener = event => {
      if (!ref.current || ref.current.contains(event.target)) {
        return;
      }
      handler(event);
    };

    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);

    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
}

function useRippleEffect(ref) {
  useEffect(() => {
    const onClick = () => {
      if (!ref.current) return;
      const el = ref.current;
      const prevPosition = el.style.position;
      const prevOverflow = el.style.overflow;

      el.style.position = 'relative';
      el.style.overflow = 'hidden';

      const rippleDiv = document.createElement('div');
      rippleDiv.className = 'ripple';
      el.appendChild(rippleDiv);

      setTimeout(() => {
        // guard remove
        if (el.contains(rippleDiv)) {
          el.removeChild(rippleDiv);
        }
        el.style.position = prevPosition;
        el.style.overflow = prevOverflow;
      }, 300);
    };

    const el = ref.current;
    if (el) {
      el.addEventListener('click', onClick);
    }
    return () => {
      if (el) {
        el.removeEventListener('click', onClick);
      }
    };
  }, [ref]);
}

function useFadeTransition(ref, visible) {
  useEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    if (visible) {
      el.classList.remove('fade-out');
      el.classList.add('fade-in');
    } else {
      el.classList.remove('fade-in');
      el.classList.add('fade-out');
    }
  }, [ref, visible]);
}

export { useOnClickOutside, useRippleEffect, useFadeTransition };
