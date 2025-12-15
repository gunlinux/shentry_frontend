import React from 'react';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string;
  animation?: boolean;
  className?: string;
  count?: number;
  children?: React.ReactNode;
}

const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = '20px',
  borderRadius = '4px',
  animation = true,
  className = '',
  count = 1,
  children
}) => {
  const skeletonClass = `skeleton ${className}`;
  const skeletonStyle = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
    borderRadius,
    background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
    backgroundSize: '200% 100%',
    animation: animation ? 'skeleton-loading 1.5s infinite' : 'none',
    margin: '8px 0',
    ...(!children && { display: 'inline-block' })
  };

  const skeletons = Array.from({ length: count }, (_, index) => (
    <div
      key={index}
      className={skeletonClass}
      style={skeletonStyle}
    >
      {children}
    </div>
  ));

  return <>{skeletons}</>;
};

// Add the CSS animation to the document
if (typeof document !== 'undefined') {
  const styleId = 'skeleton-animation-style';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      @keyframes skeleton-loading {
        0% {
          background-position: 200% 0;
        }
        100% {
          background-position: -200% 0;
        }
      }
    `;
    document.head.appendChild(style);
  }
}

export default Skeleton;