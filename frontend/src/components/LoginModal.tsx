import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from './Button';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string;
}

const LoginModal = ({ isOpen, onClose, message = 'Sign in to continue' }: LoginModalProps) => {
  const navigate = useNavigate();
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
      setIsClosing(false);
    }, 200);
  };

  const handleLogin = () => {
    navigate('/login', { state: { from: location.pathname } });
    handleClose();
  };

  const handleRegister = () => {
    navigate('/register');
    handleClose();
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black transition-opacity duration-200 ${isClosing ? 'bg-opacity-0' : 'bg-opacity-50'}`}>
      <div
        className={`bg-dark-card rounded-lg p-8 max-w-sm w-full mx-4 shadow-2xl transform transition-all duration-200 ${
          isClosing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">Join BuildHub</h2>
          <p className="text-gray-400">{message}</p>
        </div>

        <div className="space-y-3">
          <Button onClick={handleLogin} variant="primary" className="w-full">
            Sign In
          </Button>
          <Button onClick={handleRegister} variant="secondary" className="w-full">
            Create Account
          </Button>
        </div>

        <button
          onClick={handleClose}
          className="w-full mt-4 text-gray-400 hover:text-gray-300 transition-colors py-2 rounded-lg"
        >
          Continue as Guest
        </button>
      </div>
    </div>
  );
};

export default LoginModal;
