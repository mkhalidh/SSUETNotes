import { useParams } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import Hls from 'hls.js';
import Hashids from 'hashids';
import { useSelector } from 'react-redux';
import Loader from '../Loader/CustomLoader';
import TrialExpiredModal from '../subscriptions/TrialExpiredModal';

const hashids = new Hashids('ssuet2023+', 50); // Use a secret salt

const VideoDetails = () => {
  const { id } = useParams();
  const { token } = useSelector((state) => state.auth) || {};
  const decodedId = hashids.decodeHex(id);
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showTrialExpiredModal, setShowTrialExpiredModal] = useState(false);
  const videoRef = useRef();
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setShowTrialExpiredModal(false);
    setVideoReady(false); // Reset video ready state on new load

    axios.get(`/api/teacher-content/public/${decodedId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => {
        console.log("API response:", res);
        setVideo(res.data.data);
      })
      .catch((err) => {
        if (err.response?.status === 403 && err.response?.data?.requiresPayment) {
          setShowTrialExpiredModal(true);
        } else {
          setError("Failed to load video.");
        }
      })
      .finally(() => setLoading(false));
  }, [decodedId, token]);

  useEffect(() => {
    if (!video?.fileUrl || !videoRef.current) return;

    const videoElement = videoRef.current;

    // Clean up previous instance
    let hls;

    if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        maxBufferLength: 30, // seconds
        maxMaxBufferLength: 60,
      });
      hls.loadSource(video.fileUrl);
      hls.attachMedia(videoElement);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        console.log("HLS manifest loaded, video ready");
      });
    } else if (videoElement.canPlayType('application/vnd.apple.mpegurl')) {
      videoElement.src = video.fileUrl;
    }

    return () => {
      if (hls) hls.destroy();
    };
  }, [video]);

  if (loading) return <Loader text="fetching data..." fullScreen />;
  if (error || !video) return <div className="flex justify-center items-center h-96 text-red-500">{error || 'Video not found.'}</div>;

  return (
    <div className="max-w-5xl  mx-auto p-6">
      {/* Trial Expired Modal */}
      <TrialExpiredModal 
        isOpen={showTrialExpiredModal} 
        onClose={() => setShowTrialExpiredModal(false)} 
      />
      
      <div className="aspect-video mb-6 rounded-xl overflow-hidden bg-black relative">
        <video
          ref={videoRef}
          controls
          className="w-full h-full"
          playsInline
          preload="metadata"
          onCanPlay={() => setVideoReady(true)}
        />
        {!videoReady && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 z-10">
            <span className="text-white text-lg">Loading video...</span>
          </div>
        )}
      </div>
      <h1 className="text-3xl font-bold mb-2">{video.title}</h1>
      <p className="text-gray-600">{video.description}</p>
    </div>
  );
};

export default VideoDetails;
