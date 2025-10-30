import React from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import './WhatsAppFloatIcon.css';

const WhatsAppFloatIcon = () => {
  const phoneNumber = '+94761122168'; // Replace with your WhatsApp number
  const message = 'Hello! I have a question about your products.'; // Default message
  
  const handleClick = () => {
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="ws-float-icon__container" onClick={handleClick}>
      <div className="ws-float-icon__bubble">
        <FaWhatsapp className="ws-float-icon__icon" />
      </div>
      <div className="ws-float-icon__tooltip">Chat with us</div>
    </div>
  );
};

export default WhatsAppFloatIcon;