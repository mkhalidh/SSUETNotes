import React from 'react';
import GridLoader from 'react-spinners/GridLoader';

const CustomLoader = ({ fullScreen = false, text = 'Loading...', color = '#fff' }) => {
  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center" style={{ background: 'rgba(0,0,0,0.8)' }}>
        <GridLoader color="#fff" size={30} />
        <p className="mt-6 text-white text-lg font-semibold">{text}</p>
      </div>
    );
  }
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-10" style={{ background: 'rgba(0,0,0,0.8)' }}>
      <GridLoader color="#fff" size={20} />
      <p className="mt-4 text-white font-semibold">{text}</p>
    </div>
  );
};

export default CustomLoader; 