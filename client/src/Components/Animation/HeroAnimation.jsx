import React, { useState } from 'react';
import { useSpring, useTrail, animated } from '@react-spring/web';

import { Text } from './Text';

const LINES = [
  'Write Paint Tell',
  'Look Listen Draw',
  'Film Cook Shape',
  'Print Play Make',
];
const LINE_HEIGHT = 120; // same as .names in App.css

// The lines are repeated so the panel stays full while they scroll
const ROWS = [...LINES, ...LINES, ...LINES];

const Trail = ({ open, children }) => {
  const items = React.Children.toArray(children);

  // Scroll up one line at a time. After the last line, the picture is the
  // same as at the start, so the loop restarts without a visible jump.
  const scroll = useSpring({
    loop: true,
    config: { mass: 1, tension: 280, friction: 60 },
    from: { y: 0 },
    to: LINES.map((_, index) => ({ y: -(index + 1) * LINE_HEIGHT })),
  });
  const trail = useTrail(items.length, {
    config: { mass: 5, tension: 2000, friction: 200 },
    x: open ? 0 : 1000,
    opacity: open ? 1 : 0,
    from: { opacity: 0, x: 1000 },
  });

  return (
    <animated.div className="band" style={scroll}>
      {trail.map((style, index) => (
        <span className="names" key={`x${index}`}>
          <animated.div style={style}>{items[index]}</animated.div>
        </span>
      ))}
    </animated.div>
  );
};

export const HeroAnimation = () => {
  const [open, set] = useState(true);

  return (
    <div className="stage" aria-hidden="true">
      <div className="content" onClick={() => set((state) => !state)}>
        <Trail open={open}>
          {ROWS.map((line, index) => (
            <Text key={index}>{line}</Text>
          ))}
        </Trail>
      </div>
    </div>
  );
};
