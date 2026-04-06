export function StarryBackground() {
  return (
    <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden bg-background">
      <div className="stars-layer stars-1"></div>
      <div className="stars-layer stars-2"></div>
      <div className="stars-layer stars-3"></div>
      <style dangerouslySetInnerHTML={{__html: `
        .stars-layer {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          width: 100%;
          height: 100%;
          display: block;
        }

        .stars-1 {
          background: transparent;
          background-image: 
            radial-gradient(1px 1px at 25px 5px, white, rgba(255,255,255,0)),
            radial-gradient(1px 1px at 50px 25px, white, rgba(255,255,255,0)),
            radial-gradient(1px 1px at 125px 20px, white, rgba(255,255,255,0)),
            radial-gradient(1.5px 1.5px at 200px 50px, white, rgba(255,255,255,0)),
            radial-gradient(1px 1px at 275px 10px, white, rgba(255,255,255,0)),
            radial-gradient(1px 1px at 320px 80px, white, rgba(255,255,255,0)),
            radial-gradient(1px 1px at 380px 30px, white, rgba(255,255,255,0)),
            radial-gradient(1.5px 1.5px at 150px 100px, white, rgba(255,255,255,0)),
            radial-gradient(1px 1px at 60px 150px, white, rgba(255,255,255,0)),
            radial-gradient(1px 1px at 220px 180px, white, rgba(255,255,255,0)),
            radial-gradient(1px 1px at 300px 140px, white, rgba(255,255,255,0)),
            radial-gradient(1.5px 1.5px at 350px 190px, white, rgba(255,255,255,0));
          background-repeat: repeat;
          background-size: 400px 400px;
          animation: floatUp 15s linear infinite;
          opacity: 0.3;
        }

        .stars-2 {
          background: transparent;
          background-image: 
            radial-gradient(2px 2px at 15px 15px, white, rgba(255,255,255,0)),
            radial-gradient(1px 1px at 90px 40px, white, rgba(255,255,255,0)),
            radial-gradient(2px 2px at 130px 80px, white, rgba(255,255,255,0)),
            radial-gradient(1px 1px at 260px 60px, white, rgba(255,255,255,0)),
            radial-gradient(2px 2px at 320px 20px, white, rgba(255,255,255,0)),
            radial-gradient(1px 1px at 380px 110px, white, rgba(255,255,255,0)),
            radial-gradient(2px 2px at 450px 90px, white, rgba(255,255,255,0)),
            radial-gradient(1px 1px at 50px 220px, white, rgba(255,255,255,0)),
            radial-gradient(2px 2px at 180px 260px, white, rgba(255,255,255,0)),
            radial-gradient(1px 1px at 290px 230px, white, rgba(255,255,255,0));
          background-repeat: repeat;
          background-size: 500px 500px;
          animation: floatUp 30s linear infinite;
          opacity: 0.2;
        }

        .stars-3 {
          background: transparent;
          background-image: 
            radial-gradient(3px 3px at 40px 70px, white, rgba(255,255,255,0)),
            radial-gradient(3px 3px at 160px 120px, white, rgba(255,255,255,0)),
            radial-gradient(2px 2px at 290px 30px, white, rgba(255,255,255,0)),
            radial-gradient(3px 3px at 380px 150px, white, rgba(255,255,255,0)),
            radial-gradient(2px 2px at 480px 60px, white, rgba(255,255,255,0)),
            radial-gradient(3px 3px at 110px 280px, white, rgba(255,255,255,0)),
            radial-gradient(2px 2px at 240px 330px, white, rgba(255,255,255,0)),
            radial-gradient(3px 3px at 350px 290px, white, rgba(255,255,255,0)),
            radial-gradient(2px 2px at 460px 350px, white, rgba(255,255,255,0));
          background-repeat: repeat;
          background-size: 600px 600px;
          animation: floatUp 45s linear infinite;
          opacity: 0.1;
        }

        @keyframes floatUp {
          from { background-position: 0 0; }
          to { background-position: -100px -600px; }
        }
      `}} />
    </div>
  );
}
