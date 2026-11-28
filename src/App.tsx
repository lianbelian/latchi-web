import React, { useState, useEffect } from 'react';
import { QRCode } from 'qr-code-styling';
import './App.css';

type RoomStatus = 'idle' | 'host' | 'participant';

export default function App() {
  const [roomCode, setRoomCode] = useState<string>('');
  const [mode, setMode] = useState<'create' | 'join'>('create');
  const [status, setStatus] = useState<RoomStatus>('idle');
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isScreenSharing, setIsScreenSharing] = useState(false);

  // Create a new room
  const createRoom = async () => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    setRoomCode(code);
    setMode('create');
    setStatus('host');

    // Start local camera
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      setLocalStream(stream);
      // In a real app, we'd signal this to participants via a server
      console.log('Local stream started, room:', code);
    } catch (err) {
      console.error('Camera access denied:', err);
    }
  };

  // Join a room
  const joinRoom = async (code: string) => {
    setRoomCode(code);
    setMode('join');
    setStatus('participant');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      setLocalStream(stream);
      console.log('Joined room:', code);
      // In a real app, we'd connect to host via signaling server
    } catch (err) {
      console.error('Camera access denied:', err);
    }
  };

  // Handle camera stream for local display
  useEffect(() => {
    const localVideo = document.getElementById('localVideo') as HTMLVideoElement | null;
    if (localVideo && localStream) {
      localVideo.srcObject = localStream;
      localVideo.onloadedmetadata = () => localVideo.play();
    }
  }, [localStream]);

  useEffect(() => {
    const remoteVideo = document.getElementById('remoteVideo') as HTMLVideoElement | null;
    if (remoteVideo && remoteStream) {
      remoteVideo.srcObject = remoteStream;
      remoteVideo.onloadedmetadata = () => remoteVideo.play();
    }
  }, [remoteStream]);

  return (
    <div className="app-container">
      <header>
        <h1>LATTI Web — Remote Android</h1>
        <p>Scan QR to connect || Buat room untuk mengontrol</p>
      </header>

      <main className="flex min-h-screen">
        {/* Left: QR Code & Room Info */}
        <section className="qr-panel w-1/2 p-6 border-r border-border bg-card">
          <div className="flex flex-col items-center gap-4">
            <h2 className="text-xl font-bold mb-4">{mode === 'create' ? 'Buat Room' : 'Masukkan Kode Room'}</h2>

            {mode === 'create' ? (
              <>
                <p className="text-sm text-muted">Kode room: <span className="font-mono text-primary">{roomCode}</span></p>
                <button
                  onClick={createRoom}
                  className="btn-create w-full"
                >
                  Buat Kembali
                </button>
              </>
            ) : (
              <>
                <input
                  type="text"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value)}
                  placeholder="Masukkan kode room"
                  className="input w-full mb-4"
                />
                <button
                  onClick={() => joinRoom(roomCode)}
                  className="btn-join w-full"
                >
                  Masukkan Room
                </button>
              </>
            )}

            {status !== 'idle' && (
              <div className="mt-4 p-3 rounded bg-muted">
                <p className="text-sm">
                  Status: <span className="font-medium">{status === 'host' ? 'Host (Bisa Remote)' : 'Participant (Tampilkan Layar)'}</span>
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Right: Video streams */}
        <section className="video-panel w-1/2 p-6 bg-border">
          <video
            id="localVideo"
            className="w-full rounded object-cover h-64"
            autoPlay
            muted
            playsInline
          />
          <video
            id="remoteVideo"
            className="w-full rounded object-cover h-64 mt-6"
            autoPlay
            playsInline
          />

          {status === 'host' && (
            <div className="mt-6 p-3 rounded bg-primary text-white text-center">
              <p className="text-sm">Host mode: Layar Anda terlihat oleh participant</p>
              <button
                onClick={() => setIsScreenSharing(!isScreenSharing)}
                className="mt-2"
              >
                {isScreenSharing ? 'Stop Screen Share' : 'Mulai Share Layar'}
              </button>
            </div>
          )}

          {status === 'participant' && remoteStream && (
            <p className="mt-2 text-muted text-sm">
              Layar remote akan muncul di sini setelah host mengizinkan
            </p>
          )}
        </section>
      </main>

      <footer className="p-6 text-center text-muted">
        <p>
          {' mode ==='create' ? 'Share kode ini ke orang yang mau di-remote' : 'Masukkan kode dari pemilik room'}
        </p>
      </footer>
    </div>
  );
}