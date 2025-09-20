'use client';

import { useState, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';

interface CameraCaptureProps {
  onCapture: (imageSrc: string) => void;
  disabled?: boolean;
}

export function CameraCapture({ onCapture, disabled }: CameraCaptureProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const webcamRef = useRef<Webcam>(null);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setCapturedImage(imageSrc);
    }
  }, [webcamRef]);

  const handleRetake = () => {
    setCapturedImage(null);
  };

  const handleConfirm = () => {
    if (capturedImage) {
      onCapture(capturedImage);
      setIsOpen(false);
      setCapturedImage(null);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setCapturedImage(null);
  };

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        disabled={disabled}
        className="w-full"
      >
        📷 Take Photo
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        title="Capture Photo"
        footer={
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            {capturedImage ? (
              <>
                <Button variant="secondary" onClick={handleRetake}>
                  Retake
                </Button>
                <Button onClick={handleConfirm}>
                  Confirm
                </Button>
              </>
            ) : (
              <Button onClick={capture}>
                Capture
              </Button>
            )}
          </div>
        }
      >
        <div className="space-y-4">
          {capturedImage ? (
            <div className="text-center">
              <img 
                src={capturedImage} 
                alt="Captured" 
                className="w-full max-w-sm mx-auto rounded-lg shadow-md"
              />
              <p className="text-sm text-gray-600 mt-2">
                Review your photo and confirm or retake if needed.
              </p>
            </div>
          ) : (
            <div className="text-center">
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                width={320}
                height={240}
                className="rounded-lg shadow-md mx-auto"
                videoConstraints={{
                  width: 320,
                  height: 240,
                  facingMode: "user"
                }}
              />
              <p className="text-sm text-gray-600 mt-2">
                Position yourself in the frame and click capture.
              </p>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}